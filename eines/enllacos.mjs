// Obre tots els enllaços en un navegador de debò, apunta els que funcionen i mira si algun estudi s'ha retirat.
// Ús: node eines/enllacos.mjs AAAA-MM-DD        una edició i les seves fitxes
//     node eines/enllacos.mjs --tots            tot el web
//     node eines/enllacos.mjs --xifres          les fonts de les xifres d'«Ull clínic»
//     node eines/enllacos.mjs --vist ADREÇA "què hi surt" [AAAA-MM-DD]   apunta un enllaç que has obert tu amb una altra eina
//       Si l'eina t'ha donat una còpia desada, posa-hi la data de la còpia, no la d'avui. Sense data, no compta.
// El registre és revisio/enllacos.json. comprova.mjs no deixa passar cap edició amb un enllaç que no hi sigui.
import {execFile,execSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {promisify} from 'node:util';
import {join} from 'node:path';
import {edicions,fitxes,doi,avui,enllacosDe,enllacosXifres,registre,desaRegistre} from './lib.mjs';
const run=promisify(execFile),args=process.argv.slice(2),a=args[0],REG=registre(),dorm=ms=>new Promise(r=>setTimeout(r,ms));

if(a==='--vist'){
 const [,u,t,quan=avui()]=args,hi=[...edicions().flatMap(d=>enllacosDe(d)),...enllacosXifres()].some(x=>x.url===u);
 if(!hi||!t?.trim()){console.log(hi?'Falta dir què hi surt':'Aquesta adreça no és a cap edició ni a les xifres');process.exit(2)}
 if(!/^\d{4}-\d\d-\d\d$/.test(quan)||quan>avui()){console.log('La data ha de ser AAAA-MM-DD i no pot ser futura');process.exit(2)}
 if(REG[u]?.data>quan){console.log(`Ja s'havia vist més tard, el ${REG[u].data}. No canvia res.`);process.exit(0)}
 REG[u]={data:quan,com:'vist',titol:t.trim()};desaRegistre(REG);console.log(`Apuntat, vist el ${quan}: ${u}`);process.exit(0)}

const E=edicions().filter(d=>a==='--tots'||d.id===a);
if(!E.length&&a!=='--xifres'){console.log('Digues una edició (AAAA-MM-DD), --tots o --xifres');process.exit(2)}
const L=new Map;for(const x of [...E.flatMap(d=>enllacosDe(d)),...(a==='--xifres'?enllacosXifres():[])]){const y=L.get(x.url)||{...x,on:[]};if(!y.on.includes(x.on))y.on.push(x.on);L.set(x.url,y)}

const curl=async(u,...o)=>{try{const {stdout}=await run('curl',['-sL','-m','25','--compressed','-w','\n%{http_code} %{content_type}',...o,'--',u],{maxBuffer:5e7});const i=stdout.lastIndexOf('\n'),[c,t='']=stdout.slice(i+1).split(' ');return {codi:+c,tipus:t,text:stdout.slice(0,i)}}catch{return {codi:0,tipus:'',text:''}}};
// Fitxes oficials de PubMed i PubMed Central: la web bloqueja els programes, però el seu servei de dades diu si existeixen.
// Com a màxim 3 consultes per segon, per això van d'una en una.
let torn=Promise.resolve();
const ncbi=u=>torn=torn.then(async()=>{for(let i=0;i<4;i++){await dorm(500*(i+1));const r=await curl('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'+u);if(r.codi===200&&!r.text.includes('rate limit'))try{return JSON.parse(r.text)}catch{}}return null});
const fitxaNcbi=async(db,id)=>{const r=await ncbi(`esummary.fcgi?db=${db}&retmode=json&id=${id}`);return r&&(r.result?.[id]||{error:'no hi és'})};
const doisDe=x=>(x.articleids||[]).filter(i=>i.idtype==='doi').map(i=>i.value.toLowerCase());

const ERROR=/\b(404|410|not found|page (does not|doesn't) exist|p[àa]gina no (trobada|encontrada|existe)|no s'ha trobat|service unavailable|internal server error)\b/i;
const MUR=/just a moment|checking your browser|captcha|are you a robot|access denied|attention required|^403|forbidden/i;
const {chromium}=createRequire(join(execSync('npm root -g',{encoding:'utf8'}).trim(),'x.js'))('playwright');
const nav=await chromium.launch(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{}),ctx=await nav.newContext({locale:'ca-ES',viewport:{width:1280,height:900}});
const obre=async u=>{const p=await ctx.newPage();try{
  const r=await p.goto(u,{waitUntil:'domcontentloaded',timeout:30000});await p.waitForTimeout(1500);
  return {codi:r?.status()||0,titol:(await p.title()).replace(/\s+/g,' ').trim(),url:p.url()}}catch(x){return {codi:0,error:x.message.split('\n')[0]}}finally{await p.close()}};
const arrel=u=>new URL(u).pathname.replace(/\/+$/,'')==='';

// Retorna [resultat, detall]. Resultats: BÉ, FALLA (l'alumne no el pot obrir) i A MÀ (el lloc o la xarxa no deixen entrar aquest programa)
const prova=async({url,titol})=>{
 const m=/^https:\/\/(?:pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)|pmc\.ncbi\.nlm\.nih\.gov\/articles\/PMC(\d+))\/?$/.exec(url);
 if(m){const x=await fitxaNcbi(m[1]?'pubmed':'pmc',m[1]||m[2]);if(!x)return ['A MÀ','PubMed no contesta'];if(x.error||!x.title)return ['FALLA','aquest número no existeix a PubMed'];
  const D=doi({fonts:[[titol,url]]});if(D&&!doisDe(x).includes(D))return ['FALLA',`és un altre estudi: ${x.title}`];
  return ['BÉ',x.title]}
 // Els llibres de l'NCBI, com StatPearls, també es comproven al servei de dades
 const nbk=/^https:\/\/www\.ncbi\.nlm\.nih\.gov\/books\/(NBK\d+)\/?$/.exec(url)?.[1];
 if(nbk){const q=await ncbi('esearch.fcgi?db=books&retmode=json&retmax=50&term='+nbk),ids=q?.esearchresult?.idlist;if(!ids)return ['A MÀ','l\'NCBI no contesta'];if(!ids.length)return ['FALLA','aquest llibre no existeix a l\'NCBI'];
  const s=await ncbi(`esummary.fcgi?db=books&retmode=json&id=${ids.join(',')}`),x=Object.values(s?.result||{}).find(x=>x.rid===nbk);return x?.title?['BÉ',x.title]:['A MÀ','l\'NCBI no en diu el títol']}
 let r;for(let i=0;i<4;i++){if(i)await dorm(4000*i);r=await obre(url);
  if(/download is starting/i.test(r.error||'')){const c=await curl(url,'-r','0-1023');return (c.codi===200||c.codi===206)&&/pdf/i.test(c.tipus)&&c.text.startsWith('%PDF')?['BÉ','Document PDF']:['A MÀ','és un fitxer i no s\'ha pogut llegir']}
  if(r.codi&&r.codi!==429&&r.codi<500)break}
 if(r.codi===404||r.codi===410)return ['FALLA','la pàgina no existeix'];
 if(r.codi>=500)return ['FALLA',`la web dona error ${r.codi}, provat quatre vegades`];
 if(/ERR_NAME_NOT_RESOLVED/.test(r.error||''))return ['FALLA','la web no existeix'];
 if(!r.codi)return ['A MÀ',r.error];
 if(r.codi>=300||MUR.test(r.titol))return ['A MÀ',`el lloc bloqueja els programes (${r.codi})`];
 if(ERROR.test(r.titol))return ['FALLA',`diu: ${r.titol}`];
 if(arrel(r.url)&&!arrel(url))return ['FALLA',`porta a la portada, ${r.url}`];
 return ['BÉ',r.titol||'(sense títol)']};

const R={'BÉ':[],'FALLA':[],'A MÀ':[]},mira=[],avui_=avui(),tots=[...L.values()];
const cua=tots.filter(x=>!x.url.includes('.wikipedia.org')),wiki=tots.filter(x=>x.url.includes('.wikipedia.org'));
const corre=async(q,n,pausa)=>Promise.all(Array.from({length:n},async()=>{for(let x;x=q.shift();){
 const [q1,det]=await prova(x),vell=REG[x.url],lin=`${x.url} (${x.on.join(', ')})`;R[q1].push([x,lin,det]);
 if(q1==='BÉ'){if(vell?.titol!==det)mira.push(`${lin}\n    l'enllaç diu: ${x.titol}\n    la pàgina es diu: ${det}`);REG[x.url]={data:avui_,com:'obert',titol:det}}
 if(q1==='FALLA')delete REG[x.url];
 await dorm(pausa)}}));
await Promise.all([corre(cua,4,0),corre(wiki,1,400)]);await nav.close();
if(a==='--tots')for(const u of Object.keys(REG))if(!L.has(u)&&!enllacosXifres().some(x=>x.url===u))delete REG[u];
desaRegistre(REG);
const pendents=R['A MÀ'].filter(([x])=>REG[x.url]?.data!==avui_);
console.log(`OBERTS I BÉ: ${R['BÉ'].length} de ${L.size}`);
const mostra=(t,l)=>l.length&&console.log(`\n${t} (${l.length})\n- ${l.join('\n- ')}`);
mostra('NO FUNCIONEN: s\'han de canviar',R.FALLA.map(x=>`${x[1]}: ${x[2]}`));
mostra('OBRE\'LS TU amb WebFetch i, si surt la pàgina bona, apunta-ho amb --vist',pendents.map(x=>`${x[1]}: ${x[2]}${REG[x[0].url]?` · vist per última vegada el ${REG[x[0].url].data}`:''}`));
mostra('NOUS O CANVIATS: llegeix si és la pàgina que toca',mira);

// Estudis retirats, segons PubMed
const retirats=[],senseMirar=[];
for(const n of E.flatMap(d=>d.noticies)){const D=doi(n),q=await ncbi('esearch.fcgi?db=pubmed&retmode=json&term='+encodeURIComponent(`"${D}"[doi]`)),id=q?.esearchresult?.idlist?.[0],x=id&&await fitxaNcbi('pubmed',id);
 if(!x||x.error)senseMirar.push(`${n.titol} (${D})`);else if(x.pubtype?.some(t=>/retract/i.test(t))||/^(retracted|withdrawn)/i.test(x.title))retirats.push(`${n.titol} (${D}): ${x.title}`)}
mostra('ESTUDI RETIRAT: no es pot publicar',retirats);
mostra('NO SURT A PUBMED: comprova a la web de la revista que l\'estudi no s\'hagi retirat',senseMirar);
const mal=R.FALLA.length||pendents.length||retirats.length;
console.log(mal?'\nRESULTAT: encara hi ha enllaços per resoldre.':'\nRESULTAT: tots els enllaços estan confirmats.');
process.exitCode=mal?1:0;
