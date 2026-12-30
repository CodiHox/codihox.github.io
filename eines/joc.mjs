// Reparteix les paraules del joc per setmanes i les deixa fixades a dades/joc.json.
// Les setmanes passades, la que hi ha en curs i la de l'edició que es prepara no es toquen mai.
// Paraula nova: ["paraula","definició","AAAA-MM-DD"], amb la data de l'edició. Surt a partir de la setmana següent, com a màxim 3 per setmana.
import {llegeix,desa,avui,mes,dilluns,proximDilluns} from './lib.mjs';
export const INICI='2026-12-21',ENDAVANT=30,MAXNOVES=3;
export const planifica=(J,fixa)=>{
 const S=Object.fromEntries(Object.entries(J.setmanes).filter(([k])=>k<=fixa)),us={},noms=J.paraules.map(p=>p[0]);
 for(const k of Object.keys(S).sort())for(const w of S[k])us[w]=k;
 for(let k=INICI,n=0;k<=mes(fixa,7*ENDAVANT);k=mes(k,7),n++){
  if(S[k])continue;
  if(k<=fixa&&Object.keys(J.setmanes).length){S[k]=Array.from({length:6},(_,i)=>noms[(n*6+i)%noms.length])} // forat: el mateix que ensenyava el web
  else{
   const pendents=J.paraules.filter(p=>p[2]&&!us[p[0]]),noves=pendents.filter(p=>p[2]<k).slice(0,MAXNOVES).map(p=>p[0]);
   const resta=noms.filter(w=>!pendents.some(p=>p[0]===w)).sort((a,b)=>(us[a]||'').localeCompare(us[b]||'')||noms.indexOf(a)-noms.indexOf(b));
   S[k]=[...noves,...resta].slice(0,6)}
  for(const w of S[k])us[w]=k}
 return {paraules:J.paraules,setmanes:Object.fromEntries(Object.entries(S).sort())}};
export const text=J=>`{"paraules":[\n${J.paraules.map(p=>JSON.stringify(p)).join(',\n')}\n],\n"setmanes":{\n${Object.entries(J.setmanes).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')}\n}}\n`;
// Connexions i «Ordena el procés» (dades/jocs.json): un de cada per setmana. Els que porten «ed» surten la setmana després d'aquella edició. Després, la reserva en ordre. Quan s'acaba, torna a sortir el que fa més temps que no surt.
export const TIPUS=['connexions','ordena'],INICI_JOCS='2026-12-28';
export const planificaJocs=(J,fixa)=>{const S=Object.fromEntries(Object.entries(J.setmanes).filter(([k])=>k<=fixa)),us=TIPUS.map(()=>({}));
 for(let k=INICI_JOCS;k<=mes(fixa,7*ENDAVANT);k=mes(k,7)){
  S[k]??=TIPUS.map((t,i)=>{const L=J[t],lliure=j=>!j.ed||us[i][j.id]||j.ed<k,nou=L.find(j=>j.ed&&!us[i][j.id]&&j.ed<k);
   return (nou||L.filter(lliure).sort((a,b)=>(us[i][a.id]||'').localeCompare(us[i][b.id]||'')||L.indexOf(a)-L.indexOf(b))[0]).id});
  S[k].forEach((id,i)=>us[i][id]=k)}
 return {...J,setmanes:Object.fromEntries(Object.entries(S).sort())}};
export const textJocs=J=>`{${TIPUS.map(t=>`"${t}":[\n${J[t].map(x=>JSON.stringify(x)).join(',\n')}\n]`).join(',\n')},\n"setmanes":{\n${Object.entries(J.setmanes).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')}\n}}\n`;
if(process.argv[1]?.endsWith('joc.mjs')){
 const ed=process.argv[2]||proximDilluns(),ara=dilluns(avui()),fixa=ed>ara?ed:ara,J=planifica(llegeix('dades/joc.json'),fixa);
 desa('dades/joc.json',text(J));
 console.log(`Setmana del ${mes(fixa,7)}: ${J.setmanes[mes(fixa,7)].join(', ')}. Joc planificat fins al ${Object.keys(J.setmanes).at(-1)}.`)
 const X=planificaJocs(llegeix('dades/jocs.json'),fixa);desa('dades/jocs.json',textJocs(X));
 console.log(`Jocs de la setmana del ${mes(fixa,7)}: ${X.setmanes[mes(fixa,7)].join(' i ')}.`)}
