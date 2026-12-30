// Resum curt del que ja s'ha publicat, per preparar una edició sense haver de llegir totes les dades.
import {edicions,fitxes,BLOCS,proximDilluns,llegeix,doi,git} from './lib.mjs';
import {D,H} from '../dibuixos.js';
const E=edicions(),N=E.flatMap(d=>d.noticies.map(n=>({...n,ed:d.id}))),C=llegeix('configuracio.json'),id=proximDilluns(),x=llegeix('dades/dibuixos.json');
// Branques amb una edició pendent. Des d'aquí no es poden esborrar branques, així que se'n salten tres menes:
// les que porten el fitxer DESCARTADA, les que tenen les notícies ja publicades i les que s'han tornat a fer amb una data nova.
const pendents=()=>{git('fetch','-q','origin','+refs/heads/claude/edicio-*:refs/remotes/origin/claude/edicio-*');
 const vistos=new Set(N.map(doi)),r=[];
 for(const b of git('for-each-ref','--format=%(refname:short)','refs/remotes/origin/claude/edicio-*').split('\n').filter(Boolean).sort().reverse()){
  const x=b.split('claude/edicio-')[1];let ds;
  if(E.some(d=>d.id===x))continue;
  try{git('cat-file','-e',b+':DESCARTADA');continue}catch{}
  try{ds=JSON.parse(git('show',`${b}:dades/edicions/${x}.json`)).noticies.map(doi)}catch{r.push(x+' (a mig fer)');continue}
  if(ds.every(d=>vistos.has(d)))continue;
  ds.forEach(d=>vistos.add(d));r.push(x)}
 return r};
let espera;try{espera=pendents()}catch{espera=['no s\'ha pogut mirar al repositori']}
const pausa=C.pauses.find(p=>id>=p[0]&&id<=p[1]);
console.log(`PROPERA EDICIÓ: ${id}${E.some(d=>d.id===id)?' (ja hi és)':''}
EDICIONS PENDENTS (branques claude/edicio-...): ${espera.join(', ')||'cap'}
PUBLICACIÓ: ${C.publicacio}
PREGUNTAR SI PASSA A DIRECTA: ${C.publicacio==='vistiplau'&&id>=C.preguntar_directa?'sí, si encara no ho has fet':'no'}
PAUSA: ${pausa?`sí, del ${pausa[0]} al ${pausa[1]}. No preparis res.`:'no'}
\nBLOCS, de menys a més notícies (en total i quan va sortir l'última):`);
for(const b of BLOCS.map(b=>[b,N.filter(n=>n.tema===b)]).sort((a,b)=>a[1].length-b[1].length||(a[1][0]?.ed||'').localeCompare(b[1][0]?.ed||'')))console.log(`- ${b[0]}: ${b[1].length}${b[1][0]?', '+b[1][0].ed:''}`);
console.log('\nNOTÍCIES JA PUBLICADES (no repetir):');for(const n of N)console.log(`- ${n.ed} · ${n.titol} · ${doi(n)}`);
console.log('\nMITES JA PUBLICATS:');for(const d of E)if(d.mite)console.log(`- ${d.mite.frase} (${d.mite.cert?'cert':'fals'})`);
console.log('\nDILEMES JA PUBLICATS:');for(const d of E)if(d.dilema)console.log(`- ${d.dilema.titol}`);
console.log(`\nFITXES QUE JA EXISTEIXEN (escriu-les igual): ${Object.values(fitxes()).map(f=>f.paraula).join(', ')}`);
console.log(`\nPARAULES DEL JOC: ${llegeix('dades/joc.json').paraules.map(p=>p[0]).join(', ')}`);
const JX=llegeix('dades/jocs.json');console.log(`\nCONNEXIONS QUE JA EXISTEIXEN (no repetir els quatre grups):\n- ${JX.connexions.map(j=>j.grups.map(g=>g[0]).join(' / ')).join('\n- ')}\nORDENA EL PROCÉS, JA FETS: ${JX.ordena.map(j=>j.titol).join(' / ')}`);
console.log(`\nDIBUIXOS DE NOTÍCIA: ${Object.keys({...D,...x.noticies}).join(', ')}\nICONES DE MITE: ${Object.keys(x.mites).join(', ')}\nFORMES PER A LES FITXES: ${Object.keys({...H,...x.formes}).join(', ')}`);
