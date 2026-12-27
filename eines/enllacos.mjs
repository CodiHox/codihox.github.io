// Prova els enllaços i mira si algun estudi s'ha retirat. Ús: node eines/enllacos.mjs AAAA-MM-DD (una edició i les seves fitxes) o --tots
// BÉ: respon. TRENCAT: la pàgina no existeix. SENSE RESPOSTA CLARA: el lloc o la xarxa no deixen entrar un programa; obre'l amb WebFetch.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {edicions,fitxes,doi} from './lib.mjs';
const run=promisify(execFile),a=process.argv[2],E=edicions().filter(d=>a==='--tots'||d.id===a);
if(!E.length){console.log('Digues una edició (AAAA-MM-DD) o --tots');process.exit(2)}
const F=Object.values(fitxes()),L=new Map,posa=(u,on)=>L.set(u,[...(L.get(u)||[]),on]);
for(const d of E){for(const k of ['mite','dilema'])for(const f of d[k]?.fonts||[])posa(f[1],`${d.id} ${k}`);
 d.noticies.forEach((n,i)=>{for(const f of n.fonts)posa(f[1],`${d.id} notícia ${i+1}`);for(const g of n.glossari){const x=F.find(f=>f.paraula===g[0]);if(x)posa(x.v[1],`fitxa ${x.paraula}`)}})}
const curl=async(u,...o)=>{try{const {stdout}=await run('curl',['-sL','-m','25','--compressed','-A','Mozilla/5.0 (compatible; revisor-enllacos)','-w','\n%{http_code}',...o,'--',u],{maxBuffer:2e7});const i=stdout.lastIndexOf('\n');return [+stdout.slice(i+1),stdout.slice(0,i)]}catch{return [0,'']}};
const prova=async u=>{const m=/^https:\/\/doi\.org\/(10\..+)$/.exec(u);
 // Els DOI es comproven al registre oficial, perquè moltes revistes bloquegen els programes
 if(m){const [c,t]=await curl('https://doi.org/api/handles/'+m[1]);if(/"responseCode":\s*1\b/.test(t))return 'BÉ';if(/"responseCode":\s*100\b/.test(t))return 'TRENCAT';return c===404?'TRENCAT':'SENSE RESPOSTA CLARA'}
 let c;for(let i=0;i<4;i++){[c]=await curl(u,'-o','/dev/null');if(c!==429)break;await new Promise(r=>setTimeout(r,3000*(i+1)))}return c>=200&&c<300?'BÉ':c===404||c===410?'TRENCAT':'SENSE RESPOSTA CLARA'};
const R={'BÉ':[],'TRENCAT':[],'SENSE RESPOSTA CLARA':[]},cua=[...L];
await Promise.all(Array.from({length:3},async()=>{for(let x;x=cua.shift();){const q=await prova(x[0]);R[q].push(`${x[0]}${q==='TRENCAT'&&x[0].includes('//doi.org/')?' [el DOI no està registrat, o l\'estudi és tan nou que encara no funciona]':''} (${[...new Set(x[1])].join(', ')})`)}}));
console.log(`BÉ: ${R['BÉ'].length} de ${L.size}`);for(const k of ['TRENCAT','SENSE RESPOSTA CLARA'])if(R[k].length)console.log(`\n${k} (${R[k].length})\n- ${R[k].join('\n- ')}`);
// Estudis retirats, segons PubMed (com a màxim 3 consultes per segon)
const PM='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/',espera=()=>new Promise(r=>setTimeout(r,500)),pubmed=async u=>{for(let i=0;i<3;i++){await espera();const [c,t]=await curl(PM+u);if(c===200&&!t.includes('rate limit'))try{return JSON.parse(t)}catch{}}return null};
const retirats=[],senseMirar=[];
for(const n of E.flatMap(d=>d.noticies)){const D=doi(n),q=await pubmed('esearch.fcgi?db=pubmed&retmode=json&term='+encodeURIComponent(`"${D}"[doi]`)),id=q?.esearchresult?.idlist?.[0];
 const x=id&&(await pubmed('esummary.fcgi?db=pubmed&retmode=json&id='+id))?.result?.[id];
 if(!x)senseMirar.push(`${n.titol} (${D})`);else if(x.pubtype?.some(t=>/retract/i.test(t))||/^(retracted|withdrawn)/i.test(x.title))retirats.push(`${n.titol} (${D}): ${x.title}`)}
if(retirats.length)console.log(`\nESTUDI RETIRAT: no es pot publicar\n- ${retirats.join('\n- ')}`);
if(senseMirar.length)console.log(`\nNO SURT A PUBMED: comprova a la web de la revista que l'estudi no s'hagi retirat\n- ${senseMirar.join('\n- ')}`);
process.exitCode=R.TRENCAT.length||retirats.length?1:0;
