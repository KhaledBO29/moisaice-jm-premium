import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {resolve,dirname,basename} from 'node:path';
import {createHash} from 'node:crypto';
const folder=process.argv[2];
if(!folder)throw Error('Usage: node scripts/import-original-catalog.mjs <extracted-folder>');
const root=resolve(folder);
const source=JSON.parse(readFileSync(resolve(root,'catalogo.json'),'utf8'));
const manifest=JSON.parse(readFileSync(resolve(root,'manifest_fotos.json'),'utf8'));
const existing=JSON.parse(readFileSync('data/catalogo.json','utf8'));
if(source.length!==17||manifest.length!==19)throw Error('Expected 17 references / 19 photographs');
const verified=manifest.map(entry=>{const path=resolve(root,entry.foto);if(!path.startsWith(root+'/')&&!path.startsWith(root+'\\'))throw Error('Invalid image path');const bytes=readFileSync(path);if(createHash('sha256').update(bytes).digest('hex')!==entry.sha256)throw Error(`Hash mismatch: ${entry.foto}`);return {...entry,path};});
const products=source.map(row=>{const p=existing.find(p=>p.sku===row.sku);if(!p)throw Error('Unknown SKU');const photos=verified.filter(f=>f.sku===row.sku).sort((a,b)=>a.orden-b.orden);if(JSON.stringify(photos.map(f=>f.foto))!==JSON.stringify(row.fotos))throw Error('Image mapping mismatch');return {...p,title:{es:row.nombre,en:row.nombre_en},originalName:row.nombre_original,source:row.url,description:{es:`${row.detalles}. Información publicada en el catálogo de origen; confirma condiciones y precio final con tu asesor.`,en:`${row.detalles_en}. Information listed in the source catalog; confirm terms and final pricing with your advisor.`},price:row.precio_COP,stock:null,status:row.disponibilidad==='Bajo pedido'?'made_to_order':'unconfirmed',material:/plata/i.test(row.detalles)?{es:'Plata 925',en:'925 silver'}:null,stone:/moissanita/i.test(row.detalles)?{es:'Moissanita',en:'Moissanite'}:null,measurements:/^\d+ mm$/.test(row.variantes)?{es:row.variantes,en:row.variantes}:null,images:photos.map(f=>({url:'/originals/'+f.foto,width:f.ancho_px,height:f.alto_px,alt:{es:`${row.nombre} · fotografía original ${f.orden}`,en:`${row.nombre_en} · original photograph ${f.orden}`}}))};});
for(const f of verified){const target=resolve('public/originals',f.foto);mkdirSync(dirname(target),{recursive:true});copyFileSync(f.path,target);}
mkdirSync('data/source-catalog',{recursive:true});for(const file of ['catalogo.json','catalogo_bilingue.csv','manifest_fotos.json','LEEME.txt'])copyFileSync(resolve(root,file),resolve('data/source-catalog',file));
const editorial='Editorial_Conceptual/MJ-001_Cadena_Estelar_Concepto_IA.png';mkdirSync('public/editorial',{recursive:true});copyFileSync(resolve(root,editorial),'public/editorial/'+basename(editorial));
writeFileSync('data/catalogo.json',JSON.stringify(products,null,2)+'\n');
console.log('Imported 17 references, verified 19 SHA-256 hashes, preserved originals and separate conceptual editorial.');
