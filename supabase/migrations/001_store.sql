-- Run once with the Supabase migration runner. No default accounts or passwords.
create table public.categories (slug text primary key, title jsonb not null);
insert into public.categories values
 ('cadenas','{"es":"Cadenas","en":"Chains"}'),('pulseras','{"es":"Pulseras","en":"Bracelets"}'),
 ('anillos','{"es":"Anillos","en":"Rings"}'),('relojes','{"es":"Relojes","en":"Watches"}'),('sets','{"es":"Sets","en":"Sets"}');
create table public.admin_roles (user_id uuid primary key references auth.users(id) on delete cascade, role text not null default 'admin' check(role='admin'));
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.admin_roles where user_id=(select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon,authenticated,service_role;
create table public.products (
 sku text primary key check(sku ~ '^MJ-[0-9]{3}$'),
 slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 category text not null references public.categories(slug),
 price bigint not null check(price between 0 and 1000000000),
 stock integer check(stock>=0),
 status text not null check(status in ('unconfirmed','made_to_order','available','sold_out')),
 published boolean not null default false,
 record jsonb not null,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 check(status<>'available' or (stock is not null and stock>0)),
 check(status<>'sold_out' or stock=0 and stock is not null)
);
create table public.product_variants (
 product_sku text not null references public.products(sku),id text not null,label text not null,
 price bigint not null check(price between 0 and 1000000000),stock integer check(stock>=0),
 primary key(product_sku,id)
);
create table public.product_images (
 product_sku text not null references public.products(sku),position integer not null check(position>=0),
 url text not null check(url ~ '^(https://|/[^/])'),alt jsonb not null,
 primary key(product_sku,position)
);
create table public.store_settings (id text primary key check(id='main'),record jsonb not null,updated_at timestamptz not null default now());
create table public.quote_requests (
 id uuid primary key default gen_random_uuid(),status text not null default 'new' check(status in ('new','reviewing','quoted','closed')),
 customer jsonb not null,items jsonb not null,notes text,created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table public.inventory_movements (
 id bigint generated always as identity primary key,product_sku text not null references public.products(sku),
 variant_id text,previous_quantity integer check(previous_quantity>=0),new_quantity integer check(new_quantity>=0),
 actor uuid references auth.users(id),reason text not null,created_at timestamptz not null default now()
);
-- Keep normalized columns and children synchronized with the validated catalog document.
create function public.sync_product_before() returns trigger language plpgsql set search_path='' as $$
begin
 if new.record->>'sku' is distinct from new.sku then raise exception 'SKU mismatch'; end if;
 new.slug:=new.record->>'slug';new.category:=new.record->>'category';new.price:=(new.record->>'price')::bigint;
 new.stock:=(new.record->>'stock')::integer;new.status:=new.record->>'status';new.published:=(new.record->>'published')::boolean;new.updated_at:=now();
 if jsonb_typeof(new.record->'variants')<>'array' or jsonb_typeof(new.record->'images')<>'array' then raise exception 'Invalid catalog arrays';end if;
 return new;
end;$$;
create trigger products_before before insert or update on public.products for each row execute function public.sync_product_before();
create function public.sync_product_after() returns trigger language plpgsql set search_path='' as $$
declare v jsonb; old_qty integer;
begin
 if tg_op='INSERT' then
  if new.stock is not null then insert into public.inventory_movements(product_sku,previous_quantity,new_quantity,actor,reason) values(new.sku,null,new.stock,auth.uid(),'Initial confirmed stock');end if;
 elsif old.stock is distinct from new.stock then
  insert into public.inventory_movements(product_sku,previous_quantity,new_quantity,actor,reason) values(new.sku,old.stock,new.stock,auth.uid(),'Catalog stock update');
 end if;
 for v in select value from jsonb_array_elements(new.record->'variants') loop
  select stock into old_qty from public.product_variants where product_sku=new.sku and id=v->>'id';
  if old_qty is distinct from (v->>'stock')::integer then
   insert into public.inventory_movements(product_sku,variant_id,previous_quantity,new_quantity,actor,reason) values(new.sku,v->>'id',old_qty,(v->>'stock')::integer,auth.uid(),'Variant stock update');
  end if;
 end loop;
 delete from public.product_variants where product_sku=new.sku;
 insert into public.product_variants select new.sku,v->>'id',v->>'label',(v->>'price')::bigint,(v->>'stock')::integer from jsonb_array_elements(new.record->'variants') v;
 delete from public.product_images where product_sku=new.sku;
 insert into public.product_images select new.sku,(n-1)::integer,v->>'url',v->'alt' from jsonb_array_elements(new.record->'images') with ordinality a(v,n);
 return new;
end;$$;
create trigger products_after after insert or update on public.products for each row execute function public.sync_product_after();
-- One transaction: invalid rows roll back the entire import. Missing records archive.
create function public.save_catalog(items jsonb) returns void language plpgsql security invoker set search_path='' as $$
declare item jsonb;
begin
 if not public.is_admin() and auth.role() is distinct from 'service_role' then raise exception 'Forbidden';end if;
 if jsonb_typeof(items)<>'array' or jsonb_array_length(items)<1 or jsonb_array_length(items)>500 then raise exception 'Invalid catalog';end if;
 if (select count(*) from jsonb_array_elements(items))<>(select count(distinct value->>'sku') from jsonb_array_elements(items)) then raise exception 'Duplicate SKU';end if;
 for item in select value from jsonb_array_elements(items) loop
  insert into public.products(sku,slug,category,price,stock,status,published,record)
  values(item->>'sku',item->>'slug',item->>'category',(item->>'price')::bigint,(item->>'stock')::integer,item->>'status',(item->>'published')::boolean,item)
  on conflict(sku) do update set record=excluded.record where products.record is distinct from excluded.record;
 end loop;
 update public.products set record=jsonb_set(record,'{published}','false') where published and sku not in (select value->>'sku' from jsonb_array_elements(items));
end;$$;
revoke all on function public.save_catalog(jsonb) from public,anon;
grant execute on function public.save_catalog(jsonb) to authenticated,service_role;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.store_settings enable row level security;
alter table public.admin_roles enable row level security;
alter table public.quote_requests enable row level security;
alter table public.inventory_movements enable row level security;
create policy categories_read on public.categories for select to anon,authenticated using(true);
create policy products_read on public.products for select to anon,authenticated using(published or public.is_admin());
create policy products_insert on public.products for insert to authenticated with check(public.is_admin());
create policy products_update on public.products for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy variants_read on public.product_variants for select to anon,authenticated using(exists(select 1 from public.products where sku=product_sku and (published or public.is_admin())));
create policy variants_admin on public.product_variants for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy images_read on public.product_images for select to anon,authenticated using(exists(select 1 from public.products where sku=product_sku and (published or public.is_admin())));
create policy images_admin on public.product_images for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy settings_read on public.store_settings for select to anon,authenticated using(true);
create policy settings_admin on public.store_settings for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy role_self on public.admin_roles for select to authenticated using(user_id=(select auth.uid()));
create policy quotes_admin on public.quote_requests for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy inventory_read on public.inventory_movements for select to authenticated using(public.is_admin());
create policy inventory_insert on public.inventory_movements for insert to authenticated with check(public.is_admin() and actor=(select auth.uid()));
-- No anonymous customer writes; WhatsApp requests are not persisted as orders.
grant select on public.categories,public.products,public.product_variants,public.product_images,public.store_settings to anon,authenticated;
grant select on public.admin_roles,public.inventory_movements to authenticated;
grant insert,update on public.products to authenticated;
grant insert,update,delete on public.product_variants,public.product_images,public.store_settings,public.quote_requests to authenticated;
grant select on public.quote_requests to authenticated;
grant insert on public.inventory_movements to authenticated;
grant usage on sequence public.inventory_movements_id_seq to authenticated;
-- Preserve uploaded originals; deletion is intentionally not available from the UI.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('catalog','catalog',true,5000000,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
create policy catalog_upload on storage.objects for insert to authenticated with check(bucket_id='catalog' and public.is_admin());
create policy catalog_read on storage.objects for select to anon,authenticated using(bucket_id='catalog');
