// Revisa les dades. Ús: node eines/comprova.mjs [AAAA-MM-DD] [--correccio] [--disseny]
// Amb una data, aplica també les normes d'una edició nova i mira què ha canviat respecte del web publicat.
// --correccio: permet canviar edicions ja publicades (només si el professor ho ha demanat).
// --disseny: permet canviar fitxers que no són dades (només si el professor ho ha demanat).
import {existsSync,readFileSync} from 'node:fs';
import {isDeepStrictEqual as igual} from 'node:util';
import * as L from './lib.mjs';
import {D,H,MITES,BG,ESPECIALS,afegeix,norm,slug} from '../dibuixos.js';
import {planifica,planificaJocs,TIPUS} from './joc.mjs';
process.on('uncaughtException',x=>{console.log(`ERRORS: no es pot publicar\n- Un fitxer està mal escrit i no s'ha pogut acabar la revisió: ${x.message}`);process.exit(1)});
const args=process.argv.slice(2),ID=args.find(a=>/^\d{4}-\d\d-\d\d$/.test(a)),CORR=args.includes('--correccio'),DIS=args.includes('--disseny');
const errors=[],avisos=[],mirar=[],err=(o,t)=>errors.push(`${o}: ${t}`),av=(o,t)=>avisos.push(`${o}: ${t}`);
const txt=x=>typeof x==='string'&&x.trim()===x&&x.length>0,llista=(x,f)=>Array.isArray(x)&&x.every(f),seccio=x=>Array.isArray(x)&&x.length===2&&txt(x[0])&&llista(x[1],txt)&&x[1].length>0;
const camps=(o,x,obl,opc=[])=>{for(const k of obl)if(x[k]===undefined)err(o,`falta «${k}»`);for(const k of Object.keys(x))if(![...obl,...opc].includes(k))err(o,`el camp «${k}» no existeix`)};
const textos=x=>typeof x==='string'?[x]:Array.isArray(x)?x.flatMap(textos):x&&typeof x==='object'?Object.values(x).flatMap(textos):[];
const net=(o,x)=>{for(const t of textos(x)){if(/<\/?[a-z]|&[a-z]+;|\*\*|\]\(/i.test(t))err(o,`hi ha codi o format dins del text: «${t.slice(0,60)}»`);if(/\bl\.l/i.test(t))av(o,`«l.l» en lloc de «l·l»: «${t.slice(0,60)}»`)}};
const fonts=(o,f,min)=>{if(!llista(f,x=>Array.isArray(x)&&x.length===2&&txt(x[0])&&/^https:\/\/[^\s]+$/.test(x[1])))return err(o,'les fonts han de ser ["títol", "https://..."]');if(f.length<min)err(o,`calen com a mínim ${min} fonts i n'hi ha ${f.length}`);if(new Set(f.map(x=>x[1])).size<f.length)err(o,'hi ha una font repetida')};
const entre=(o,que,n,a,b,f=err)=>{if(n<a||n>b)f(o,`${que}: n'hi ha ${n} i n'hi ha d'haver entre ${a} i ${b}`)};

