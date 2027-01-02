// Fa una vista prèvia en un sol fitxer, que s'obre sense publicar res. Sense data, serveix per ensenyar qualsevol altre canvi del web. Ús: node eines/empaqueta.mjs sortida.html [AAAA-MM-DD]
import {readFileSync,writeFileSync} from 'node:fs';
import {cami,llegeix,llistaJson,dataText} from './lib.mjs';
const out=process.argv[2]||'vista-previa.html',ed=process.argv[3],tot={};
for(const f of ['index','cerca','joc','jocs','aula','xifres','dibuixos','sinapsi'])tot[f+'.json']=llegeix(`dades/${f}.json`);
for(const c of ['edicions','fitxes'])for(const f of llistaJson('dades/'+c))tot[c+'/'+f]=llegeix(`dades/${c}/${f}`);
// Els logos dels canals també van a dins
const dins=f=>`data:image/${f.endsWith('svg')?'svg+xml':'webp'};base64,${readFileSync(cami(f)).toString('base64')}`;
for(const c of Object.values(tot['sinapsi.json']).flat()){c.logo=dins(c.logo);if(c.video?.mini)c.video.mini=dins(c.video.mini)}
const js=readFileSync(cami('dibuixos.js'),'utf8').replace(/^export /gm,'')+readFileSync(cami('web.js'),'utf8').replace(/^import .*\n/m,'');
const avis=`<p style="margin:0;padding:10px max(5vw,16px);background:#ffe14d;color:#2a1446;font-weight:700;max-width:none">Vista prèvia${ed?` de l'edició del ${dataText(ed)}`:''}. Els alumnes encara no la veuen.</p>`;
// L'app de Claude posaria la seva barra a sobre de la pàgina si la vista prèvia ocupés tota la pantalla
let h=readFileSync(cami('index.html'),'utf8').replace(',viewport-fit=cover','');
// La icona de la pestanya va a dins, perquè la vista prèvia és un sol fitxer
h=h.replace(/href="(icona[\w-]*\.(png|svg))"/g,(_,f,t)=>`href="data:image/${t==='svg'?'svg+xml':t};base64,${readFileSync(cami(f)).toString('base64')}"`);
h=h.replace(/<script type="module" src="web\.js[^"]*"><\/script>/,()=>`<script type="application/json" id="tot">${JSON.stringify(tot).replace(/</g,'\\u003c')}</script>\n<script type="module">\n${js}\n</script>`);
h=h.replace('<header class="band bar">',()=>avis+'<header class="band bar">');
if(!h.includes('id="tot"'))throw Error('No s\'ha pogut fer la vista prèvia');
writeFileSync(out,h);console.log(`Vista prèvia: ${out} (${Math.round(h.length/1024)} KB)`);
