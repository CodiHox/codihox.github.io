// Obre el web en un navegador de debò, en mida de mòbil i d'ordinador, i visita totes les adreces internes.
// Ús: node eines/prova-web.mjs [AAAA-MM-DD] [carpeta per a les captures]
// Amb --public, prova el web ja publicat (l'adreça de configuracio.json) en lloc dels fitxers d'aquí.
// Amb una data, visita sencera aquella edició i només una mostra de les antigues. Sense data, ho visita tot.
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {execSync} from 'node:child_process';
import {readFileSync,mkdirSync} from 'node:fs';
import {extname,join,normalize} from 'node:path';
import {ARREL,llegeix} from './lib.mjs';
import {slug} from '../dibuixos.js';
const {chromium}=createRequire(join(execSync('npm root -g',{encoding:'utf8'}).trim(),'x.js'))('playwright');
const args=process.argv.slice(2),PUB=args.includes('--public'),ed=args.find(a=>/^\d{4}-/.test(a)),fotos=args.find(a=>!/^(\d{4}-|--)/.test(a));
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const srv=createServer((q,r)=>{try{const p=normalize(decodeURIComponent(q.url.split('?')[0]));const b=readFileSync(join(ARREL,p==='/'?'index.html':p));r.writeHead(200,{'content-type':T[extname(p)||'.html']||'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const U=PUB?llegeix('configuracio.json').adreca:`http://127.0.0.1:${srv.address().port}/`,I=llegeix('dades/index.json'),P=[];
const rutes=['inici','noticies','debat','debats','sinapsi','canals','podcasts','llibres','articles','jocs','jocs-anteriors','joc','connexions','ordena','arn','taula','guia','ull','xifres','pissarra','glossari','sobre'];
I.edicions.forEach((d,i)=>{if(ed&&d.id!==ed&&i%10)return;rutes.push('debat-'+d.id,...d.noticies.map((_,j)=>`n-${d.id}-${j+1}`))});
const seves=ed&&new Set(I.edicions.find(d=>d.id===ed)?.noticies.flatMap(n=>n.glossari.map(g=>g[0])));
I.fitxes.forEach((w,i)=>{if(!ed||seves.has(w)||!(i%10))rutes.push('paraula-'+slug(w))});
if(fotos)mkdirSync(fotos,{recursive:true});
const b=await chromium.launch(PUB&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{});
// Mòbil i ordinador es proven alhora
await Promise.all([['mobil',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],['ordinador',{viewport:{width:1280,height:900}}]].map(async([nom,o])=>{
 const c=await b.newContext(o),p=await c.newPage();let on='';
 await c.route(/^https:\/\/fonts\./,r=>r.continue());
 p.on('pageerror',x=>P.push(`${nom} ${on}: ${x.message}`));
 p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g/.test(m.location().url))P.push(`${nom} ${on}: ${m.text()}`)});
 for(const h of rutes){on='#'+h;
  await p.goto('about:blank');await p.goto(U+on);
  await p.waitForFunction(()=>!document.querySelector('main').hasAttribute('aria-busy'),null,{timeout:15000}).catch(()=>P.push(`${nom} ${on}: no acaba de carregar`));
  const vol=/^jocs-anteriors/.test(h)?'p-anteriors':/^(joc|connexions|ordena)-/.test(h)?'p-'+h.split('-')[0]:h.startsWith('n-')?'p-noticia':h.startsWith('debat-')?'p-debat':h.startsWith('paraula-')?'p-paraula':/^(noticies|debats|glossari)-/.test(h)?'p-'+h.split('-')[0]:'p-'+h;
  const s=await p.evaluate(()=>({v:[...document.querySelectorAll('main>[id^=p-]')].filter(x=>!x.hidden).map(x=>x.id).join(),ample:document.documentElement.scrollWidth-innerWidth,brut:/undefined|\[object|NaN/.test(document.querySelector('main').innerText),tort:[...document.querySelectorAll('.c h3,.c p,#p-sobre p,#p-sobre li,#p-sobre .blo span,.reg p,.reg li,#p-noticia .cp p:not(.lec),#p-noticia .pau,#p-noticia .g p,#p-noticia .g dd,#p-noticia .g .q li,#p-debat .in>p,#deb p,#deb li,#gli,#gl dd,#p-paraula .cp p,#p-paraula .tx p')].filter(x=>{const c=getComputedStyle(x);return c.textAlign!=='justify'||c.display==='inline'}).length,mite:[...document.querySelectorAll('#duo a:first-child,.mi')].filter(x=>/Cert o fals/.test(x.textContent)&&!x.querySelector('.ico')).length,dil:[...document.querySelectorAll('#duo a,.di')].filter(x=>/El dilema/.test(x.textContent)&&!(x.querySelector('.ico')&&getComputedStyle(x).backgroundColor==='rgb(255, 225, 77)')).length,buits:[...document.querySelectorAll('.dib svg')].filter(x=>x.children.length<2).length}));
  // Les pàgines de notícies, les de debats i les lletres del glossari surten soles quan n'hi ha prou: se segueixen els seus enllaços
  // De «Jocs anteriors», també els jocs de les tres setmanes més noves
  if(h==='jocs-anteriors')for(const x of await p.$$eval('#ato li:nth-child(-n+3) a',a=>a.map(x=>x.hash.slice(1))))if(!rutes.includes(x))rutes.push(x);
  if(/^(noticies|debats|glossari|jocs-anteriors)/.test(h))for(const x of await p.$$eval('.pag a',a=>a.map(x=>x.hash.slice(1))))if(!rutes.includes(x))rutes.push(x);
  if(/^noticies/.test(h)){const x=await p.$$eval('#llista h2',a=>new Set(a.map(y=>y.dataset.d)).size),buits=await p.$$eval('#llista .dues',a=>a.filter(y=>[...y.children].reduce((s,z)=>s+(z.matches('.big')?2:1),0)%2||getComputedStyle(y).gridTemplateColumns.split(' ').length!==2).length);if(buits)P.push(`${nom} ${on}: hi ha d'haver dues notícies per fila, sense forats`);const t=Math.min(4,I.edicions.length);if(!x||x>4||h==='noticies'&&x!==t)P.push(`${nom} ${on}: surten ${x} setmanes, i n'hi ha d'haver 4 per pàgina`)}
  if(s.v!==vol)P.push(`${nom} ${on}: s'obre ${s.v||'res'} en lloc de ${vol}`);
  if(s.ample>1)P.push(`${nom} ${on}: la pàgina surt ${s.ample} píxels per la dreta`);
  if(s.brut)P.push(`${nom} ${on}: hi ha text que no toca (undefined)`);
  if(s.tort)P.push(`${nom} ${on}: hi ha ${s.tort} textos sense justificar (targetes, notícies, debat, glossari, «El projecte» o regles del joc)`);
  if(s.mite)P.push(`${nom} ${on}: falta la icona de «Cert o fals?»`);
  if(s.dil)P.push(`${nom} ${on}: el dilema no surt en groc o no porta la icona`);
  // La portada ha de ser simètrica i, a part de la gran, amb totes les notícies iguals, amb qualsevol nombre de notícies i amplada de pantalla
  if(h==='inici'&&nom==='ordinador'){for(const w of [720,1024,1100,1280]){await p.setViewportSize({width:w,height:900});
   const f=await p.evaluate(()=>{const g=document.querySelector('#port'),html=g.innerHTML,o=[...g.children].map(x=>x.outerHTML),G=g.getBoundingClientRect(),mal=[];
    for(let n=1;n<=9;n++){g.innerHTML=Array.from({length:n},(_,i)=>i?o[1+(i-1)%Math.max(1,o.length-1)]||o[0].replace(' big',''):o[0]).join('');const fi={},m=new Set;
     for(const c of g.children){const r=c.getBoundingClientRect();(fi[Math.round(r.top)]??=[]).push(r);if(!c.matches('.big'))m.add(Math.round(r.width))}
     if(m.size>1||Object.values(fi).some(v=>Math.abs((v[0].left-G.left)-(G.right-v.at(-1).right))>2))mal.push(n)}
    g.innerHTML=html;return mal});
   if(f.length)P.push(`${nom} ${on}: a ${w} píxels, la portada no és simètrica amb aquest nombre de notícies: ${f.join(', ')}`)}
   await p.setViewportSize(o.viewport)}
  if(s.buits)P.push(`${nom} ${on}: hi ha dibuixos buits`);
  if(fotos&&(!ed||h==='inici'||h.includes(ed)||h.startsWith('paraula-')))await p.screenshot({path:join(fotos,`${nom}-${h}.jpg`),type:'jpeg',quality:70,fullPage:true})}
 // En acabar un joc hi ha d'haver «Reinicia el joc» al costat de «Copia el resultat», i l'ha de tornar a començar
 const torna=async(fi,id,peca,quants)=>{if(!await p.isVisible(fi)){P.push(`${nom} ${on}: el joc no s'acaba bé`);return}const x=await p.$$eval(`${fi} .fib button`,b=>b.map(y=>[y.textContent,Math.round(y.getBoundingClientRect().top)]));
  if(x.length!==2||x[1][0]!=='Reinicia el joc'||x[0][1]!==x[1][1]){P.push(`${nom} ${on}: falta «Reinicia el joc» al costat de «Copia el resultat»`);return}
  await p.click('#'+id);if(await p.isVisible(fi)||await p.locator(peca).count()!==quants)P.push(`${nom} ${on}: «Reinicia el joc» no torna a començar el joc`)};
 // El joc: s'escriu una paraula i la cerca troba text de dins d'una notícia
 on='#joc';await p.goto(U+on);await p.waitForSelector('#tec button');
 for(let i=0;i<8;i++)await p.click('#tec [data-k=A]');await p.click('#tec [data-k=Enter]');
 if(await p.locator('#tau .fila').first().locator('.r0,.r1,.r2').count()<5)P.push(`${nom}: el joc no respon`);
 for(let k=0;k<5;k++){for(let i=0;i<8;i++)await p.click('#tec [data-k=A]');await p.click('#tec [data-k=Enter]')}
 await torna('#fin','jrei','#tau .r0,#tau .r1,#tau .r2',0);
 // Connexions i «Ordena el procés»: es resolen sencers amb les dades
 const JX=llegeix('dades/jocs.json');on='#connexions';await p.goto('about:blank');await p.goto(U+on);await p.waitForSelector('#cta button');
 {const w=await p.$$eval('#cta button',b=>b.map(x=>x.dataset.w)),j=JX.connexions.find(j=>j.grups.every(g=>g[1].every(x=>w.includes(x))));
  if(w.length!==16||!j)P.push(`${nom} ${on}: no surten les 16 paraules d'un joc`);
  else{const surt=await p.$$eval('#cta button',b=>b.filter(x=>x.clientWidth<55||x.scrollWidth>x.clientWidth+1||x.firstChild.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+1).map(x=>x.dataset.w));if(surt.length)P.push(`${nom} ${on}: no hi caben ${surt.join(', ')}`);
   for(const g of j.grups){for(const x of g[1])await p.click(`#cta [data-w="${x}"]`);await p.click('#cpro')}
   if(!await p.isVisible('#cfi')||await p.locator('#cgr li').count()!==4)P.push(`${nom} ${on}: el joc no s'acaba bé`)}}
 await torna('#cfi','crei','#cta button',16);
 on='#ordena';await p.goto('about:blank');await p.goto(U+on);await p.waitForSelector('#oll button');
 {const t=await p.textContent('#osub'),q=JX.ordena.find(x=>x.titol===t);
  if(!q)P.push(`${nom} ${on}: no surt cap procés`);
  else{let tocat=0;for(let i=0;i<6;i++){const a=await p.$$eval('#oll span',s=>s.map(x=>x.textContent)),k=a.indexOf(q.passos[i]);if(k===i)continue;
    // El primer que toca es mou tocant-lo i la resta s'arrosseguen, com ho faria un alumne
    if(!tocat){tocat=1;await p.click(`#oll [data-i="${k}"]`);await p.click(`#oll [data-i="${i}"]`)}
    else{await p.locator('#oll').scrollIntoViewIfNeeded();const A=await p.locator(`#oll [data-i="${k}"]`).boundingBox(),B=await p.locator(`#oll [data-i="${i}"]`).boundingBox(),x=A.x+A.width-20;await p.mouse.move(x,A.y+A.height/2);await p.mouse.down();await p.mouse.move(x,A.y,{steps:3});await p.mouse.move(x,B.y+A.height/2,{steps:6});await p.mouse.up()}
    if(await p.textContent(`#oll [data-i="${i}"] span`)!==q.passos[i])P.push(`${nom} ${on}: un pas no va on s'ha deixat`)}
   await p.click('#opro');if(!await p.isVisible('#ofi')||await p.locator('#oll .be').count()!==6)P.push(`${nom} ${on}: el joc no s'acaba bé`)}}
 await torna('#ofi','orei','#oll [aria-pressed]',6);
 // «ARN missatger»: primer es trien els equips i després surten la taula i el guia. Cada guia, en una altra pantalla, ha de veure el mateix tauler amb el número de la partida. Es juga sencera cada versió, de dos, tres i quatre equips.
 on='#arn';await p.goto('about:blank');await p.goto(U+on);await p.waitForSelector('#aver button');await p.click('.vgl a');await p.waitForSelector('#p-paraula:not([hidden])',{timeout:5000}).catch(()=>0);if(!/ARN missatger/.test(await p.textContent('#p-paraula h1')))P.push(`${nom} ${on}: l'enllaç al glossari no porta a la fitxa «ARN missatger»`);await p.goto(U+on);await p.waitForSelector('#aver button');if(await p.isVisible('#aque'))P.push(`${nom} ${on}: es pot començar abans de triar els equips`);if(!await p.isVisible('#abox a[href="#guia"]')||!await p.evaluate(()=>document.querySelector('#abox').compareDocumentPosition(document.querySelector('#aver'))&4))P.push(`${nom} ${on}: el guia no surt abans de triar els equips`);
 {const g=await c.newPage(),veu=(q,s)=>q.$$eval(s+' button',b=>b.map(x=>x.querySelector('span').textContent)),torn=()=>p.textContent('#ator'),EQ=['lila','groc','verd','blau'];await g.goto(U+'#guia');
  const toca=async i=>{await p.click(`#ata [data-i="${i}"]`);await p.waitForTimeout(380);await p.click(`#ata [data-i="${i}"]`)};
  // La versió de 3r es juga sencera. De les de 4t i batxillerat, que fan servir el mateix codi, es mira que el guia i el projector coincideixin
  const NIV=new Map(Object.values(llegeix('dades/aula.json')).flat().map(x=>[x[0],x[2]||3]));
  for(const [v,n] of [[3,2],[3,3],[3,4],[4,2],[4,3],[5,2],[5,4]]){on=`#taula, nivell ${v}, ${n} equips`;await p.goto(U+'#arn');await p.click(`#aver [data-n="${n}"]`);if(v===3&&n===2&&await p.isVisible('#aque'))P.push(`${nom} ${on}: no espera que es triï el nivell`);await p.click(`#acu [data-v="${v}"]`);await p.click('#aque a[href="#taula"]');await p.waitForFunction(x=>!document.querySelector('#p-taula').hidden&&document.querySelector('#anum').textContent.startsWith('Partida '+x),`${v}${n}`);
   const num=(await p.textContent('#anum')).match(/\d{5}/)[0];if(await g.isVisible('#gcan'))await g.click('#gcan');await g.fill('#gnum',num);await g.click('#gfor button');
   const A=await veu(p,'#ata'),G=await veu(g,'#gta'),M=await g.$$eval('#gta button',b=>b.map(x=>+x.className[1])),q=[0,1,2,3,4,5].map(c=>M.filter(x=>x===c).length),un=q.indexOf(Math.max(...q.slice(0,4)));
   if(A.some(x=>!(NIV.get(x)<=v))||A.filter(x=>NIV.get(x)===v).length<11)P.push(`${nom} ${on}: surten paraules d'un nivell més alt, o massa poques del seu`);
   if(A.length!==25||new Set(A).size!==25||A.join()!==G.join())P.push(`${nom} ${on}: el guia no veu les mateixes 25 paraules que el projector`);
   if([...q.slice(0,4)].sort().reverse().join()!=={2:'9,8,0,0',3:'7,6,6,0',4:'6,5,5,5'}[n]||q[5]!==1)P.push(`${nom} ${on}: el repartiment de paraules no és el que toca: ${q}`);
   if(await p.locator('#ata [class^=a]').count())P.push(`${nom} ${on}: el projector ensenya el mapa secret`);
   for(const [x,s] of [[p,'#ata'],[g,'#gta']]){const surt=await x.$$eval(s+' button',b=>b.filter(x=>x.scrollWidth>x.clientWidth+1||x.lastChild.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+1).map(x=>x.textContent));if(surt.length)P.push(`${nom} ${on}: no hi caben ${surt.join(', ')}`)}
   if(v>3)continue;
   const t0=await torn();if(!t0.includes(EQ[un]))P.push(`${nom} ${on}: no comença l'equip que té una paraula més`);
   // Una paraula de ningú fa passar el torn, i «Desfés» el torna
   await toca(M.indexOf(4));if(!(await torn()).includes(EQ[(un+1)%n]))P.push(`${nom} ${on}: el torn no passa a l'equip següent`);await p.click('#ades');if(await torn()!==t0)P.push(`${nom} ${on}: «Desfés» no torna enrere`);
   // A cada torn se'n poden encertar dues com a màxim: llavors passa sol, i aquí els altres equips passen
   let k=0;for(let i=0;i<25;i++)if(M[i]===un){await toca(i);if(++k%2===0&&k<q[un]){if(!(await torn()).includes(EQ[(un+1)%n]))P.push(`${nom} ${on}: el torn no passa després de dues paraules`);for(let j=1;j<n;j++)await p.click('#apas')}else if(k<q[un]&&!(await torn()).includes(EQ[un]))P.push(`${nom} ${on}: no pot destapar la segona paraula`)}
   if(!(await torn()).includes(`Guanya l'equip ${EQ[un]}`))P.push(`${nom} ${on}: no guanya qui ha descobert totes les paraules`);
   await torna('#afi','arei','#ata [aria-pressed]',25);
   // El virus deixa fora qui el destapa. Amb dos equips s'acaba. Amb més, continuen els altres, i el torn se salta el que és fora.
   await toca(M.indexOf(5));if(await torn()!==`${n===2?'Guanya':'Juga'} l'equip ${EQ[(un+1)%n]}${n===2?'!':''}`)P.push(`${nom} ${on}: el virus no deixa fora l'equip que el destapa`);
   if(n>2){for(let i=1;i<n;i++)await p.click('#apas');if(!(await torn()).includes(EQ[(un+1)%n]))P.push(`${nom} ${on}: juga un equip que ja és fora`)}}
  // El compte enrere comença aturat, baixa quan s'engega i, quan s'acaba, passa el torn
  on='#taula, compte enrere';await g.goto('about:blank');await g.clock.install();await g.goto(U+'#taula');await g.waitForSelector('#ata button');await g.click('#anou');if(/Segur/.test(await g.textContent('#anou')))await g.click('#anou');
  const rel=()=>g.textContent('#atem'),a=await g.textContent('#ator');await g.clock.runFor(5000);if(await rel()!=='0:30')P.push(`${nom} ${on}: no comença aturat a 0:30`);
  await g.click('#aten');await g.clock.runFor(10000);if(!/^0:(19|2[01])$/.test(await rel()))P.push(`${nom} ${on}: no baixa bé (${await rel()})`);
  await g.clock.runFor(17000);if(await g.isVisible('.crit'))P.push(`${nom} ${on}: «TEMPS!» surt abans d'hora`);for(let i=0;i<20&&!await g.isVisible('.crit');i++)await g.clock.runFor(300);if(!await g.isVisible('.crit')||await g.textContent('.crit')!=='TEMPS!')P.push(`${nom} ${on}: no surt «TEMPS!»`);await g.clock.runFor(2600);if(await g.isVisible('.crit'))P.push(`${nom} ${on}: «TEMPS!» no se'n va`);
  const amag=await g.$$eval('#ainb,#apan,#anou',b=>b.filter(x=>!x.checkVisibility()).length);if(amag)P.push(`${nom} ${on}: «Instruccions», «Pantalla completa» i «Partida nova» han de ser a la vista`);if(await g.textContent('#ator')===a||!/^0:(30|2\d)$/.test(await rel()))P.push(`${nom} ${on}: en acabar-se el temps, el torn no passa`);
  // L'equip següent no comença fins que es prem el botó, i mentrestant no es pot destapar res
  await g.clock.runFor(5000);const seg=(await g.textContent('#ator')).replace('Juga','Comença');await g.click('#ata button');if(await rel()!=='0:30'||await g.textContent('#acom')!==seg||await g.isVisible('#apas')||await g.isVisible('#aten')||await g.locator('#ata [aria-pressed=true]').count())P.push(`${nom} ${on}: no espera que es premi «${seg}»`);await g.click('#acom');await g.clock.runFor(5000);if(!/^0:2[456]$/.test(await rel())||await g.isVisible('#acom'))P.push(`${nom} ${on}: «Comença l'equip» no engega el temps`);
  await g.click('#atb');await g.click('#atw [data-t="no"]');if(await g.isVisible('#atem'))P.push(`${nom} ${on}: no es pot treure`);await g.click('#atw [data-t="si"]');
  // El temps per torn es tria abans o durant la partida, canvia el del torn que es juga sense acabar-lo de cop, i queda desat
  on='#taula, temps per torn';const mes=x=>g.click(`#atw [data-t="${x}"]`);await mes(15);await g.click('#atw .tanca');if(await rel()!=='0:45')P.push(`${nom} ${on}: no puja a 0:45 (${await rel()})`);
  await g.click('#aten');await g.clock.runFor(35000);const b0=await g.textContent('#ator');await g.click('#atb');for(let i=0;i<2;i++)await mes(-15);if(await g.isEnabled('#atw [data-t="-15"]')||await g.textContent('#ator')!==b0||!/^0:(10|0[89])$/.test(await rel()))P.push(`${nom} ${on}: en abaixar-lo, no deixa acabar el torn (${await rel()})`);
  await g.click('#atw .tanca');await g.clock.runFor(11000);if(await g.textContent('#ator')===b0||await rel()!=='0:15')P.push(`${nom} ${on}: el torn següent no fa servir el temps nou (${await rel()})`);await g.clock.runFor(2000);await g.click('#acom');
  // Les instruccions s'obren a sobre del tauler, aturen el temps mentre es llegeixen i es tanquen amb el botó
  on='#taula, instruccions';const r0=await rel();await g.click('#ainb');await g.clock.runFor(20000);if(!await g.isVisible('#ains')||!/pista el guia/.test(await g.textContent('#ains'))||await rel()!==r0)P.push(`${nom} ${on}: no s'obren bé o el temps no s'atura`);
  if(await g.$eval('#ains',x=>x.scrollWidth>x.clientWidth+1||[...x.querySelectorAll('li')].some(y=>getComputedStyle(y).textAlign!=='justify')))P.push(`${nom} ${on}: el text no hi cap o no és justificat`);
  await g.click('#ains .ab');await g.clock.runFor(3000);if(await g.isVisible('#ains')||await rel()===r0)P.push(`${nom} ${on}: no es tanquen o el temps no continua`);
  await g.reload();await g.waitForSelector('#ata button');if(await rel()!=='0:15')P.push(`${nom} ${on}: el temps triat no queda desat`);
  await g.goto(U+'#arn');await g.click('#p-arn .atp [data-t="15"]');if(await g.textContent('#p-arn output')!=='0:30')P.push(`${nom} #arn: no es pot triar el temps`);
  // També es pot triar jugar sense temps, i «Comença» no obre mai una partida ja acabada
  await g.click('#p-arn .ate [data-t="no"]');await g.click('#aver [data-n="2"]');await g.click('#acu [data-v="3"]');await g.click('#aque a[href="#taula"]');await g.waitForSelector('#ata button');if(await g.isVisible('#atem')||await g.isVisible('#aten'))P.push(`${nom} #arn: «Sense temps» no treu el compte enrere`);
  const num0=(await g.textContent('#anum')).match(/\d{5}/)[0];await g.evaluate(c=>{const s=JSON.parse(localStorage.getItem('aula-32'));s.g=[...Array(25).keys()];localStorage.setItem('aula-32',JSON.stringify(s))},num0);await g.goto('about:blank');await g.goto(U+'#arn');await g.click('#aver [data-n="2"]');await g.click('#acu [data-v="3"]');await g.click('#aque a[href="#taula"]');await g.waitForSelector('#ata button');if(await g.isVisible('#afi')||(await g.textContent('#anum')).includes(num0))P.push(`${nom} #arn: «Comença» obre una partida acabada`);
  // Els exemples: el tauler inventat ha de ser com els de debò, sense cap paraula tallada
  for(const [r,q,k] of [['#arn','#exg .mini',25],['#arn','#ext .mini',25],['#guia','#exq',5]]){await g.goto(U+r);if(r==='#arn'){if(!await g.evaluate(()=>{const d=document.querySelector('#aexe');return d.open})){if(await g.isVisible(q))P.push(`${nom} ${r}: l'exemple es veu sense desplegar-lo`);await g.click('#aexe summary')}if(!await g.isVisible(q))P.push(`${nom} ${r}: l'exemple no es desplega`)}const o=await g.$eval(q,x=>[x.children.length,[...x.children].filter(y=>y.querySelector('span').scrollWidth>y.clientWidth+1).length,x.querySelectorAll('.a0').length]);if(o[0]!==k||o[1]||o[2]!==(q[3]==='g'?9:2))P.push(`${nom} ${r}: l'exemple ${q} no surt bé (${o})`)}
  await g.close()}
 // «Ull clínic»: es juga sencera amb dos, tres i quatre equips, i els punts es calculen a part per comparar-los
 on='#ull';await p.goto('about:blank');await p.goto(U+on);await p.waitForSelector('#xver button');if(await p.isVisible('#xque'))P.push(`${nom} ${on}: es pot començar abans de triar`);
 {const X=new Map(Object.values(llegeix('dades/xifres.json')).flat().map(x=>[x.q,x])),vistes=new Set;
  for(const [v,n] of [[3,2],[3,3],[4,4],[5,3]]){on=`#xifres, nivell ${v}, ${n} equips`;await p.goto(U+'#ull');await p.click(`#xver [data-n="${n}"]`);await p.click(`#xcu [data-v="${v}"]`);await p.click('#xque a');await p.waitForFunction(k=>!document.querySelector('#p-xifres').hidden&&document.querySelectorAll('#xeq fieldset').length===k,n);
   const T=Array(n).fill(0);let propies=0;
   for(let i=0;i<8;i++){const q=X.get(await p.textContent('#xq'));if(!q){P.push(`${nom} ${on}: pregunta desconeguda`);break}
    if((q.n||3)>v)P.push(`${nom} ${on}: surt una pregunta d'un nivell més alt`);if((q.n||3)===v)propies++;if(v===3){if(vistes.has(q.id))P.push(`${nom} ${on}: es repeteix «${q.id}» abans que surtin totes`);vistes.add(q.id)}
    if((await p.textContent('#p-xifres')).includes(q.diu))P.push(`${nom} ${on}: l'explicació es veu abans de comprovar`);
    // El primer equip encerta, el segon fa el doble, el tercer, el triple, i el quart no contesta
    const an=q.u==='any',g=[q.x,an?q.x+20:q.x*2,an?q.x+60:q.x*3].slice(0,n),esc=x=>String(+x.toFixed(6)).replace('.',',');
    for(const [j,x] of g.entries()){const m=await p.locator(`#xeq select[data-j="${j}"]`).count()&&x>=1e6?1e6:1;await p.fill(`#xeq input[data-j="${j}"]`,esc(x/m));if(m>1)await p.selectOption(`#xeq select[data-j="${j}"]`,String(m))}
    T[0]+=5;if(n>2)T[1]++;await p.click('#xpro');if(!await p.isVisible('#xval')||!(await p.textContent('#xdiu')).startsWith(q.diu)||!await p.locator('#xfon a[href^="https://"]').count())P.push(`${nom} ${on}: falta la resposta, l'explicació o la font de «${q.id}»`);
    const t=await p.$$eval('#xeq legend b',b=>b.map(x=>+x.textContent));if(t.join()!==T.join())P.push(`${nom} ${on}: els punts són ${t} i haurien de ser ${T} («${q.id}»)`);
    const s=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(s>1)P.push(`${nom} ${on}: la pàgina surt ${s} píxels per la dreta a «${q.id}»`);
    if(i<7)await p.click('#xseg')}
   if(propies<(v===3?8:4))P.push(`${nom} ${on}: hi ha massa poques preguntes del nivell`);if(!/Guanya l'equip lila/.test(await p.textContent('#xft')))P.push(`${nom} ${on}: no guanya qui té més punts`)}
  on='#ull, tria del temps';await p.goto(U+'#ull');await p.click('#xver [data-n="3"]');await p.click('#xcu [data-v="5"]');await p.click('#p-ull .xte [data-t="no"]');if(await p.isVisible('#p-ull .xtp'))P.push(`${nom} ${on}: «Sense temps» no amaga el temps`);await p.click('#xque a');await p.waitForSelector('#xeq input');if(await p.isVisible('#xfi')||await p.isVisible('#xtem'))P.push(`${nom} ${on}: «Comença la partida» no en fa una de nova, sense temps`);
  await p.evaluate(()=>localStorage.removeItem('ull-temps'));for(let i=0;i<8;i++){await p.fill('#xeq input[data-j="0"]','1');await p.click('#xpro');if(i<7)await p.click('#xseg')}
  await torna('#xfi','xrei','#xeq input',3);
  // Empat, corregir, i una partida que es recupera en tornar a obrir la pàgina
  on='#xifres, correcció';await p.fill('#xeq input[data-j="0"]','hola');await p.click('#xpro');if(await p.isVisible('#xres'))P.push(`${nom} ${on}: accepta una resposta que no és un número`);
  for(const j of [0,1,2])await p.fill(`#xeq input[data-j="${j}"]`,'3');await p.click('#xpro');const t=await p.$$eval('#xeq legend b',b=>b.map(x=>+x.textContent));if(new Set(t).size!==1||t[0]<3)P.push(`${nom} ${on}: un empat no dona els mateixos punts a tothom`);
  await p.click('#xcor');if(await p.isVisible('#xres')||await p.inputValue('#xeq input[data-j="1"]')!=='3')P.push(`${nom} ${on}: «Corregeix» no deixa canviar la xifra`);await p.click('#xpro');const q=await p.textContent('#xq');await p.reload();await p.waitForSelector('#xeq fieldset');if(await p.textContent('#xq')!==q||!await p.isVisible('#xres'))P.push(`${nom} ${on}: la partida es perd en tornar a obrir la pàgina`);
  await p.click('#xseg');const q1=await p.textContent('#xq');await p.click('#xalt');if(await p.textContent('#xq')===q1)P.push(`${nom} ${on}: «Canvia la pregunta» no la canvia`);
  on='#xifres, compte enrere';const g=await c.newPage();await g.clock.install();await g.goto(U+'#xifres');await g.waitForSelector('#xeq input');const rel=()=>g.textContent('#xtem');await g.clock.runFor(4000);if(await rel()!=='0:30')P.push(`${nom} ${on}: no comença aturat a 0:30`);
  await g.click('#xtb');await g.click('#xtw [data-t="15"]');if(await rel()!=='0:45')P.push(`${nom} ${on}: no es pot allargar`);await g.click('#xtw .tanca');
  await g.click('#xten');await g.clock.runFor(20000);await g.click('#xinb');await g.clock.runFor(9000);if(!/3 punts/.test(await g.textContent('#xins')))P.push(`${nom} ${on}: falten les instruccions`);await g.click('#xins .ab');if(!/^0:2[456]$/.test(await rel()))P.push(`${nom} ${on}: no baixa bé (${await rel()})`);await g.clock.runFor(22000);if(await g.isVisible('.crit'))P.push(`${nom} ${on}: «TEMPS!» surt abans d'hora`);for(let i=0;i<20&&!await g.isVisible('.crit');i++)await g.clock.runFor(300);if(!await g.isVisible('.crit')||await rel()!=='0:00'||!/acabat el temps/.test(await g.textContent('#xavis')))P.push(`${nom} ${on}: no avisa quan s'acaba`);await g.clock.runFor(2600);if(await g.isVisible('.crit'))P.push(`${nom} ${on}: «TEMPS!» no se'n va`);
  const amag=await g.$$eval('#xinb,#xpan,#xnou',b=>b.filter(x=>!x.checkVisibility()).length);if(amag)P.push(`${nom} ${on}: «Instruccions», «Pantalla completa» i «Partida nova» han de ser a la vista`);await g.close();
  // El nombre de preguntes es tria abans i es canvia durant la partida, sense perdre el que ja s'ha jugat
  on='#ull, nombre de preguntes';await p.goto('about:blank');await p.goto(U+'#ull');await p.click('#xver [data-n="2"]');await p.click('#xcu [data-v="4"]');for(let i=0;i<5;i++)await p.click('#p-ull .xnp [data-p="-1"]');if(await p.isEnabled('#p-ull .xnp [data-p="-1"]'))P.push(`${nom} ${on}: es pot baixar de 3`);
  await p.evaluate(()=>localStorage.removeItem('ull-42'));await p.click('#xque a');await p.waitForSelector('#xeq input');const de=()=>p.textContent('#xnum'),juga=async()=>{await p.fill('#xeq input[data-j="0"]','5');await p.click('#xpro')};
  if(await de()!=='Pregunta 1 de 3')P.push(`${nom} ${on}: no fa cas de la tria (${await de()})`);const q0=await p.textContent('#xq');await p.click('#xtb');for(let i=0;i<2;i++)await p.click('#xtw [data-p="1"]');await p.click('#xtw .tanca');if(await de()!=='Pregunta 1 de 5'||await p.textContent('#xq')!==q0)P.push(`${nom} ${on}: no es pot allargar durant la partida (${await de()})`);
  for(let i=0;i<3;i++){await juga();await p.click('#xseg')}await p.click('#xtb');await p.click('#xtw [data-p="-1"]');if(await p.isEnabled('#xtw [data-p="-1"]'))P.push(`${nom} ${on}: deixa treure la pregunta que es juga`);await p.click('#xtw .tanca');if(await de()!=='Pregunta 4 de 4')P.push(`${nom} ${on}: no es pot escurçar (${await de()})`);await juga();if(!await p.isVisible('#xfi'))P.push(`${nom} ${on}: la partida no s'acaba a l'última pregunta`);
  await p.reload();await p.waitForSelector('#xeq fieldset');if(!await p.isVisible('#xfi')||await de()!=='Pregunta 4 de 4')P.push(`${nom} ${on}: no es recupera bé`);await p.evaluate(()=>localStorage.removeItem('ull-preguntes'))}
 // La pissarra de cada equip: el que s'hi veu en gran, copiat al projector, ha de ser la mateixa xifra, i ha de cabre a la pantalla
 on='#pissarra';await p.goto('about:blank');await p.goto(U+on);await p.waitForSelector('#peq button');await p.click('#peq [data-j="2"]');if(!/Equip verd/.test(await p.textContent('#pcap')))P.push(`${nom} ${on}: no surt l'equip triat`);
 await p.fill('#pnum','hola');await p.click('#pfor .pri');if(await p.isVisible('#pmos'))P.push(`${nom} ${on}: accepta una xifra que no és un número`);
 for(const [t,m,vol] of [['1953',1,'1953'],['30',1e12,'30bilions'],['1',1e6,'1milió'],['1',1e9,'1.000milions'],['2,5',1e3,'2,5mil'],['37000000',1,'37.000.000= 37 milions'],['999999999999999',1,'999.999.999.999.999= 1.000 bilions']]){
  await p.fill('#pnum',t);await p.click(`#pmu [data-m="${m}"]`);await p.click('#pfor .pri');const x=await p.evaluate(()=>{const d=document.querySelector('#pmos'),r=document.createRange();r.selectNodeContents(document.querySelector('#pval'));const q=r.getBoundingClientRect();return [document.querySelector('#pval').textContent,q.left>=0&&q.right<=innerWidth&&d.scrollHeight<=d.clientHeight+1&&d.scrollWidth<=d.clientWidth+1]});
  if(x[0]!==vol)P.push(`${nom} ${on}: amb «${t}» surt «${x[0]}» i hauria de sortir «${vol}»`);if(!x[1])P.push(`${nom} ${on}: «${vol}» no cap a la pantalla`);await p.click('#pcor')}
 await p.click('#pfor .pri');await p.click('#pnet');if(await p.inputValue('#pnum')||await p.isVisible('#pmos'))P.push(`${nom} ${on}: «Pregunta següent» no buida la pissarra`);await p.reload();await p.waitForSelector('#pfor:not([hidden])',{timeout:5000}).catch(()=>P.push(`${nom} ${on}: no recorda l'equip`));
 await c.close()}));
await b.close();srv.close();
if(P.length){console.log(`EL WEB TÉ ${P.length} PROBLEMES:\n- `+[...new Set(P)].join('\n- '));process.exitCode=1}
else console.log(`Web correcte: ${rutes.length} pàgines provades al mòbil i a l'ordinador, sense errors.`);
