import { test, expect, type Page } from "@playwright/test";
import catalog from '../../data/catalogo.json';
import config from '../../data/config.json';
async function loginDemoOwner(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Nombre de acceso").fill(process.env.DEMO_ADMIN_USERNAME ?? "test-owner");
  await page.getByLabel("Contraseña").fill(process.env.DEMO_ADMIN_PASSWORD ?? "test-password-2026");
  await page.getByRole("button", { name: "Entrar a la demostración" }).click();
  await expect(page.getByRole("heading", { name: "Tu colección, al día." }))
    .toBeVisible();
}

test("preferences cycle and persist; no hydration or runtime errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page
    .getByRole("combobox", { name: "Idioma", exact: true })
    .selectOption("en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Shine");
  await page
    .getByRole("combobox", { name: "Theme", exact: true })
    .selectOption("dark");
  await page
    .getByRole("combobox", { name: "Currency", exact: true })
    .selectOption("USD");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(
    page.getByRole("combobox", { name: "Language", exact: true }),
  ).toHaveValue("en");
  await expect(
    page.getByRole("combobox", { name: "Currency", exact: true }),
  ).toHaveValue("USD");
  await page
    .getByRole("combobox", { name: "Theme", exact: true })
    .selectOption("light");
  await page
    .getByRole("combobox", { name: "Currency", exact: true })
    .selectOption("COP");
  await page
    .getByRole("combobox", { name: "Language", exact: true })
    .selectOption("es");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("brillo");
  expect(errors).toEqual([]);
});
test("bilingual search, price and state filters", async ({ page }) => {
  await page.goto("/collections/all");
  await expect(page.locator(".product-card")).toHaveCount(17);
  await page.getByRole("searchbox").fill("Clover");
  await expect(page.locator(".product-card")).toHaveCount(2);
  await page.getByRole("searchbox").fill("TRÉBOL");
  await expect(page.locator(".product-card")).toHaveCount(2);
  await page.getByRole("searchbox").fill("unknown");
  await expect(page.locator(".product-card")).toHaveCount(0);
  await page.getByRole("button", { name: "Limpiar filtros" }).click();
  await page.getByLabel("Precio máximo COP").fill("600000");
  await expect(page.locator(".product-card")).toHaveCount(3);
  await page.getByRole("button", { name: "Limpiar filtros" }).click();
  await page
    .getByLabel("Disponibilidad", { exact: true })
    .selectOption("made_to_order");
  await expect(page.locator(".product-card")).toHaveCount(4);
});
test("variants, favorites, bag quantities and quote encoding", async ({
  page,
}) => {
  await page.goto("/product/mj-003");
  await page.getByLabel("Medida / variante").selectOption("5mm");
  await expect(page.locator(".price")).toContainText("900.000");
  await page
    .getByRole("button", { name: "Añadir a bolsa", exact: true })
    .click();
  await page.getByRole("button", { name: "Favoritos", exact: false }).click();
  await page.goto("/wishlist");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.goto("/bag");
  await page.getByRole("spinbutton").fill("2");
  await expect(page.locator(".summary .price")).toContainText("1.800.000");
  await page.getByLabel("Medida / variante").selectOption("3mm");
  await expect(page.locator(".summary .price")).toContainText("1.100.000");
  await page.getByLabel("Nota para tu asesor").fill("Talla & nota #1");
  const url = await page
    .getByRole("link", { name: "Cotizar por WhatsApp", exact: true })
    .getAttribute("href");
  expect(new URL(url!).searchParams.get("text")).toContain("Talla & nota #1");
  expect(new URL(url!).searchParams.get("text")).toContain("3 mm | x2");
  await page.reload();
  await expect(page.getByRole("spinbutton")).toHaveValue("2");
  await page.getByRole("button", { name: "Eliminar", exact: true }).click();
  await expect(page.getByText("No hay piezas aquí todavía.")).toBeVisible();
  await page.goto("/product/mj-004");
  await page.getByLabel("Medida / variante").selectOption("6mm");
  await expect(page.locator(".price")).toContainText("750.000");
});
test("looks allow selecting pieces", async ({ page }) => {
  await page.goto("/look");
  await page.getByRole("checkbox").last().uncheck();
  await page.getByRole("button", { name: "Añadir selección" }).click();
  await page.goto("/bag");
  await expect(page.locator(".bag-row")).toHaveCount(1);
  await expect(page.locator(".bag-row")).toContainText("MJ-002");
});
test("guide calculator and atelier generate a request without sending", async ({
  page,
}) => {
  await page.goto("/guide");
  await page.getByLabel("Circunferencia interior (mm)").fill("60");
  await expect(page.locator("output")).toContainText("19.10");
  await page.goto("/atelier?sku=MJ-010");
  await page.getByLabel("Metal deseado").fill("Plata por confirmar");
  await page.getByLabel("Talla deseada").fill("7 US");
  await page.getByLabel("Grabado o nota").fill("JM & 2026");
  await page.getByRole("button", { name: "Preparar solicitud" }).click();
  const href = await page
    .getByRole("link", { name: "Cotizar por WhatsApp", exact: true })
    .getAttribute("href");
  const text = new URL(href!).searchParams.get("text");
  expect(text).toContain("MJ-010");
  expect(text).toContain("JM & 2026");
});
test("demo admin changes are local and public APIs deny writes", async ({
  page,
  request,
}) => {
  await loginDemoOwner(page);
  await page.goto("/admin/products");
  await page
    .getByRole("button", { name: "Editar", exact: true })
    .first()
    .click();
  await page
    .getByLabel("Título ES", { exact: true })
    .fill("Título local de prueba");
  await page.getByRole("button", { name: "Validar y guardar" }).click();
  await expect(page.getByRole("status")).toContainText(
    "solo en este navegador",
  );
  await page.reload();
  await expect(page.locator("table")).toContainText("Título local de prueba");
  await page.goto("/product/mj-001");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Cadena Estelar",
  );
  expect((await request.get("/api/admin/catalog")).status()).toBe(403);
  expect(
    (
      await request.put("/api/admin/catalog", {
        headers: { origin: "http://127.0.0.1:3107" },
        data: [],
      })
    ).status(),
  ).toBe(400);
});
test("admin invalid and duplicate import are rejected", async ({ page }) => {
  await loginDemoOwner(page);
  await page.goto("/admin/products");
  await page
    .getByLabel("Importar JSON / CSV")
    .setInputFiles({
      name: "invalid.json",
      mimeType: "application/json",
      buffer: Buffer.from('[{"sku":"MJ-001"}]'),
    });
  await expect(
    page.getByRole("heading", { name: "Vista previa de importación" }),
  ).toHaveCount(0);
  await expect(page.getByRole("status")).not.toBeEmpty();
  await page.getByLabel('Importar JSON / CSV').setInputFiles({name:'duplicate.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify([...catalog,catalog[0]]))});
  await expect(page.getByRole('status')).toContainText('Duplicate sku');
  await expect(page.getByRole('heading',{name:'Vista previa de importación'})).toHaveCount(0);
});
test('valid import waits for confirmation and archives absent references',async({page})=>{
  await loginDemoOwner(page);
  await page.goto('/admin/products');
  await page.getByLabel('Importar JSON / CSV').setInputFiles({name:'valid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify([catalog[0]]))});
  await expect(page.getByRole('heading',{name:'Vista previa de importación'})).toBeVisible();
  await expect(page.locator('tbody tr')).toHaveCount(17);
  await page.getByRole('button',{name:'Confirmar importación'}).click();
  await expect(page.getByRole('status')).toContainText('solo en este navegador');
  await expect(page.locator('tbody tr').nth(1)).toContainText('Archivada');
});
test('mobile menu is keyboard operable and demo stays noindex',async({page,request})=>{
  await page.setViewportSize({width:375,height:850});await page.goto('/');
  const menu=page.getByRole('button',{name:'Menú',exact:true});await menu.focus();await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded','true');
  await page.getByRole('navigation',{name:'Menú'}).getByRole('link',{name:'Guía',exact:true}).click();
  await expect(page).toHaveURL(/\/guide$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});
for (const width of [320, 375, 768, 1024, 1440])
  test(`responsive layout ${width}px`, async ({ page }) => {
    await loginDemoOwner(page);
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/",
      "/collections/all",
      "/product/mj-003",
      "/bag",
      "/atelier",
      "/guide",
      "/admin/login",
      "/admin/products",
    ]) {
      await page.goto(route);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        route,
      ).toBe(true);
    }
    if (width === 375 || width === 1440) {
      await page.goto("/");
      for(const img of await page.locator('main img').all()){await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);}
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await page.screenshot({
        path: `artifacts/home-${width}.png`,
        fullPage: true,
      });
    }
  });
test('original catalog photographs load and both secondary galleries open with zoom',async({page})=>{
 await page.goto('/collections/all');await expect(page.locator('.product-card img')).toHaveCount(17);
 for(const img of await page.locator('.product-card img').all()){await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0);}
 for(const sku of ['016','017']){await page.goto('/product/mj-'+sku);await expect(page.locator('.thumbnails button')).toHaveCount(2);await page.locator('.thumbnails button').nth(1).click();await expect(page.locator('.gallery-main img')).toHaveAttribute('alt',/original 2/);await page.getByRole('button',{name:'Ampliar fotografía'}).click();await expect(page.locator('dialog')).toBeVisible();await expect(page.locator('dialog img')).toHaveAttribute('alt',/original 2/);await page.keyboard.press('Escape');await expect(page.locator('dialog')).not.toBeVisible();}
});
test('owner can find footer access and enter demo with clear guidance',async({page})=>{
  await page.goto("/");
  await page.goto("/admin/products");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/");
  await page
    .getByRole("link", { name: "Acceso del propietario", exact: true })
    .click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(
    page.getByRole("heading", { name: "Bienvenido, propietario" }),
  ).toBeVisible();
  await expect(page.getByLabel("Nombre de acceso")).toBeVisible();
  await expect(page.getByLabel("Contraseña")).toBeVisible();
  await expect(page.getByLabel("Contraseña", { exact: true })).toHaveCount(1);
  await expect(page.getByLabel("Contraseña temporal")).toHaveCount(0);
  await expect(page.getByLabel("Clave temporal")).toHaveCount(0);
  await page
    .getByLabel("Nombre de acceso")
    .fill(process.env.DEMO_ADMIN_USERNAME ?? "test-owner");
  await page
    .getByLabel("Contraseña")
    .fill(process.env.DEMO_ADMIN_PASSWORD ?? "test-password-2026");
  await page.getByLabel("Contraseña").fill("incorrect-password-2026");
  await page.getByRole("button", { name: "Entrar a la demostración" }).click();
  await expect(page.getByRole("status")).toContainText("No pudimos validar");
  await page
    .getByLabel("Contraseña")
    .fill(process.env.DEMO_ADMIN_PASSWORD ?? "test-password-2026");
  await page.getByRole("button", { name: "Entrar a la demostración" }).click();
  await expect(
    page.getByRole("heading", { name: "Tu colección, al día." }),
  ).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/admin/login");
  await page.screenshot({
    path: "artifacts/admin-login-1440.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 375, height: 850 });
  await page.goto("/admin/login");
  await page.screenshot({
    path: "artifacts/admin-login-375.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/admin/products");
  await page.screenshot({
    path: "artifacts/admin-products-1440.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin/products");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/");
  await page
    .getByRole("combobox", { name: "Idioma", exact: true })
    .selectOption("en");
  await expect(
    page.getByRole("link", { name: "Owner access", exact: true }),
  ).toHaveAttribute("href", "/admin/login");
});

test('settings use intuitive fields, save locally and validate backups',async({page})=>{
 await loginDemoOwner(page);
 await page.goto('/admin/settings');
 await expect(page.getByLabel('Configuración JSON',{exact:true})).toHaveCount(0);
 await page.getByLabel('WhatsApp',{exact:true}).fill('+57 300 123 4567');
 await page.getByLabel('Pesos colombianos por 1 USD',{exact:true}).fill('4200');
 await page.getByLabel('Tema inicial',{exact:true}).selectOption('dark');
 const cover=catalog.find(p=>p.sku==='MJ-016')!.images[1].url;
 await page.getByLabel('Portada de Cadenas',{exact:true}).selectOption(cover);
 await page.getByRole('button',{name:'Guardar configuración',exact:true}).click();
 await expect(page.getByRole('status')).toContainText('guardada solo en este navegador');
 await page.reload();await expect(page.getByLabel('WhatsApp',{exact:true})).toHaveValue('573001234567');
 await expect(page.getByLabel('Tema inicial',{exact:true})).toHaveValue('dark');
 await expect(page.getByLabel('Portada de Cadenas',{exact:true})).toHaveValue(cover);
 await page.getByLabel('Perfil de Instagram',{exact:true}).fill('https://example.com');
 await page.getByRole('button',{name:'Guardar configuración',exact:true}).click();
 await expect(page.locator('.settings-form').getByRole('alert')).toContainText('Instagram');
 await page.getByLabel('Cargar respaldo de configuración',{exact:true}).setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await expect(page.locator('.settings-form').getByRole('alert')).toContainText('respaldo válido');
 await page.getByLabel('Cargar respaldo de configuración',{exact:true}).setInputFiles({name:'config.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(config))});
 await expect(page.getByRole('heading',{name:'Revisar respaldo'})).toBeVisible();
 await expect(page.getByLabel('WhatsApp',{exact:true})).toHaveValue('573001234567');
 await page.getByRole('button',{name:'Usar estos datos en el formulario'}).click();
 await expect(page.getByLabel('WhatsApp',{exact:true})).toHaveValue(config.whatsapp);
 await page.reload();await expect(page.getByLabel('WhatsApp',{exact:true})).toHaveValue('573001234567');
});
test('collection covers use their category photographs and settings fit mobile',async({page})=>{
 await loginDemoOwner(page);
 await page.goto('/');await expect(page.locator('.collection-grid img')).toHaveCount(5);
 for(const [index,category] of ['cadenas','pulseras','anillos','relojes','sets'].entries()){
  const img=page.locator('.collection-grid img').nth(index);await img.scrollIntoViewIfNeeded();
  await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0);
  const url=await img.getAttribute('src');expect(decodeURIComponent(url!)).toContain(catalog.find(p=>p.category===category)!.images[0].url);
 }
 await page.locator('#collections').screenshot({path:'artifacts/collections-photos.png'});
 for(const width of [375,1440]){await page.setViewportSize({width,height:900});await page.goto('/admin/settings');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'artifacts/settings-'+width+'.png',fullPage:true});}
});
