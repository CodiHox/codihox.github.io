// Resum curt del que ja s'ha publicat, per preparar una edició sense haver de llegir totes les dades.
import {edicions,fitxes,BLOCS,proximDilluns,llegeix,doi,git} from './lib.mjs';
import {D,H} from '../dibuixos.js';
const E=edicions(),N=E.flatMap(d=>d.noticies.map(n=>({...n,ed:d.id}))),C=llegeix('configuracio.json'),id=proximDilluns(),x=llegeix('dades/dibuixos.json');
let espera;try{espera=git('ls-remote','--heads','origin','claude/edicio-*').split('\n').map(l=>l.split('claude/edicio-')[1]).filter(x=>x&&!E.some(d=>d.id===x))}catch{espera=['no s\'ha pogut mirar al repositori']}
const pausa=C.pauses.find(p=>id>=p[0]&&id<=p[1]);
console.log(`PROPERA EDICIÓ: ${id}${E.some(d=>d.id===id)?' (ja hi és)':''}
EDICIONS PREPARADES I NO PUBLICADES (branques claude/edicio-...): ${espera.join(', ')||'cap'}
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
console.log(`\nDIBUIXOS DE NOTÍCIA: ${Object.keys({...D,...x.noticies}).join(', ')}\nFORMES PER A LES FITXES: ${Object.keys({...H,...x.formes}).join(', ')}`);
