// Funcions compartides per les eines. No cal instal·lar res: només Node.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {norm} from '../dibuixos.js';

export const ARREL=fileURLToPath(new URL('..',import.meta.url));
export const BLOCS=['Cèl·lula i genètica','El cos per dins','Defenses i infeccions','Viure amb salut','Ciència amb lupa'];
export const cami=p=>join(ARREL,p);
export const llegeix=p=>{try{return JSON.parse(readFileSync(cami(p),'utf8'))}catch(x){throw Error(`${p}: ${x.message}`)}};
export const desa=(p,t)=>writeFileSync(cami(p),t);
export const json=o=>JSON.stringify(o)+'\n';
export const llistaJson=d=>existsSync(cami(d))?readdirSync(cami(d)).filter(f=>f.endsWith('.json')).sort():[];
export const edicions=()=>llistaJson('dades/edicions').reverse().map(f=>llegeix('dades/edicions/'+f)); // la més recent primer
export const fitxes=()=>Object.fromEntries(llistaJson('dades/fitxes').map(f=>[f.slice(0,-5),llegeix('dades/fitxes/'+f)]));

export const cos=n=>[...n.context,...n.noticia].flatMap(x=>[x[0],...x[1]]);
export const paraulesDe=n=>[n.entrada,n.pausa,n.importa,n.compte,...cos(n)].join(' ').split(/\s+/).length;
export const minuts=n=>Math.max(1,Math.round(paraulesDe(n)/160));
// El DOI de l'estudi: escrit al text d'una font («... DOI 10.1126/abc») o, en edicions antigues, dins d'un enllaç a doi.org
export const doi=n=>n.fonts.map(f=>(/\bDOI (10\.\d+\/[^\s)]+)/.exec(f[0])||/^https:\/\/doi\.org\/(10\..+)$/.exec(f[1]))?.[1].replace(/[.,;]+$/,'')).find(Boolean)?.toLowerCase();

// Tots els enllaços que veu un alumne en una edició, també els de les fitxes de les seves paraules clau
export const enllacosDe=(d,F=Object.values(fitxes()))=>[
 ...['mite','dilema'].flatMap(k=>(d[k]?.fonts||[]).map(f=>({url:f[1],titol:f[0],on:`${d.id} ${k}`}))),
 ...d.noticies.flatMap((n,i)=>[...n.fonts.map(f=>({url:f[1],titol:f[0],on:`${d.id} notícia ${i+1}`})),
  ...n.glossari.flatMap(g=>F.filter(f=>f.paraula===g[0]).map(f=>({url:f.v[1],titol:f.v[0],on:`fitxa ${f.paraula}`})))])];
// Les fonts de les xifres d'«Ull clínic», el joc per equips
export const enllacosXifres=()=>Object.values(llegeix('dades/xifres.json')).flat().map(p=>({url:p.f[1],titol:p.f[0],on:`xifra ${p.id}`}));
// Registre d'enllaços confirmats: {adreça:{data, com:"obert"|"vist", titol}}
const REGISTRE='revisio/enllacos.json';
export const registre=()=>existsSync(cami(REGISTRE))?llegeix(REGISTRE):{};
export const desaRegistre=r=>desa(REGISTRE,'{\n'+Object.keys(r).sort().map(u=>JSON.stringify(u)+':'+JSON.stringify(r[u])).join(',\n')+'\n}\n');

// Dates, sempre com a text AAAA-MM-DD i a l'hora de Madrid
export const avui=()=>process.env.CODIHOX_AVUI||new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
export const mes=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
export const dilluns=d=>mes(d,-((new Date(d+'T00:00:00Z').getUTCDay()+6)%7));
export const proximDilluns=()=>dilluns(mes(avui(),6)); // si avui és dilluns, avui
const MESOS=['gener','febrer','març','abril','maig','juny','juliol','agost','setembre','octubre','novembre','desembre'];
export const dataText=d=>{const [a,m,x]=d.split('-').map(Number),M=MESOS[m-1];return `${x} ${/^[ao]/.test(M)?"d'":'de '}${M} de ${a}`};

export const ferIndex=()=>{const E=edicions();return {
 edicions:E.map(d=>({id:d.id,data:d.data,mite:d.mite&&{frase:d.mite.frase,dibuix:d.mite.dibuix},dilema:d.dilema&&{titol:d.dilema.titol},
  noticies:d.noticies.map(n=>({tema:n.tema,titol:n.titol,entrada:n.entrada,dibuix:n.dibuix,mins:minuts(n),glossari:n.glossari,doi:doi(n)}))})),
 fitxes:Object.values(fitxes()).map(f=>f.paraula)}};
export const ferCerca=()=>Object.fromEntries(edicions().flatMap(d=>d.noticies.map((n,i)=>[`n-${d.id}-${i+1}`,norm([n.titol,n.entrada,...cos(n),...n.glossari.flat()].join(' '))])));

// Versió publicada (branca main), per saber què ha canviat
export const git=(...a)=>execFileSync('git',['-C',ARREL,...a],{encoding:'utf8',stdio:['ignore','pipe','ignore'],maxBuffer:1e8});
export const base=()=>{for(const b of ['origin/main','main'])try{git('rev-parse','--verify','--quiet',b+'^{commit}');return b}catch{}return null};
// Segell: el número de versió dels fitxers de codi. Surt del seu contingut i va a l'adreça (web.js?v=...). Sense això, un navegador que ja havia obert el web pot barrejar la pàgina nova amb el codi antic.
export const segell=()=>{const h=t=>createHash('sha256').update(t).digest('hex').slice(0,8),txt=f=>readFileSync(cami(f),'utf8');
 const web=txt('web.js').replace(/from '\.\/dibuixos\.js[^']*'/,()=>`from './dibuixos.js?v=${h(txt('dibuixos.js'))}'`);
 return {'web.js':web,'index.html':txt('index.html').replace(/src="web\.js[^"]*"/,()=>`src="web.js?v=${h(web)}"`)}};