// Dibuixos nous
const extra=L.llegeix('dades/dibuixos.json');
const svgBo=(o,s)=>{for(const m of s.matchAll(/<\/?([a-z]+)([^>]*)>/gi)){if(!['g','path','circle','rect','ellipse','line','polyline','polygon'].includes(m[1]))err(o,`etiqueta no permesa: ${m[1]}`);if(/\bon\w+=|href|url\(|style=/i.test(m[2]))err(o,'atribut no permès')}if(!/<\w/.test(s))err(o,'està buit')};
for(const [n,d] of Object.entries(extra.noticies)){if(D[n])err('dibuixos.json',`«${n}» ja existeix`);if(!/^#[0-9a-f]{3,6}$/i.test(d?.[0])||!txt(d?.[1]))err('dibuixos.json',`«${n}» ha de ser ["#color","<svg>"]`);else svgBo(`dibuix ${n}`,d[1])}
for(const [n,d] of Object.entries(extra.mites||{})){if(!/^[a-z][a-z0-9-]*$/.test(n))err('dibuixos.json',`nom d'icona no vàlid: «${n}»`);if(!/^#[0-9a-f]{3,6}$/i.test(d?.[0])||!txt(d?.[1]))err('dibuixos.json',`la icona «${n}» ha de ser ["#color","<svg>"]`);else svgBo(`icona ${n}`,d[1])}
for(const [n,s] of Object.entries(extra.formes)){if(H[n]||ESPECIALS.includes(n))err('dibuixos.json',`la forma «${n}» ja existeix`);if(!/^[a-z][a-z0-9]*$/.test(n))err('dibuixos.json',`nom de forma no vàlid: «${n}»`);svgBo(`forma ${n}`,s)}
afegeix(extra);

// Fitxes
const F=L.fitxes(),noms=new Set(Object.values(F).map(f=>f.paraula)),E=L.edicions();
const COLORS=['v','r','g','d','t','x','w','m','l'],AMB_COLOR=['bac','pla','adn','esc','bub','per','con','cro','pes'];
for(const [arx,f] of Object.entries(F)){const o=`fitxa ${f.paraula||arx}`;
 camps(o,f,['paraula','d','e','v','r']);net(o,[f.e,f.d.map(x=>x[2])]);
 if(slug(f.paraula)!==arx)err(o,`el fitxer s'hauria de dir ${slug(f.paraula)}.json`);
 if(f.d?.length!==3)err(o,'calen 3 dibuixos');
 for(const d of f.d||[]){if(!BG[d[0]])err(o,`fons desconegut: ${d[0]}`);if(!txt(d[2]))err(o,'falta el peu d\'un dibuix');
  for(const q of String(d[1]).split(';')){const [n,...a]=q.trim().split(' ');
   if(!H[n]&&!ESPECIALS.includes(n)){err(o,`la forma «${n}» no existeix`);continue}
   const [x,y]=[+a[0],+a[1]];if(!(x>=0&&x<=240&&y>=0&&y<=160))err(o,`«${q.trim()}» queda fora del dibuix (240 x 160)`);
   if(H[n]&&!['seq','grup'].includes(n)&&a[2]!==undefined&&!(+a[2]>0&&+a[2]<=3))err(o,`mida no vàlida a «${q.trim()}»`);
   if(AMB_COLOR.includes(n)&&a[3]&&!(COLORS.includes(a[3])||n==='esc'&&a[3]==='h'))err(o,`color desconegut a «${q.trim()}»`)}}
 if(!llista(f.e,seccio)||f.e.length!==3)err(o,'calen 3 apartats de text');
 else entre(o,'paraules de text',f.e.flatMap(x=>[x[0],...x[1]]).join(' ').split(/\s+/).length,100,190,av);
 if(!Array.isArray(f.v)||!/^https:\/\/[a-z]+\.wikipedia\.org\/wiki\//.test(f.v[1]))err(o,'falta l\'enllaç a la Viquipèdia');else if(!f.v[1].startsWith('https://ca.'))av(o,'la Viquipèdia no és en català: comprova que l\'article català no existeixi');
 for(const r of f.r||[])if(!noms.has(r))err(o,`la paraula relacionada «${r}» no té fitxa`)}

// Edicions
const SENSIBLE=/\b(suicid|autolesi|depressi|ansietat|anorexi|bulimi|trastorns? alimentari|dieta|obesitat|alcohol|tabac|vaping|vapejador|cannabis|drog|addicci|ludopati|sexualitat|relacions sexuals|transmissio sexual|anticoncep|embaras|avortament)/;
const EXAGERA=/\b(miracul|revolucionari|cura definitiva|cura del|la cura de|per fi|descobreixen la cura|increible|espectacular|historic)/;
const clau=t=>norm(t).replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>3),semblant=(a,b)=>{const A=new Set(clau(a)),B=new Set(clau(b));return [...A].filter(w=>B.has(w)).length/Math.max(1,Math.min(A.size,B.size))};
const vist={titol:new Map,doi:new Map,mite:new Map,dilema:new Map},repe=(tipus,k,o)=>{if(!k)return;const n=tipus==='doi'?k:norm(k).replace(/[^a-z0-9]+/g,' ').trim();if(vist[tipus].has(n))err(o,`repetit (${tipus}): ja surt a ${vist[tipus].get(n)}`);else{if(tipus!=='doi')for(const [q,on] of vist[tipus])if(semblant(q,k)>=.7)av(o,`s'assembla molt a ${on}: «${k}»`);vist[tipus].set(n,o)}};
for(const d of [...E].reverse()){const nova=d.id===ID,q=nova?err:av;
 camps(d.id,d,['id','data','noticies'],['mite','dilema']);
 if(!existsSync(L.cami(`dades/edicions/${d.id}.json`)))err(d.id,'el nom del fitxer i la data (id) no coincideixen');
 if(d.data!==L.dataText(d.id))err(d.id,`la data escrita hauria de ser «${L.dataText(d.id)}»`);
 if(nova){if(L.dilluns(d.id)!==d.id)err(d.id,'la data ha de ser un dilluns');if(E[0].id!==d.id)err(d.id,'no és l\'edició més recent');if(!d.mite)err(d.id,'falta el mite');if(!d.dilema)err(d.id,'falta el dilema');
  entre(d.id,'notícies',d.noticies.length,1,6);if(d.noticies.length<6)mirar.push(`Hi ha ${d.noticies.length} notícies en lloc de 6.`);if(new Set(d.noticies.map(n=>n.tema)).size<Math.min(L.BLOCS.length,d.noticies.length))av(d.id,'hi ha un bloc repetit i un altre que no surt')}
 if(d.mite){const o=`${d.id} mite`,m=d.mite;camps(o,m,['frase','cert','dibuix','text','fonts']);if(m.dibuix!==undefined&&!Object.hasOwn(MITES,m.dibuix))err(o,`la icona «${m.dibuix}» no és a «mites» de dades/dibuixos.json`);const rep=E.find(x=>x.id<d.id&&x.mite?.dibuix===m.dibuix);if(nova&&rep)av(o,`fa servir la mateixa icona que el mite del ${rep.id}`);net(o,[m.frase,m.text]);if(typeof m.cert!=='boolean')err(o,'«cert» ha de ser true o false');if(!llista(m.text,txt))err(o,'el text ha de ser una llista de paràgrafs');fonts(o,m.fonts,nova?2:1);repe('mite',m.frase,o)}
 if(d.dilema){const o=`${d.id} dilema`,m=d.dilema;camps(o,m,['titol','text','favor','contra','preguntes','fonts']);net(o,{...m,fonts:[]});for(const k of ['text','favor','contra','preguntes'])if(!llista(m[k],txt))err(o,`«${k}» ha de ser una llista de textos`);else if(k!=='text')entre(o,k,m[k].length,2,4,q);fonts(o,m.fonts,nova?2:1);repe('dilema',m.titol,o)}
 d.noticies.forEach((n,i)=>{const o=`${d.id} notícia ${i+1}`;
  camps(o,n,['tema','titol','entrada','dibuix','context','pausa','noticia','importa','prova','compte','preguntes','glossari','fonts']);
  if(!llista(n.context,seccio)||!llista(n.noticia,seccio))return err(o,'«context» i «noticia» han de ser llistes de ["subtítol", ["paràgraf"]]');
  for(const k of ['titol','entrada','pausa','importa','compte'])if(!txt(n[k]))err(o,`«${k}» està buit o té espais de més`);
  net(o,{...n,fonts:[]});if(!L.BLOCS.includes(n.tema))err(o,`el bloc «${n.tema}» no existeix`);if(!D[n.dibuix])err(o,`el dibuix «${n.dibuix}» no existeix`);
  if(!llista(n.prova,p=>[0,1,2,3].includes(p))||!n.prova.length)err(o,'«prova» ha de portar números del 0 al 3');
  entre(o,'paraules',L.paraulesDe(n),800,1100,q);entre(o,'apartats de context',n.context.length,3,4,q);entre(o,'apartats de notícia',n.noticia.length,3,5,q);entre(o,'preguntes',n.preguntes.length,2,2,q);entre(o,'paraules clau',n.glossari.length,3,5,q);
  if(!n.pausa.trim().endsWith('?')&&!n.pausa.includes('?'))err(o,'«Abans de continuar» ha de ser una pregunta');
  fonts(o,n.fonts,2);if(!L.doi(n))err(o,'falta el DOI de l\'estudi original al text d\'una font («... DOI 10.1126/abc»)');
  if(q===err&&!/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/$/.test(n.fonts?.[0]?.[1]))av(o,'la primera font no és la fitxa de PubMed de l\'estudi');
  repe('titol',n.titol,o);repe('doi',L.doi(n),o);
  for(const g of n.glossari){if(!Array.isArray(g)||g.length!==2||!g.every(txt)){err(o,'paraula clau mal escrita');continue}
   if(!noms.has(g[0])){const s=Object.values(F).find(f=>slug(f.paraula)===slug(g[0]));err(o,s?`«${g[0]}» s'ha d'escriure igual que la fitxa: «${s.paraula}»`:`«${g[0]}» no té fitxa`)}}
  const t=norm(textos({...n,fonts:[]}).join(' '));
  if(/\b(infart|ictus)\b/.test(t)&&!t.includes('112'))err(o,'parla d\'infart o ictus i no diu de trucar al 112');
  if(EXAGERA.test(norm(n.titol+' '+n.entrada)))av(o,'el títol o l\'entradeta poden exagerar');
  if(nova&&SENSIBLE.test(t))mirar.push(`Tema delicat (${t.match(SENSIBLE)[0]}): «${n.titol}»`)});
 if(nova&&SENSIBLE.test(norm(textos([d.mite,d.dilema]).join(' '))))mirar.push('El mite o el dilema toquen un tema delicat.')}
if(ID&&!E.some(d=>d.id===ID))err(ID,'no hi ha cap edició amb aquesta data');
for(const f of Object.values(F))if(!E.some(d=>d.noticies.some(n=>n.glossari.some(g=>g[0]===f.paraula))))av(`fitxa ${f.paraula}`,'no surt a cap notícia, així que no es veurà');

// Full de revisió: cada xifra de la notícia ha de tenir la frase de la font que la confirma
const nums=t=>(t.match(/\d[\d.,]*/g)||[]).map(x=>x.replace(/[.,]+$/,'')).filter(x=>x!=='112');
const nova=E.find(d=>d.id===ID);
if(nova){const p=`revisio/${ID}.json`;
 if(!existsSync(L.cami(p)))err(ID,`falta el full de revisió ${p}`);
 else{const R=L.llegeix(p);nova.noticies.forEach((n,i)=>{const o=`${ID} notícia ${i+1}`,r=R.noticies?.[i];
  if(!r||r.titol!==n.titol)return err(o,'el full de revisió no té aquesta notícia en la mateixa posició');
  if(r.doi?.toLowerCase()!==L.doi(n))err(o,'el DOI del full de revisió no coincideix amb el de la notícia');
  if(!['estudi','resum','nota'].includes(r.llegit))err(o,'«llegit» ha de ser estudi, resum o nota');else if(r.llegit!=='estudi')mirar.push(`${r.llegit==='nota'?'Només s\'ha pogut llegir la nota de premsa':'S\'ha llegit el resum, no l\'estudi sencer'}: «${n.titol}»`);
  for(const k of ['llegit_a','segona_font'])if(!/^https:\/\/\S+$/.test(r[k]||''))err(o,`al full de revisió falta «${k}» (una adreça https)`);
  if(!txt(r.interessos))err(o,'al full de revisió falta «interessos»: conflictes d\'interès, o que no se n\'han trobat');
  if(!llista(r.context,x=>txt(x?.diu)&&/^https:\/\//.test(x.font||''))||!r.context.length)err(o,'al full de revisió falta «context», amb la frase i la font de cada afirmació');
  if(r.dubtes)mirar.push(`Dubte a «${n.titol}»: ${r.dubtes}`);
  const X=r.xifres||[];for(const x of X)if(!txt(x.text)||!txt(x.diu)||!/^https:\/\//.test(x.font||''))err(o,`xifra sense frase o sense font: «${x.text}»`);
  const te=new Set(X.flatMap(x=>nums(x.text))),falta=t=>[...new Set(nums(t))].filter(x=>!te.has(x));
  const a=falta([n.titol,n.entrada,n.importa,n.compte,...n.noticia.flatMap(x=>[x[0],...x[1]])].join(' ')),b=falta(n.context.flatMap(x=>[x[0],...x[1]]).join(' ')).filter(x=>!a.includes(x));
  if(a.length)err(o,`xifres sense comprovar al full de revisió: ${a.join(' | ')}`);if(b.length)av(o,`xifres del context sense font al full de revisió: ${b.join(' | ')}`)});
  const notes=(R.noticies||[]).filter(r=>r.llegit==='nota').length;if(notes>1)av(ID,`${notes} notícies només tenen llegida la nota de premsa, i el protocol n'accepta una`);
  mirar.unshift(...(R.revisar_primer||[]))}}

// Enllaços: cap edició no surt amb un enllaç que ningú hagi obert fa poc
{const R=L.registre(),limit=L.mes(L.avui(),-7),fets=new Set;
 for(const d of E)for(const x of L.enllacosDe(d,Object.values(F))){const r=R[x.url];if(fets.has(x.url)||d.id!==ID&&r)continue;fets.add(x.url);
  if(!r)(d.id===ID?err:av)(x.on,`enllaç sense confirmar: ${x.url}. Executa eines/enllacos.mjs`);
  else if(r.data<limit)err(x.on,`fa més d'una setmana que no s'ha obert ${x.url}. Executa eines/enllacos.mjs`)}}

// Joc
const J=L.llegeix('dades/joc.json'),pj=new Map(J.paraules.map(p=>[p[0],p]));
{const v=new Set;for(const p of J.paraules){const o=`joc «${p[0]}»`,w=norm(p[0]);
 if(!/^[a-z]{5,8}$/.test(w)||/ç/i.test(p[0]))err(o,'ha de tenir de 5 a 8 lletres, sense ç, l·l, espais ni guions');
 if(v.has(w))err(o,'està repetida');v.add(w);
 if(!txt(p[1]))err(o,'no té definició');else{if(norm(p[1]).includes(w))err(o,'la definició conté la paraula');else if(norm(p[1]).split(/[^a-z]+/).some(x=>x.length>=5&&x.slice(0,5)===w.slice(0,5)))av(o,`la definició té una paraula de la mateixa família: «${p[1]}»`)}}
 const ara=L.dilluns(L.avui()),S=J.setmanes;
 for(const [k,s] of Object.entries(S)){if(L.dilluns(k)!==k)err('joc',`${k} no és dilluns`);if(s.length!==6||new Set(s).size!==6)err('joc',`la setmana ${k} no té sis paraules diferents`);for(const w of s)if(!pj.has(w))err('joc',`«${w}» (setmana ${k}) no és a la llista`)}
 let n=0;for(let k=ara;S[k];k=L.mes(k,7))n++;if(n<8)(ID?err:av)('joc',`només està planificat per a ${n} setmanes. Executa eines/joc.mjs`);
 if(ID&&!igual(planifica(J,ID>ara?ID:ara),J))err('joc','el repartiment no està al dia. Executa eines/joc.mjs')}

// Jocs a l'aula: les paraules de «ARN missatger», repartides pels cinc blocs
{const A=L.llegeix('dades/aula.json'),v=new Set;if(!igual(Object.keys(A),L.BLOCS))err('aula','els blocs han de ser els cinc del web, en el mateix ordre');
 for(const [b,l] of Object.entries(A)){const t=l.filter(p=>!p[2]).length;if(t<30)err('aula',`«${b}» té ${t} paraules per a 3r, i en calen almenys 30`);
  for(const p of l){const o=`aula «${p[0]}»`,w=norm(p[0]);if(!(p.length===2||p.length===3&&(p[2]===4||p[2]===5))||!txt(p[0])||!txt(p[1])){err(o,'ha de portar la paraula i la definició');continue}
   if(v.has(w))err(o,'està repetida');v.add(w);if(w==='virus')err(o,'no hi pot ser: és la casella que fa perdre');
   if(p[0].length>18||p[0].split(' ').some(x=>x.length>11))err(o,'no hi cap: màxim 18 lletres, i 11 per paraula');
   if(p[1].length>110)err(o,'definició massa llarga (màxim 110 lletres)');if(RegExp('(^|[^a-z])'+w+'([^a-z]|$)').test(norm(p[1])))err(o,'la definició conté la paraula')}}}

// Jocs a l'aula: les preguntes d'«Ull clínic», cadascuna amb la seva font
{const A=L.llegeix('dades/xifres.json'),v=new Set,w=new Set,R=L.registre(),T=Object.values(A).flat();if(!igual(Object.keys(A),L.BLOCS))err('xifres','els blocs han de ser els cinc del web, en el mateix ordre');
 for(const [n,min] of [[3,24],[4,8],[5,8]]){const k=T.filter(p=>(p.n||3)===n).length;if(k<min)err('xifres',`hi ha ${k} preguntes del nivell ${n}, i en calen almenys ${min}`)}
 for(const p of T){const o=`xifra «${p.id}»`;camps(o,p,['id','q','x','u','diu','f'],['r','n','est']);net(o,[p.q,p.diu,p.u]);
  if(!/^[a-z0-9-]+$/.test(p.id)||v.has(p.id))err(o,'el nom ha de ser únic, en minúscules, sense accents i amb guions');v.add(p.id);if(w.has(norm(p.q)))err(o,'la pregunta està repetida');w.add(norm(p.q));
  if(!txt(p.q)||!p.q.endsWith('?')||p.q.length>110)err(o,'la pregunta ha d\'acabar amb ? i fer com a màxim 110 lletres');if(!txt(p.diu)||p.diu.length>160)err(o,'l\'explicació ha de fer com a màxim 160 lletres');
  if(!(p.x>0)||!txt(p.u)||p.n!==undefined&&p.n!==4&&p.n!==5||p.est!==undefined&&p.est!==1)err(o,'«x», «u», «n» o «est» no són correctes');
  if(p.r&&!(p.r.length===2&&p.r[0]<p.r[1]&&p.r[0]<=p.x&&p.x<=p.r[1]))err(o,'l\'interval «r» ha de ser [mínim, màxim] i contenir «x»');
  fonts(o,[p.f],1);if(!R[p.f?.[1]])av(o,`font sense confirmar: ${p.f?.[1]}. Executa eines/enllacos.mjs --xifres`)}}

// Connexions i «Ordena el procés»
const JX=L.llegeix('dades/jocs.json');
{const adreces=new Set(['#noticies','#debat','#glossari',...E.flatMap(d=>['#debat-'+d.id,...d.noticies.map((_,i)=>`#n-${d.id}-${i+1}`)]),...Object.keys(F).map(k=>'#paraula-'+k)]);
 for(const t of TIPUS){const v=new Set;for(const j of JX[t]){const o=`${t} «${j.id}»`;
  camps(o,j,t==='ordena'?['id','titol','passos','explica']:['id','grups'],['ed','mes']);net(o,j);
  if(!/^[a-z0-9-]+$/.test(j.id)||v.has(j.id))err(o,'el nom ha de ser únic, en minúscules, sense accents i amb guions');v.add(j.id);
  if(j.ed!==undefined&&!E.some(d=>d.id===j.ed))err(o,`«ed» ha de ser la data d'una edició que existeixi: ${j.ed}`);
  if(j.mes&&!(txt(j.mes[0])&&adreces.has(j.mes[1])))err(o,`l'enllaç de «mes» no existeix: ${j.mes[1]}`);
  if(t==='ordena'){if(!txt(j.titol)||!txt(j.explica))err(o,'falta el títol o l\'explicació');if(!llista(j.passos,txt)||j.passos.length!==6||new Set(j.passos).size!==6)err(o,'calen 6 passos diferents');else for(const p of j.passos)if(p.length>80)err(o,`pas massa llarg (màxim 80 lletres): «${p}»`);continue}
  if(j.grups?.length!==4||!j.grups.every(g=>g.length===3&&txt(g[0])&&llista(g[1],txt)&&g[1].length===4&&txt(g[2]))){err(o,'calen 4 grups: ["nom",[4 paraules],"explicació"]');continue}
  const w=j.grups.flatMap(g=>g[1]);if(new Set(w.map(norm)).size!==16)err(o,'hi ha una paraula repetida');
  for(const x of w)if(x.split(' ').some(p=>p.length>11)||x.split(' ').length>2)err(o,`«${x}» no hi cap: màxim dues paraules d'11 lletres`);
  for(const g of j.grups)for(const x of g[1])if(norm(g[0]).split(/[^a-z]+/).includes(norm(x)))err(o,`el nom del grup «${g[0]}» conté una de les seves paraules`)}}
 const ara=L.dilluns(L.avui());for(const [k,s] of Object.entries(JX.setmanes))if(L.dilluns(k)!==k||s.length!==2||!TIPUS.every((t,i)=>JX[t].some(j=>j.id===s[i])))err('jocs',`la setmana ${k} no és correcta`);
 let n=0;for(let k=ara;JX.setmanes[k];k=L.mes(k,7))n++;if(n<8)(ID?err:av)('jocs',`només estan planificats per a ${n} setmanes. Executa eines/joc.mjs`);
 if(ID&&!igual(planificaJocs(JX,ID>ara?ID:ara),JX))err('jocs','el repartiment no està al dia. Executa eines/joc.mjs');
 if(ID){const nous=TIPUS.flatMap(t=>JX[t].filter(j=>j.ed===ID).map(j=>t==='ordena'?`Ordena el procés «${j.titol}»`:`Connexions: ${j.grups.map(g=>g[0]).join(' / ')}`));if(nous.length)mirar.push(`Jocs nous, que sortiran la setmana següent. ${nous.join('. ')}`);for(const [i,t] of TIPUS.entries()){const jugats=new Set(Object.entries(JX.setmanes).filter(([k])=>k<=ID).map(([,s])=>s[i])),queden=JX[t].filter(j=>!jugats.has(j.id)).length;
   if(!JX[t].some(j=>j.ed===ID))av('jocs',`aquesta edició no porta cap joc nou de «${t}»`);if(queden<4)av('jocs',`només queden ${queden} jocs de «${t}» per estrenar: afegeix-ne més`)}}}

// Índex
if(!igual(L.llegeix('dades/index.json'),JSON.parse(JSON.stringify(L.ferIndex())))||!igual(L.llegeix('dades/cerca.json'),L.ferCerca()))err('índex','no està al dia. Executa eines/index.mjs');
for(const [f,t] of Object.entries(L.segell()))if(readFileSync(L.cami(f),'utf8')!==t)err(f,'el segell del codi no està al dia. Executa eines/index.mjs');

// Què ha canviat respecte del web publicat
const B=L.base();let comparat=false;
if(ID&&B)try{L.git('cat-file','-e',B+':dades/index.json');comparat=true}catch{}
if(comparat){
 const canvis=[...L.git('diff','--name-only','--no-renames',B).split('\n'),...L.git('ls-files','--others','--exclude-standard').split('\n')].filter(Boolean),teves=new Set(nova?.noticies.flatMap(n=>n.glossari.map(g=>`dades/fitxes/${slug(g[0])}.json`)));
 const abans=p=>{try{return JSON.parse(L.git('show',B+':'+p))}catch{return null}};
 for(const p of canvis){
  if(!/^(dades|revisio)\//.test(p)){if(!DIS)err(p,'una edició setmanal només pot canviar dades')}
  else if(p==='revisio/enllacos.json')continue;
  else if(/^dades\/(edicions|fitxes)\/|^revisio\//.test(p)&&abans(p)&&!CORR)err(p,'ja estava publicat i ha canviat');
  else if(/^dades\/fitxes\//.test(p)&&!abans(p)&&!teves.has(p))av(p,'fitxa nova que no surt a cap notícia d\'aquesta edició')}
 const V=abans('dades/joc.json'),ara=L.dilluns(L.avui());if(V)for(const [k,s] of Object.entries(V.setmanes))if(k<=ara&&!igual(s,J.setmanes[k]))err('joc',`han canviat les paraules de la setmana ${k}, que ja s'hi juga`);
 const W=abans('dades/jocs.json');if(W)for(const [k,s] of Object.entries(W.setmanes))if(k<=ara&&!igual(s,JX.setmanes[k]))err('jocs',`han canviat els jocs de la setmana ${k}, que ja s'hi juga`)}
else if(ID)av('publicat','no s\'ha pogut comparar amb el web publicat (branca main)');

const mostra=(t,l)=>l.length&&console.log(`\n${t} (${l.length})\n- ${[...new Set(l)].join('\n- ')}`);
mostra('ERRORS: no es pot publicar',errors);mostra('AVISOS: mira-ho i decideix',avisos);mostra('PER AL PROFESSOR: què convé revisar primer',mirar);
console.log(errors.length?'\nRESULTAT: hi ha errors.':`\nRESULTAT: dades correctes. ${E.length} edicions, ${noms.size} fitxes, ${J.paraules.length} paraules del joc.`);
process.exitCode=errors.length?1:0;
