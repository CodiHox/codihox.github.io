// Fa una vista prèvia en un sol fitxer, que s'obre sense publicar res. Sense data, serveix per ensenyar qualsevol altre canvi del web. Ús: node eines/empaqueta.mjs sortida.html [AAAA-MM-DD]
import {readFileSync,writeFileSync} from 'node:fs';
import {cami,llegeix,llistaJson,dataText} from './lib.mjs';
const out=process.argv[2]||'vista-previa.html',ed=process.argv[3],tot={};
for(const f of ['index','cerca','joc','jocs','dibuixos','sinapsi'])tot[f+'.json']=llegeix(`dades/${f}.json`);
for(const c of ['edicions','fitxes'])for(const f of llistaJson('dades/'+c))tot[c+'/'+f]=llegeix(`dades/${c}/${f}`);
// Els logos dels canals també van a dins
const dins=f=>`data:image/${f.endsWith('svg')?'svg+xml':'webp'};base64,${readFileSync(cami(f)).toString('base64')}`;
for(const c of Object.values(tot['sinapsi.json']).flat()){c.logo=dins(c.logo);if(c.video?.mini)c.video.mini=dins(c.video.mini)}
let js=readFileSync(cami('dibuixos.js'),'utf8').replace(/^export /gm,'')+readFileSync(cami('web.js'),'utf8').replace(/^import .*\n/m,'');
// Els jocs s'obren directament amb els de la setmana de l'edició que es revisa (sense data, els d'avui), i el quadre groc de cada joc serveix per anar a les altres setmanes. Ho va demanar en David. Només canvia la vista prèvia, no el web.
const canvia=(a,b)=>{if(js.split(a).length!==2)throw Error(`web.js ha canviat i cal repassar els jocs de la vista prèvia: no es troba «${a}»`);js=js.replace(a,()=>b)};
canvia('let SIMULA=0;',`const ARA=${ed?`Date.parse('${ed}T12:00:00')`:'Date.now()'},OBERT={};let SIMULA=0,TRIAT=null;const marcaS=(t,v)=>{OBERT[t]=v;const s=document.querySelector('[data-joc="'+t+'"]');if(s)s.value=v};`);
canvia('new Date(Date.now()+SIMULA*6048e5)','new Date(ARA+SIMULA*6048e5)');
if(ed)canvia('<option value="0">Avui</option>',`<option value="0">La setmana del ${dataText(ed)}</option>`);
// Connexions i «Ordena el procés»
canvia("const t=jocDe('connexions',id),","const t=jocDe('connexions',id);marcaS('connexions',t.j.id);const ");
canvia("const t=jocDe('ordena',id),","const t=jocDe('ordena',id);marcaS('ordena',t.j.id);const ");
canvia('const s=S.find(x=>x[1][k]===j.id)?.[0];',"const a=setmana()[0],s=(S.find(x=>x[0]===a&&x[1][k]===j.id)||S.find(x=>x[1][k]===j.id))?.[0];");
canvia("const s=q.querySelector('select');s.addEventListener('change',()=>obre(s.value));","const s=q.querySelector('select');s.dataset.joc=t;if(OBERT[t])s.value=OBERT[t];s.addEventListener('change',()=>obre(s.value));");
// Paraules de la setmana
canvia('const obre=i=>{const [k,n]=jugada();',"const obre=i=>{const [k,n]=TRIAT?[TRIAT,numero(TRIAT)]:jugada();marcaS('joc',k);");
canvia('const t=++torn;','const t=++torn;TRIAT=null;');
canvia('let torn=0;',`let torn=0;carrega('joc.json').then(D=>{const q=document.createElement('div');q.className='prv';q.innerHTML='<b>Només a la vista prèvia, per repassar totes les paraules</b><br><select data-joc="joc" aria-label="Tria una setmana per repassar">'+Object.keys(D.setmanes).sort().map(k=>'<option value="'+k+'">Paraules del '+(+dataDe(k).slice(8))+'/'+(+k.slice(5,7))+'</option>').join('')+'</select><button type="button">Mostra les sis paraules</button><p hidden style="margin:8px 0 0"></p>';
 const s=q.querySelector('select'),p=q.querySelector('p');if(OBERT.joc)s.value=OBERT.joc;s.addEventListener('change',()=>{TRIAT=s.value;p.hidden=true;obre(0)});q.querySelector('button').addEventListener('click',()=>{p.textContent=D.setmanes[s.value].join(', ');p.hidden=false});
 addEventListener('hashchange',()=>{p.hidden=true});$('p-joc').querySelector('.mj').after(q)});`);
const avis=`<p style="margin:0;padding:10px max(5vw,16px);background:#ffe14d;color:#2a1446;font-weight:700;max-width:none">Vista prèvia${ed?` de l'edició del ${dataText(ed)}`:''}. Els alumnes encara no la veuen.</p>`;
// L'app de Claude posaria la seva barra a sobre de la pàgina si la vista prèvia ocupés tota la pantalla
let h=readFileSync(cami('index.html'),'utf8').replace(',viewport-fit=cover','');
// La icona de la pestanya va a dins, perquè la vista prèvia és un sol fitxer
h=h.replace(/href="(icona[\w-]*\.(png|svg))"/g,(_,f,t)=>`href="data:image/${t==='svg'?'svg+xml':t};base64,${readFileSync(cami(f)).toString('base64')}"`);
h=h.replace(/<script type="module" src="web\.js[^"]*"><\/script>/,()=>`<script type="application/json" id="tot">${JSON.stringify(tot).replace(/</g,'\\u003c')}</script>\n<script type="module">\n${js}\n</script>`);
h=h.replace('<header class="band bar">',()=>avis+'<header class="band bar">');
if(!h.includes('id="tot"'))throw Error('No s\'ha pogut fer la vista prèvia');
writeFileSync(out,h);console.log(`Vista prèvia: ${out} (${Math.round(h.length/1024)} KB)`);
