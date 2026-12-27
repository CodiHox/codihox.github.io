// Funcions compartides per les eines. No cal instal·lar res: només Node.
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
export const doi=n=>n.fonts.map(f=>/^https:\/\/doi\.org\/(10\..+)$/.exec(f[1])?.[1]).find(Boolean)?.toLowerCase();

// Dates, sempre com a text AAAA-MM-DD i a l'hora de Madrid
export const avui=()=>process.env.CODIHOX_AVUI||new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
export const mes=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
export const dilluns=d=>mes(d,-((new Date(d+'T00:00:00Z').getUTCDay()+6)%7));
export const proximDilluns=()=>dilluns(mes(avui(),6)); // si avui és dilluns, avui
const MESOS=['gener','febrer','març','abril','maig','juny','juliol','agost','setembre','octubre','novembre','desembre'];
export const dataText=d=>{const [a,m,x]=d.split('-').map(Number),M=MESOS[m-1];return `${x} ${/^[ao]/.test(M)?"d'":'de '}${M} de ${a}`};

export const ferIndex=()=>{const E=edicions();return {
 edicions:E.map(d=>({id:d.id,data:d.data,mite:d.mite&&{frase:d.mite.frase},dilema:d.dilema&&{titol:d.dilema.titol},
  noticies:d.noticies.map(n=>({tema:n.tema,titol:n.titol,entrada:n.entrada,dibuix:n.dibuix,mins:minuts(n),glossari:n.glossari,doi:doi(n)}))})),
 fitxes:Object.values(fitxes()).map(f=>f.paraula)}};
export const ferCerca=()=>Object.fromEntries(edicions().flatMap(d=>d.noticies.map((n,i)=>[`n-${d.id}-${i+1}`,norm([n.titol,n.entrada,...cos(n),...n.glossari.flat()].join(' '))])));

// Versió publicada (branca main), per saber què ha canviat
export const git=(...a)=>execFileSync('git',['-C',ARREL,...a],{encoding:'utf8',stdio:['ignore','pipe','ignore'],maxBuffer:1e8});
export const base=()=>{for(const b of ['origin/main','main'])try{git('rev-parse','--verify','--quiet',b+'^{commit}');return b}catch{}return null};
