import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import manifest from '../data/source-catalog/manifest_fotos.json';
import source from '../data/source-catalog/catalogo.json';
import catalog from '../data/catalogo.json';
test('all 19 originals match supplied SHA-256 and SKU mapping',()=>{
 assert.equal(manifest.length,19);assert.equal(catalog.reduce((n,p)=>n+p.images.length,0),19);
 for(const photo of manifest){const p=catalog.find(p=>p.sku===photo.sku)!;const image=p.images[photo.orden-1];assert.equal(image.url,'/originals/'+photo.foto);assert.equal(createHash('sha256').update(readFileSync('public'+image.url)).digest('hex'),photo.sha256);assert.equal(image.width,photo.ancho_px);assert.equal(image.height,photo.alto_px);}
 assert.equal(catalog.find(p=>p.sku==='MJ-016')!.images.length,2);assert.equal(catalog.find(p=>p.sku==='MJ-017')!.images.length,2);
});
test('bilingual catalog and individual provenance come from supplied source',()=>{for(const row of source){const p=catalog.find(p=>p.sku===row.sku)!;assert.deepEqual(p.title,{es:row.nombre,en:row.nombre_en});assert.equal(p.originalName,row.nombre_original);assert.equal(p.source,row.url);assert.equal(p.price,row.precio_COP);assert.equal(p.stock,null);}assert.ok(existsSync('public/editorial/MJ-001_Cadena_Estelar_Concepto_IA.png'));assert.ok(catalog.every(p=>p.images.every(i=>!i.url.includes('editorial'))));});
