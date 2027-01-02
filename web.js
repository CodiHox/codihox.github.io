import {e,norm,pic,icona,figura,BG,slug,DILEMA,afegeix} from './dibuixos.js?v=afd0448d';
const $=i=>document.getElementById(i),url=u=>/^https:\/\//.test(u)?e(u):'#';
// Dades: cada fitxer es demana només quan cal. A la vista prèvia ja venen dins de la pàgina (#tot).
const DINS=$('tot')&&JSON.parse($('tot').textContent),memo=new Map;
const carrega=p=>{if(!memo.has(p)){const r=DINS?(DINS[p]?Promise.resolve(DINS[p]):Promise.reject(Error('Falta '+p))):fetch('dades/'+p,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(p+' '+r.status);return r.json()});memo.set(p,r);r.catch(()=>memo.delete(p))}return memo.get(p)};
const avaria=()=>{for(const x of document.querySelectorAll('main>[id^=p-]'))x.hidden=x.id!=='p-error';document.querySelector('main').removeAttribute('aria-busy')};
// Talls de síl·laba invisibles: els textos justificats al mòbil queden sense forats, perquè els navegadors no saben partir paraules en català
const VO='aeiouàèéíïòóúü',sil=t=>t.replace(/[a-zà-ü]{7,}/gi,w=>w.replace(RegExp(`(?<=[${VO}])([^${VO}]+)(?=[${VO}])`,'gi'),(c,_,i)=>{const n=/(ll|ny|ph|[pbcgf][lr]|[td]r)$/i.test(c)?2:1,k=c.length-n,p=i+k;return p<2||w.length-p<3||/^(des|sub|trans|in|ex)$/i.test(w.slice(0,p+n))?c:c.slice(0,k)+'\u00ad'+c.slice(k)}));
const parteix=q=>{for(const x of document.querySelectorAll(q))for(const n of x.childNodes)if(n.nodeType===3)n.data=sil(n.data)};parteix('#p-sobre p,#p-sobre li,#p-sobre .blo span,.reg p,.reg li,#p-debat .in>p');
const inicia=async()=>{
const [I,extra,M]=await Promise.all([carrega('index.json'),carrega('dibuixos.json'),carrega('sinapsi.json').catch(()=>({creadors:[],podcasts:[],llibres:[],articles:[]}))]);afegeix(extra);
const E=I.edicions,P=['Ordinador','Cèl·lules','Animals','Persones'];
const N=E.flatMap(d=>d.noticies.map((n,i)=>({...n,id:'n-'+d.id+'-'+(i+1),data:d.data,ed:d.id})));
const sec=a=>a.map(x=>`<h3>${e(x[0])}</h3>${x[1].map(t=>`<p>${e(t)}</p>`).join('')}`).join('');
const card=(n,big)=>`<a class="c${big?' big':''}" href="#${e(n.id)}">${pic(n)}<div><b>${e(n.tema)}, ${n.mins} min</b><h3>${e(n.titol)}</h3><p>${sil(e(n.entrada))}</p></div></a>`;
$('data').textContent='Edició del '+E[0].data;
$('port').innerHTML=N.filter(n=>n.ed===E[0].id).map((n,i)=>card(n,!i)).join('');
const fo=f=>`<div class="fo"><b>Fonts</b><br>${f.map(x=>`<a href="${url(x[1])}" target="_blank" rel="noopener">${e(x[0])}</a>`).join('<br>')}</div>`,ps=t=>t.map(x=>`<p>${e(x)}</p>`).join('');
$('duo').innerHTML=(E[0].mite?`<a href="#debat">${icona(E[0].mite)}<b>Cert o fals?</b><h2>«${e(E[0].mite.frase)}»</h2><span>Comprova-ho</span></a>`:'')+(E[0].dilema?`<a href="#debat">${DILEMA}<b>El dilema</b><h2>${e(E[0].dilema.titol)}</h2><span>Pensa-hi i debat</span></a>`:'')+'<a href="#jocs">'+document.querySelector('.mos').outerHTML.replace(/class="mos"/,'class="ico"').replace(/role="img" aria-label="[^"]*"/,'aria-hidden="true"')+'<b>Jocs</b><h2>Paraules, connexions i processos</h2><span>Juga als tres d\'aquesta setmana</span></a>';
// Debats: a la pàgina del debat hi ha els tres últims. Quan n'hi ha més, surt l'enllaç a la llista sencera, que va per pàgines de 12.
const PER=12,Q=E.filter(x=>x.mite||x.dilema);
const ldeb=o=>`<ul>${o.map(x=>`<li><a href="#debat-${e(x.id)}"><b>${e(x.data)}</b>${x.dilema?`<strong>${e(x.dilema.titol)}</strong>`:''}${x.mite?`<span>Cert o fals? «${e(x.mite.frase)}»</span>`:''}</a></li>`).join('')}</ul>`;
const pagina=(k,t,u,nou='Més nous',antic='Més antics')=>{const v=[...new Set([1,k-1,k,k+1,t])].filter(i=>i>=1&&i<=t);return t>1?`<nav class="pag" aria-label="Pàgines">${k>1?`<a class="pv" href="${u(k-1)}">${nou}</a>`:''}${v.map((i,j)=>(j&&i-v[j-1]>1?'<span>…</span>':'')+`<a href="${u(i)}" aria-label="Pàgina ${i}"${i===k?' aria-current="page"':''}>${i}</a>`).join('')}${k<t?`<a class="pv" href="${u(k+1)}">${antic}</a>`:''}</nav>`:''};
const debats=p=>{const o=Q.filter(x=>x!==E[0]),t=Math.max(1,Math.ceil(o.length/PER)),k=Math.min(Math.max(p,1),t),u=i=>'#debats'+(i>1?'-'+i:'');
 $('dpa').textContent=t>1?`Del més nou al més antic. Pàgina ${k} de ${t}.`:'Del més nou al més antic.';
 $('dto').innerHTML=(o.length?ldeb(o.slice((k-1)*PER,k*PER)):'<p>Encara no n\'hi ha cap. Cada setmana, el debat anterior quedarà guardat aquí.</p>')+pagina(k,t,u)};
const deb=(d,ara)=>{$('deb').innerHTML=(d.mite?`<section class="band mi" data-c="${d.mite.cert?1:0}"><div class="in"><div class="mt">${icona(d.mite)}<div><b>Cert o fals? <span>${e(d.data)}</span></b><h2>«${e(d.mite.frase)}»</h2></div><div class="cf"><button type="button" data-r="1" aria-pressed="false">Cert</button><button type="button" data-r="0" aria-pressed="false">Fals</button></div></div><div class="sol" aria-live="polite"><div hidden><h3></h3>${ps(d.mite.text)}${fo(d.mite.fonts)}</div></div></div></section>`:'')+(d.dilema?`<section class="band di"><div class="in"><div class="dc"><div class="mt">${DILEMA}<div><b>El dilema, <span>${e(d.data)}</span></b><h2>${e(d.dilema.titol)}</h2></div></div><div>${ps(d.dilema.text)}</div></div><div class="fc"><section><h3>Arguments a favor</h3><ul>${d.dilema.favor.map(x=>`<li>${e(x)}</li>`).join('')}</ul></section><section><h3>Arguments en contra</h3><ul>${d.dilema.contra.map(x=>`<li>${e(x)}</li>`).join('')}</ul></section></div><div class="dc"><div><h3>I tu, què en penses?</h3><ol class="q">${d.dilema.preguntes.map(x=>`<li>${e(x)}</li>`).join('')}</ol></div>${fo(d.dilema.fonts)}</div></div></section>`:'');parteix('#deb p,#deb li');
 const o=Q.filter(x=>x!==ara);
 $('dar').innerHTML=o.length?ldeb(o.slice(0,3))+(o.length>3?'<a class="bt" href="#debats">Debats anteriors</a>':''):'<p>Encara no n\'hi ha cap. Cada setmana, el debat anterior quedarà guardat aquí.</p>'};
$('deb').addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;const m=b.closest('.mi'),s=m.querySelector('.sol div');for(const x of m.querySelectorAll('button'))x.setAttribute('aria-pressed',x===b);s.querySelector('h3').textContent=(b.dataset.r===m.dataset.c?'Ben vist: és ':'No ben bé: és ')+(m.dataset.c==='1'?'cert':'fals');s.hidden=false});
// Notícies: 4 setmanes per pàgina. Amb un bloc triat o una cerca es busca a totes les setmanes, i a cada pàgina hi caben fins a 24 notícies.
const SETM=4,MAXN=24,unot=i=>'#noticies'+(i>1?'-'+i:'');
let tema='',C=null,PN=1,EL=E;
// Sempre dues notícies per fila, i les de la mateixa setmana, juntes. Si una setmana en té un nombre senar, la que sobra es posa al costat de la que sobra de la setmana següent, cada columna amb la seva data. Si a la següent no en sobra cap, la primera ocupa tot l'ample i les altres van en parelles.
const files=F=>{const h=d=>`<h2 data-d="${e(d.id)}">${e(d.data)}</h2>`,sec=(d,l,g)=>l.length?`<section class="ed">${h(d)}<div class="dues">${l.map((n,i)=>card(n,g&&!i)).join('')}</div></section>`:'';let o='',ja=0;
 F.forEach(([d,l],i)=>{if(ja){l=l.slice(1);ja=0}const s=F[i+1];if(l.length%2&&s?.[1].length%2){ja=1;o+=sec(d,l.slice(0,-1))+`<div class="ed dues">${[[d,l.at(-1)],[s[0],s[1][0]]].map(([a,n])=>`<section>${h(a)}${card(n)}</section>`).join('')}</div>`}else o+=sec(d,l,l.length%2)});return o};
const llista=(p=1)=>{const q=norm($('cerca').value.trim());if(q&&!C)carrega('cerca.json').then(x=>{C=x;llista(p)}).catch(()=>{});const r=N.filter(n=>(!tema||n.tema===tema)&&(!q||(C?C[n.id]:norm([n.titol,n.entrada,...n.glossari.flat()].join(' '))).includes(q)));
 const F=[];let c=0;for(const d of EL){const x=r.filter(n=>n.ed===d.id),u=F.at(-1);if(!x.length)continue;if(!u||(tema||q?c+x.length>MAXN:u.length>=SETM)){F.push([[d,x]]);c=x.length}else{u.push([d,x]);c+=x.length}}
 const t=Math.max(1,F.length),k=PN=Math.min(Math.max(p,1),t);
 $('npa').hidden=t<2;$('npa').textContent=`De la més nova a la més antiga. Pàgina ${k} de ${t}.`;
 $('llista').innerHTML=files(F[k-1]||[])+pagina(k,t,unot,'Més noves','Notícies anteriors')||(q?'<p>No hi ha cap notícia amb aquesta cerca. Prova una altra paraula o tria «Totes».</p>':'<p>Encara no hi ha cap notícia en aquest bloc. Tria «Totes» per veure les altres.</p>')};
// En canviar de bloc o de cerca es torna a la primera pàgina
const filtra=()=>{if(/^#noticies-/.test(location.hash))try{history.replaceState(null,'','#noticies')}catch{}llista()};
document.querySelector('.fil').addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;tema=b.dataset.t;for(const x of document.querySelectorAll('.fil button'))x.setAttribute('aria-pressed',x===b);filtra()});
$('cerca').addEventListener('input',filtra);
const X=new Set(I.fitxes),sl=w=>'paraula-'+slug(w);
const enl=w=>X.has(w)?`<a href="#${sl(w)}">${e(w)}</a>`:e(w);
const G=new Map;for(const n of N)for(const [w,t] of n.glossari)if(!G.has(w))G.set(w,[t,n]);
// Glossari: fins a 50 paraules surt sencer. A partir de 51, una pàgina per a cada lletra que tingui alguna paraula.
const MOLTES=50,GO=[...G].sort((a,b)=>a[0].localeCompare(b[0],'ca')),PL=GO.length>MOLTES,lle=w=>/^[a-z]/.exec(norm(w))?.[0]||'num',nl=l=>l==='num'?'0-9':l.toUpperCase();
const LL=[...new Set(GO.map(g=>lle(g[0])))].sort();
const glos=q=>{const l=PL&&(LL.includes(q)?q:LL[0]);$('glt').textContent=l?'Glossari: '+nl(l):'Glossari';$('gli').textContent=l?"Tria la lletra per la qual comença la paraula. Toca una paraula per veure'n els dibuixos i una explicació més llarga.":"Les paraules clau de totes les notícies, per ordre alfabètic. Toca'n una per veure'n els dibuixos i una explicació més llarga.";
 $('gll').hidden=!l;$('gll').innerHTML=l?LL.map(x=>`<a href="#glossari-${x}"${x===l?' aria-current="page"':''}>${nl(x)}</a>`).join(''):'';
 $('gl').innerHTML=GO.filter(g=>!l||lle(g[0])===l).map(([w,[t,n]])=>`<div><dt>${enl(w)}</dt><dd>${e(t)}</dd>${X.has(w)?`<a href="#${sl(w)}">Aprofundeix-hi</a>`:`<a href="#${e(n.id)}">${e(n.titol)}</a>`}</div>`).join('');parteix('#gli,#gl dd')};
const par=(w,f)=>{const [t]=G.get(w),ns=N.filter(n=>n.glossari.some(g=>g[0]===w));$('p-paraula').innerHTML=`<header class="band cp"><div class="in">${PL?`<a class="tor" href="#glossari-${lle(w)}">Glossari: ${nl(lle(w))}</a>`:'<a class="tor" href="#glossari">Tot el glossari</a>'}<h1 tabindex="-1">${e(w)}</h1><p>${e(t)}</p></div></header><div class="band"><div class="in"><ol class="dib">${f.d.map(d=>`<li><svg viewBox="0 0 240 160" role="img" aria-label="${e(d[2])}"><rect width="240" height="160" fill="${BG[d[0]]||BG.pal}"/>${figura(d[1])}</svg><p>${e(d[2])}</p></li>`).join('')}</ol><div class="tx">${f.e.map(x=>`<h2>${e(x[0])}</h2>${x[1].map(p=>`<p>${e(p)}</p>`).join('')}`).join('')}</div>${f.v?`<a class="viq" href="${url(f.v[1])}" target="_blank" rel="noopener">Vols saber-ne més?<b>${e(f.v[0])}, a la Viquipèdia</b></a>`:''}<h2 style="font-size:22px">Paraules relacionades</h2><div class="rel">${f.r.filter(x=>X.has(x)&&G.has(x)).map(x=>`<a href="#${sl(x)}">${e(x)}</a>`).join('')}</div><h2 style="font-size:22px;margin-bottom:6px">On surt</h2>${ns.map(n=>`<a class="tor" href="#${e(n.id)}">${e(n.titol)}</a>`).join('<br>')}</div></div>`;parteix('#p-paraula .cp p,#p-paraula .tx p')};
const MES=['gener','febrer','març','abril','maig','juny','juliol','agost','setembre','octubre','novembre','desembre'],quan=d=>{const m=MES[d.slice(5,7)-1];return (/^[ao]/.test(m)?"d'":'de ')+m+' del '+d.slice(0,4)};
// Sinapsi: el vídeo no es carrega fins que l'alumne el toca. Abans no s'envia res a YouTube ni a 3Cat.
const LLOC={youtube:['YouTube',i=>`https://www.youtube-nocookie.com/embed/${i}?autoplay=1&rel=0&hl=ca`],'3cat':['3Cat',i=>`https://www.3cat.cat/3cat/video/${i}/embed/`]};
// Peu de foto: les llicències obliguen a citar l'autor
const foto=c=>{const f=c.foto,i=`<img src="${e(c.logo)}" alt="${f?`Foto de ${e(c.nom)}`:''}">`;return f?`<figure>${i}<figcaption title="Foto retallada"><a href="${url(f.web)}" target="_blank" rel="noopener" aria-label="Foto: ${e(f.autor)}">${e(f.autor)}</a><i> · </i><a href="${url(f.url)}" target="_blank" rel="noopener">${e(f.llicencia)}</a></figcaption></figure>`:i};
const recurs=(c,q)=>`<article class="re ${q}">${foto(c)}<header><h2><span>Connecta amb</span> ${e(c.nom)}</h2><p class="fit">${e(c.fitxa)}</p></header><div class="ci">${ps(c.intro)}</div><p class="on">${c.enllacos.map(([t,u])=>`<a class="bt" href="${url(u)}" target="_blank" rel="noopener"${/lli|rev/.test(q)?'':` aria-label="${q==='pod'?'Escolta':'Llegeix'} ${e(c.nom)} a ${e(t)}"`}>${e(t)}</a>`).join('')}</p></article>`;
$('llista-pod').innerHTML=M.podcasts.map(c=>recurs(c,'pod')).join('');$('llista-lli').innerHTML=M.llibres.map(c=>recurs(c,'lli')).join('');$('llista-art').innerHTML=M.articles.map(c=>recurs(c,'art')).join('');$('llista-rev').innerHTML=M.revistes.map(c=>recurs(c,'art rev')).join('');
$('creadors').innerHTML=M.creadors.map(c=>`<article class="cr"><div class="ci"><header class="ct"><img src="${e(c.logo)}" alt="" width="64" height="64"><h2><span>Connecta amb</span> ${e(c.nom)}</h2></header>${ps(c.intro)}</div><div class="cv"><div class="vi"><button type="button" data-v="${e(c.video.id)}" data-l="${e(c.video.lloc)}" data-w="${url(c.video.web)}" data-t="${e(c.video.titol)}" aria-label="Reprodueix el vídeo ${e(c.video.titol)}">${c.video.mini?`<img src="${e(c.video.mini)}" alt="" loading="lazy">`:pic(c)}<i></i></button></div><p class="ori"><b>${e(c.video.titol)}</b><br>Vídeo de ${e(c.nom.split(':')[0])}, ${e(c.video.que)}, ${quan(c.video.data)}. En tocar-lo es carrega ${LLOC[c.video.lloc][0]}.</p></div><p class="cb">${(c.enllacos||[[c.boto,c.canal]]).map(([t,u])=>`<a class="bt" href="${url(u)}" target="_blank" rel="noopener">${e(t)}</a>`).join('')}</p></article>`).join('');
$('creadors').addEventListener('click',v=>{const b=v.target.closest('.vi button');if(!b||!/^[\w-]+$/.test(b.dataset.v))return;const c=b.parentNode,L=LLOC[b.dataset.l];if(!L)return;
 // La vista prèvia de Claude no deixa incrustar altres webs
 if(DINS){c.innerHTML=`<p class="nov"><b>Aquí el vídeo no es pot reproduir.</b> És un límit de la vista prèvia. Al web publicat es veurà en aquest mateix espai. <a href="${url(b.dataset.w)}" target="_blank" rel="noopener">Obre'l a ${L[0]}</a></p>`;return}
 const f=document.createElement('iframe');f.src=L[1](b.dataset.v);f.scrolling='no';f.title=b.dataset.t;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';c.replaceChildren(f);f.focus()});
// «Totes les notícies» torna a la pàgina on surt la notícia o, si s'està filtrant, a l'última que s'ha mirat
const art=(n,i)=>{const a=N[i-1],b=N[i+1],tor=unot(tema||$('cerca').value.trim()?PN:Math.floor(E.findIndex(d=>d.id===n.ed)/SETM)+1);$('p-noticia').innerHTML=`<header class="band cp"><div class="in"><div><a class="tor" href="${tor}">Totes les notícies</a><div class="k">${e(n.tema)}, ${e(n.data)}</div><h1 tabindex="-1">${e(n.titol)}</h1><p>${e(n.entrada)}</p><p class="lec">Temps de lectura: uns ${n.mins} minuts</p></div><div class="fig">${pic(n)}</div></div></header><div class="band"><div class="in"><div class="g"><div><section class="ctx"><h2>Per situar-te</h2>${sec(n.context)}</section><aside class="pau"><b>Abans de continuar</b>${e(n.pausa)}</aside><section class="cos"><h2>La notícia</h2>${sec(n.noticia)}</section><section><h2>Per què importa</h2><p>${e(n.importa)}</p></section><section><h2>Per debatre</h2><ol class="q">${n.preguntes.map(t=>`<li>${e(t)}</li>`).join('')}</ol></section></div><div><section><h2>On s'ha provat?</h2><ul class="ev">${P.map((p,j)=>`<li${n.prova.includes(j)?' class="on"':''}>${p}</li>`).join('')}</ul><p>${e(n.compte)}</p></section><section><h2>Paraules clau</h2><dl>${n.glossari.map(g=>`<dt>${enl(g[0])}</dt><dd>${e(g[1])}</dd>`).join('')}</dl></section></div></div><section class="src"><h2>Fonts</h2>${n.fonts.map(f=>`<a href="${url(f[1])}" target="_blank" rel="noopener">${e(f[0])}</a>`).join('<br>')}</section><nav class="pn" aria-label="Més notícies">${a?`<a href="#${e(a.id)}">Anterior: ${e(a.titol)}</a>`:''}${b?`<a href="#${e(b.id)}">Següent: ${e(b.titol)}</a>`:''}</nav></div></div>`;parteix('#p-noticia .cp p:not(.lec),#p-noticia .pau,#p-noticia .g p,#p-noticia .g dd,#p-noticia .g .q li')};
// Joc
let JOC=null;const pla=w=>w.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
// SIMULA: només a la vista prèvia, per veure com serà el web d'aquí a unes setmanes
let SIMULA=0;const numero=k=>Math.round((Date.parse(k+'T00:00:00Z')-Date.UTC(2026,11,21))/6048e5);
const setmana=()=>{const t=new Date(Date.now()+SIMULA*6048e5),q=x=>String(x).padStart(2,'0'),d=new Date(t.getFullYear(),t.getMonth(),t.getDate()-(t.getDay()+6)%7);return [d.getFullYear()+'-'+q(d.getMonth()+1)+'-'+q(d.getDate()),Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,21))/6048e5)]};
// Jocs anteriors: SET és la setmana passada que s'està jugant (#joc-2026-12-28). Si no n'hi ha cap, és la d'ara.
let SET=null;const jugada=()=>SET?[SET,numero(SET)]:setmana(),// La primera setmana es presenta amb la data de la primera edició, que va sortir en diumenge
dataDe=k=>k==='2026-12-21'?'2026-12-27':k,dia=x=>{const k=dataDe(x),m=MES[k.slice(5,7)-1];return `${+k.slice(8)} ${/^[ao]/.test(m)?"d'":'de '}${m} de ${k.slice(0,4)}`},del=()=>SET?' del '+dia(SET):'';
// Les paraules de cada setmana són fixades a dades/joc.json. Si una setmana no hi és, se segueix l'ordre de la llista.
const mod=(a,b)=>((a%b)+b)%b,tria=(k,n,i)=>{const Q=JOC.paraules,s=JOC.setmanes[k];return s&&Q.find(q=>q[0]===s[i])||Q[mod(n*6+i,Q.length)]};
let desa={},J=null;try{desa=JSON.parse(localStorage.getItem('sem-set')||'{}')||{};for(const k of ['sem-joc','sem-nom','sem-clas'])localStorage.removeItem(k)}catch{}
const partida=(k,n,i)=>{const d=tria(k,n,i),w=pla(d[0]),s=desa[k+':'+i],b=s&&s.w===w&&Array.isArray(s.g);return {k,n,i,par:d[0],def:d[1],w,a:'',g:b?s.g.filter(x=>typeof x==='string'&&x.length===w.length).slice(0,6):[],p:!!(b&&s.p)}};
const llest=j=>j.g.includes(j.w)||j.g.length>=6;
const salva=()=>{desa[J.k+':'+J.i]={w:J.w,g:J.g,p:J.p};try{localStorage.setItem('sem-set',JSON.stringify(desa))}catch{}};
const sis=()=>Array.from({length:6},(_,i)=>i===J.i?J:partida(J.k,J.n,i));
$('set').innerHTML=Array.from({length:6},(_,i)=>`<button type="button" data-i="${i}">${i+1}</button>`).join('');
const nota=(g,w)=>{const o=Array(w.length).fill(0),l=[...w];[...g].forEach((c,i)=>{if(c===w[i]){o[i]=2;l[i]=''}});[...g].forEach((c,i)=>{if(!o[i]){const k=l.indexOf(c);if(k>=0){o[i]=1;l[k]=''}}});return o};
const obre=i=>{const [k,n]=jugada();J=partida(k,n,i);$('avis').textContent='';$('pis').textContent=J.def;$('pis').hidden=!J.p;pinta()};
const acabat=()=>llest(J);
const T=['no hi és','en un altre lloc','ben col·locada'];
const pinta=()=>{const L=J.w.length,f=acabat(),ok=J.g.includes(J.w),est={};
 const tot=sis();$('jsub').textContent=`Paraula ${J.i+1} de 6, ${L} lletres`;[...$('set').children].forEach((b,i)=>{const q=tot[i],o=q.g.includes(q.w),x=llest(q);b.className=o?'fet':x?'no':'';b.setAttribute('aria-pressed',i===J.i);b.setAttribute('aria-label',`Paraula ${i+1}${o?', encertada':x?', no encertada':''}`)});
 $('tau').style.setProperty('--n',L);$('tau').innerHTML=Array.from({length:6},(_,i)=>{const g=J.g[i],n=g&&nota(g,J.w),t=g||(i===J.g.length&&!f?J.a:'');if(n)[...g].forEach((c,k)=>est[c]=Math.max(est[c]??0,n[k]));
  return `<div class="fila">${Array.from({length:L},(_,k)=>`<span class="ca${n?' r'+n[k]:t[k]?' ple':''}"${n?` role="img" aria-label="${e(g[k])}, ${T[n[k]]}"`:''}>${e(t[k]||'')}</span>`).join('')}</div>`}).join('');
 $('tec').innerHTML=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map((x,i)=>`<div>${i===2?'<button type="button" class="am" data-k="Enter">Prova</button>':''}${[...x].map(c=>`<button type="button" data-k="${c}"${c in est?` class="r${est[c]}" aria-label="${c}, ${T[est[c]]}"`:''}>${c}</button>`).join('')}${i===2?'<button type="button" class="am" data-k="Backspace">Esborra</button>':''}</div>`).join('');
 $('tec').hidden=f;$('bpis').hidden=f||!$('pis').hidden;if(f)$('pis').hidden=true;$('fin').hidden=!f;
 if(f){$('fp').textContent=(ok?'Molt bé! És ':'Era ')+J.par;$('fd').textContent=J.def;const t=tot.every(llest);$('ff').hidden=!t;$('ff').textContent='Ja has jugat les sis paraules. '+(SET?'Tens més jocs a «Jocs anteriors».':'Dilluns n\'hi haurà de noves.');$('seg').hidden=t}};
const tecla=k=>{if(!J||acabat())return;$('avis').textContent='';
 if(k==='Enter'){if(J.a.length<J.w.length){$('avis').textContent='Falten lletres';return}J.g.push(J.a);J.a='';
  salva();pinta();if(acabat())$('avis').textContent=J.g.includes(J.w)?`Encertada en ${J.g.length} ${J.g.length>1?'intents':'intent'}`:'S\'han acabat els intents';return}
 if(k==='Backspace')J.a=J.a.slice(0,-1);else{const c=pla(k);if(/^[A-Z]$/.test(c)&&J.a.length<J.w.length)J.a+=c}pinta()};
for(const t of ['pointerdown','mousedown'])$('tec').addEventListener(t,v=>v.preventDefault());
$('tec').addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;const k=b.dataset.k,f=document.activeElement===b;tecla(k);if(f)$('tec').querySelector(`[data-k="${k}"]`)?.focus({preventScroll:true})});
addEventListener('keydown',v=>{if($('p-joc').hidden||v.ctrlKey||v.metaKey||v.altKey||/INPUT|TEXTAREA/.test(v.target.tagName))return;if(v.key==='Enter'&&v.target.closest('button,a')&&!(J?.a&&v.target.closest('#set')))return;if(v.key==='Enter'||v.key==='Backspace'||v.key.length===1){if(v.key!==' ')v.preventDefault();tecla(v.key)}});
$('bpis').addEventListener('click',()=>{J.p=true;salva();$('pis').hidden=false;$('bpis').hidden=true});
$('set').addEventListener('click',v=>{const b=v.target.closest('button');if(b)obre(+b.dataset.i)});
$('seg').addEventListener('click',()=>{const t=sis(),o=[1,2,3,4,5].map(x=>(J.i+x)%6).find(x=>!llest(t[x]));if(o!=null){obre(o);scrollTo(0,0);document.querySelector('#p-joc h1').focus({preventScroll:true})}});
$('cop').addEventListener('click',async()=>{const t=`Codi Hox, paraula ${J.i+1} de la setmana${del()}: ${J.g.includes(J.w)?J.g.length:'X'}/6\n`+J.g.map(g=>nota(g,J.w).map(x=>['⬜','🟨','🟩'][x]).join('')).join('\n');try{await navigator.clipboard.writeText(t);$('avis').textContent='Resultat copiat'}catch{$('avis').textContent='No s\'ha pogut copiar'}});
// Connexions i «Ordena el procés»: el de cada setmana és fixat a dades/jocs.json. Si una setmana no hi és, se segueix l'ordre de la llista.
let JX=null,fets={};try{fets=JSON.parse(localStorage.getItem('jocs-set')||'{}')||{}}catch{}
const LIM=4,jocDe=(t,id)=>{const [k,n]=jugada(),L=JX[t],s=JX.setmanes[k]?.[t==='connexions'?0:1],j=L.find(x=>x.id===(id||s))||L[mod(n,L.length)],c=k+':'+t+':'+j.id;return {j,k:c,g:Array.isArray(fets[c])?fets[c].filter(Array.isArray):[]}};
const desaX=q=>{fets[q.k]=q.g;try{localStorage.setItem('jocs-set',JSON.stringify(fets))}catch{}};
// Barreja sempre igual per al mateix joc: tothom comença amb el mateix tauler
const daus=s=>{let h=7;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const barreja=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const k=Math.floor(r()*(i+1));[a[i],a[k]]=[a[k],a[i]]}return a};
const mesInfo=j=>j.mes?`Per saber-ne més: <a href="${e(j.mes[1])}">${e(j.mes[0])}</a>`:'';
const copia=async(t,on)=>{try{await navigator.clipboard.writeText(t);$(on).textContent='Resultat copiat'}catch{$(on).textContent='No s\'ha pogut copiar'}};
let CX=null;
const grup=w=>CX.j.grups.findIndex(g=>g[1].includes(w)),quants=g=>Math.max(...CX.j.grups.map(x=>g.filter(w=>x[1].includes(w)).length));
const estatC=()=>{const ok=CX.g.filter(g=>quants(g)===4).map(g=>grup(g[0])),err=CX.g.length-ok.length;return {ok,err,fi:ok.length===4||err>=LIM}};
const obreC=id=>{const t=jocDe('connexions',id),w=t.j.grups.flatMap(g=>g[1]);CX={...t,g:t.g.filter(g=>g.length===4&&g.every(x=>w.includes(x))),tria:[],ordre:barreja(w,daus(t.j.id))};$('cavis').textContent='';pintaC()};
const marcaC=()=>{for(const b of $('cta').children)b.setAttribute('aria-pressed',CX.tria.includes(b.dataset.w));$('cpro').disabled=CX.tria.length!==4;$('cdes').disabled=!CX.tria.length};
const pintaC=()=>{const s=estatC(),G=CX.j.grups,v=s.fi?[...s.ok,...[0,1,2,3].filter(i=>!s.ok.includes(i))]:s.ok;
 $('csub').textContent=s.fi?'Partida acabada':`Troba quatre grups. Errors: ${s.err} de ${LIM}`;
 $('cgr').innerHTML=v.map(i=>`<li class="g${i}"><b>${e(G[i][0])}</b>${G[i][1].map(e).join(', ')}${s.fi?`<p>${e(G[i][2])}</p>`:''}</li>`).join('');
 $('cta').innerHTML=s.fi?'':CX.ordre.filter(w=>!s.ok.includes(grup(w))).map(w=>`<button type="button" data-w="${e(w)}" style="--l:${Math.max(...w.split(' ').map(x=>x.length))}"><span>${e(w)}</span></button>`).join('');
 $('cta').hidden=$('cbo').hidden=s.fi;$('cfi').hidden=!s.fi;marcaC();
 if(s.fi){const b=s.ok.length===4;$('cft').textContent=b?(s.err?'Molt bé, els has trobat tots!':'Perfecte, sense cap error!'):`N'has trobat ${s.ok.length} de 4`;$('cfp').textContent=(b?'':'A dalt tens tots els grups. ')+(SET?'Tens més jocs a «Jocs anteriors».':'Dilluns hi haurà unes connexions noves.');$('cme').innerHTML=mesInfo(CX.j);$('cme').hidden=!CX.j.mes}};
$('cta').addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;const w=b.dataset.w,k=CX.tria.indexOf(w);$('cavis').textContent='';if(k>=0)CX.tria.splice(k,1);else if(CX.tria.length<4)CX.tria.push(w);else $('cavis').textContent='Ja en tens quatre. Desmarca\'n una per canviar-la.';marcaC()});
$('cdes').addEventListener('click',()=>{CX.tria=[];$('cavis').textContent='';marcaC()});
$('cbar').addEventListener('click',()=>{CX.ordre=barreja(CX.ordre,Math.random);pintaC()});
$('cpro').addEventListener('click',()=>{const g=CX.tria;if(g.length!==4)return;if(CX.g.some(x=>x.every(w=>g.includes(w)))){$('cavis').textContent='Aquest grup ja l\'has provat';return}
 const n=quants(g);CX.g.push([...g]);desaX(CX);if(n===4)CX.tria=[];pintaC();const s=estatC();$('cavis').textContent=n===4?`Sí! ${CX.j.grups[grup(g[0])][0]}`:s.fi?'S\'han acabat els intents':n===3?'Gairebé! N\'hi ha tres que van juntes':'No, aquestes quatre no van juntes';if(s.fi){$('cavis').textContent='';$('cft').focus({preventScroll:true});$('cfi').scrollIntoView({block:'nearest'})}});
$('ccop').addEventListener('click',()=>copia(`Codi Hox, connexions de la setmana${del()}\n`+CX.g.map(g=>g.map(w=>['🟨','🟩','🟥','🟪'][grup(w)]).join('')).join('\n'),'cavis'));
let OX=null;
const estatO=()=>{const u=OX.g.at(-1)||[],ok=u.filter((x,i)=>x===i).length,be=ok===OX.j.passos.length;return {u,ok,be,fi:be||OX.g.length>=LIM}};
const obreO=id=>{const t=jocDe('ordena',id),n=t.j.passos.length,r=daus(t.j.id),z=t.j.passos.map((_,i)=>i);let a=z;while(a.some((x,i)=>x===i))a=barreja(z,r);
 OX={...t,g:t.g.filter(g=>g.length===n&&z.every(i=>g.includes(i))),sel:-1};OX.a=[...(OX.g.at(-1)||a)];$('oavis').textContent='';pintaO()};
const NANSA='<svg viewBox="0 0 16 24" aria-hidden="true"><g fill="currentColor"><circle cx="4" cy="4" r="2.3"/><circle cx="12" cy="4" r="2.3"/><circle cx="4" cy="12" r="2.3"/><circle cx="12" cy="12" r="2.3"/><circle cx="4" cy="20" r="2.3"/><circle cx="12" cy="20" r="2.3"/></g></svg>';
const pintaO=()=>{const s=estatO(),n=OX.j.passos.length;$('osub').textContent=OX.j.titol;
 $('oll').innerHTML=(s.fi?OX.j.passos.map((_,i)=>i):OX.a).map((x,i)=>{const b=s.u[i]===i;return `<li><button type="button" data-i="${i}"${b||s.fi?` class="${b?'be':'era'}" aria-disabled="true"`:` aria-pressed="${OX.sel===i}"`}><b>${i+1}</b><span>${e(OX.j.passos[x])}</span>${b?'<i role="img" aria-label="ben posat">✓</i>':s.fi?'':NANSA}</button></li>`}).join('');
 $('obo').hidden=s.fi;$('ofi').hidden=!s.fi;
 if(s.fi){$('oft').textContent=s.be?(OX.g.length>1?`Molt bé! Ho has ordenat en ${OX.g.length} intents`:'Perfecte, a la primera!'):'Aquest era l\'ordre';$('ofp').textContent=OX.j.explica;$('ome').innerHTML=mesInfo(OX.j);$('ome').hidden=!OX.j.mes}};
// Un pas es posa entre dos altres i la resta s'aparta. Els que ja són al seu lloc (en verd) no es mouen mai.
const lliures=()=>{const u=estatO().u;return OX.a.map((_,i)=>i).filter(i=>u[i]!==i)};
const moguda=(L,de,a)=>{const F=lliures(),v=F.map(i=>L[i]),r=[...L];v.splice(F.indexOf(a),0,...v.splice(F.indexOf(de),1));F.forEach((i,k)=>r[i]=v[k]);return r};
const botoO=i=>$('oll').querySelector(`[data-i="${i}"]`);
const mou=(de,a)=>{OX.a=moguda(OX.a,de,a);OX.sel=-1;pintaO();$('oavis').textContent=de===a?'':`Ara és el pas ${a+1}`};
// Sense arrossegar: es toca un pas i després el lloc on ha d'anar. Amb el teclat, també amb les fletxes.
let deixat=0;
$('oll').addEventListener('click',v=>{const b=v.target.closest('button');if(!b||b.hasAttribute('aria-disabled')||v.detail&&Date.now()-deixat<300)return;const i=+b.dataset.i,k=OX.sel;
 if(k<0||k===i){OX.sel=k===i?-1:i;$('oavis').textContent=k===i?'':'Ara toca el lloc on el vols posar';pintaO()}else mou(k,i);
 botoO(i).focus({preventScroll:true})});
$('oll').addEventListener('keydown',v=>{const b=v.target.closest('button'),d={ArrowUp:-1,ArrowDown:1}[v.key];if(!d||!b||b.hasAttribute('aria-disabled')||AR)return;v.preventDefault();const F=lliures(),i=+b.dataset.i,a=F[F.indexOf(i)+d];if(a>=0){mou(i,a);botoO(a).focus()}});
// Arrossegar: amb el ratolí, des de qualsevol punt. Amb el dit, pels puntets o mantenint premut el pas, perquè la pàgina es pugui continuar desplaçant.
let AR=null;
const llocs=o=>{const T=[];let y=0;for(const j of o){T[j]=y;y+=AR.h[j]+AR.buit}return T};
const segueix=()=>{const max=AR.t.at(-1)+AR.h.at(-1)-AR.h[AR.i],y=Math.max(-12,Math.min(max+12,AR.t[AR.i]+AR.y+scrollY-AR.y0));let m=1/0;
 for(const a of lliures()){const o=moguda(AR.t.map((_,j)=>j),AR.i,a),T=llocs(o),d=Math.abs(T[AR.i]-y);if(d<m){m=d;AR.a=a;AR.o=o;AR.T=T}}
 AR.d=y-AR.T[AR.i];AR.bs.forEach((b,j)=>{b.style.transform=`translateY(${(j===AR.i?y:AR.T[j])-AR.t[j]}px)`;b.firstElementChild.textContent=AR.o.indexOf(j)+1})};
const vora=()=>{if(!AR?.on)return;const r=$('oll').getBoundingClientRect(),cap=Math.max(0,document.querySelector('.bar').getBoundingClientRect().bottom),d=AR.y<cap+50&&AR.y<AR.ini&&r.top<cap+12?-7:AR.y>innerHeight-70&&AR.y>AR.ini&&r.bottom>innerHeight-20?7:0;if(d){scrollBy({top:d,behavior:'instant'});segueix()}requestAnimationFrame(vora)};
const agafa=()=>{const bs=[...$('oll').querySelectorAll('button')],r=bs.map(b=>b.getBoundingClientRect());OX.sel=-1;for(const b of bs)if(b.hasAttribute('aria-pressed'))b.setAttribute('aria-pressed',false);
 Object.assign(AR,{on:1,bs,h:r.map(x=>x.height),t:r.map(x=>x.top-r[0].top),buit:r[1].top-r[0].bottom,y0:AR.y+scrollY});try{AR.b.setPointerCapture(AR.id)}catch{}
 $('oll').classList.add('mou');AR.b.classList.add('agafat');$('oavis').textContent='';segueix();vora()};
const deixa=be=>{const q=AR;if(!q)return;clearTimeout(q.t0);AR=null;if(!q.on)return;deixat=Date.now();$('oll').classList.remove('mou');mou(q.i,be?q.a:q.i);
 if(be&&!matchMedia('(prefers-reduced-motion:reduce)').matches)botoO(q.a).animate?.([{transform:`translateY(${q.d}px)`},{transform:'none'}],{duration:140,easing:'ease-out'})};
$('oll').addEventListener('pointerdown',v=>{const b=v.target.closest('button');if(!b||b.hasAttribute('aria-disabled')||v.button||!v.isPrimary||AR)return;
 const dit=v.pointerType!=='mouse',nansa=v.clientX>b.getBoundingClientRect().right-52;AR={b,i:+b.dataset.i,id:v.pointerId,x:v.clientX,y:v.clientY,ini:v.clientY,espera:dit&&!nansa};if(AR.espera)AR.t0=setTimeout(agafa,220)});
document.addEventListener('pointermove',v=>{if(!AR||v.pointerId!==AR.id)return;if(!AR.on){const d=Math.hypot(v.clientX-AR.x,v.clientY-AR.ini);if(AR.espera){if(d>8)deixa();return}if(d<4)return;agafa()}AR.y=v.clientY;segueix()});
document.addEventListener('pointerup',v=>{if(v.pointerId===AR?.id)deixa(1)});
document.addEventListener('pointercancel',v=>{if(v.pointerId===AR?.id)deixa()});
document.addEventListener('keydown',v=>{if(v.key==='Escape')deixa()});addEventListener('hashchange',()=>deixa());
$('oll').addEventListener('touchmove',v=>{if(AR&&(AR.on||!AR.espera)&&v.cancelable)v.preventDefault()},{passive:false});
$('oll').addEventListener('contextmenu',v=>{if(AR)v.preventDefault()});
$('opro').addEventListener('click',()=>{const u=estatO().u;if(u.length&&u.every((x,i)=>x===OX.a[i])){$('oavis').textContent='Mou algun pas abans de tornar-ho a comprovar';return}
 OX.g.push([...OX.a]);OX.sel=-1;desaX(OX);pintaO();const s=estatO(),q=LIM-OX.g.length;if(s.fi){$('oavis').textContent='';$('oft').focus({preventScroll:true});$('ofi').scrollIntoView({block:'nearest'})}else $('oavis').textContent=`${s.ok?`${s.ok} de ${OX.j.passos.length} al seu lloc`:'Encara no n\'hi ha cap al seu lloc'}. ${q>1?`Et queden ${q} comprovacions`:'Et queda una comprovació'}`});
$('ocop').addEventListener('click',()=>copia(`Codi Hox, ordena el procés: ${OX.j.titol}\n`+OX.g.map(g=>g.map((x,i)=>x===i?'🟩':'⬜').join('')).join('\n'),'oavis'));
// «Reinicia el joc», al costat de «Copia el resultat»: buida la partida que es veu i la torna a començar. Tots els jocs l'han de portar.
const reinicia=(b,buida)=>$(b).addEventListener('click',()=>{buida();scrollTo(0,0);$(b).closest('[id^=p-]').querySelector('h1').focus({preventScroll:true})});
reinicia('jrei',()=>{J.g=[];J.p=false;salva();obre(J.i)});
reinicia('crei',()=>{CX.g=[];desaX(CX);obreC(CX.j.id)});
reinicia('orei',()=>{OX.g=[];desaX(OX);obreO(OX.j.id)});
// Jocs a l'aula, «ARN missatger»: a #arn hi ha l'explicació i la tria d'equips. El projector (#taula) i les tauletes dels guies (#guia) no es connecten. El número de la partida fa sortir el mateix tauler a totes. La primera xifra és el nivell (3, 3r d'ESO; 4, 4t d'ESO; 5, batxillerat) i la segona, el nombre d'equips: 2, 3 o 4.
const EQ=['lila','groc','verd','blau'],MUT=4,VIRUS=5,sg=x=>`<svg viewBox="0 0 20 20" aria-hidden="true">${x}</svg>`,SIG=[sg('<circle cx="10" cy="10" r="8" fill="currentColor"/>'),sg('<path d="M10 2l9 16H1z" fill="currentColor"/>'),sg('<path d="M2 2h16v16H2z" fill="currentColor"/>'),sg('<path d="M10 0l10 10-10 10L0 10z" fill="currentColor"/>'),'','<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="#f7a9bf" stroke="#f7a9bf" stroke-width="5" stroke-linecap="round"><path d="M30 8v44M8 30h44M14.5 14.5l31 31M45.5 14.5l-31 31"/><circle cx="30" cy="30" r="14" stroke="none"/></g><circle cx="25" cy="27" r="3.5" fill="#1a0b2e"/><circle cx="34" cy="34" r="4" fill="#1a0b2e"/></svg>'];
// Sempre 25 paraules. L'equip que comença en té una més que els altres. La resta, menys el virus, no són de ningú.
const CURS={3:'3r d\'ESO',4:'4t d\'ESO',5:'Batxillerat'},PARTS={2:8,3:6,4:5};
// Quantes paraules surten de cada bloc a cada nivell i, d'aquestes, quantes com a mínim són pròpies del nivell. La resta poden ser dels anteriors.
const DEBLOC={3:[6,7,5,4,3],4:[11,5,3,3,3],5:[7,6,5,3,4]},PROPIES={3:[0,0,0,0,0],4:[9,0,1,0,1],5:[5,4,4,1,2]},niv=x=>x[2]||3;
// Les paraules són a dades/aula.json, repartides pels cinc blocs. Les que porten un 4 al final són de 4t d'ESO i les que porten un 5, de batxillerat. Les sis de la setmana no hi surten, per no donar pistes de l'altre joc.
let AULA=null;
const taulerA=c=>{const r=daus('aula'+c),cv=+c[0],n=+c[1],[k,m]=setmana(),ara=new Set([0,1,2,3,4,5].map(i=>norm(tria(k,m,i)[0]))),p=Math.floor(r()*n),q=Array.from({length:n},(_,i)=>PARTS[n]+(i===p));
 const w=Object.values(AULA).flatMap((L,i)=>{const o=barreja(L.filter(x=>!ara.has(norm(x[0]))&&niv(x)<=cv),r),s=o.filter(x=>niv(x)===cv).slice(0,PROPIES[cv][i]);return [...s,...o.filter(x=>!s.includes(x)).slice(0,DEBLOC[cv][i]-s.length)]}),eq=q.flatMap((x,i)=>Array(x).fill(i));
 return {c,cv,n,primer:p,q,w:barreja(w,r),mapa:barreja([...eq,...Array(24-eq.length).fill(MUT),VIRUS],r)}};
const llegeixA=q=>{try{return JSON.parse(localStorage.getItem(q)||'null')}catch{return null}},desaA=(q,x)=>{try{localStorage.setItem(q,JSON.stringify({c:x.c,g:x.g,w:x.w.map(y=>y[0]).join()}))}catch{}};
// Una partida desada només es recupera si el tauler encara és el mateix
const CODI=/^[345][234]\d{3}$/,recupera=q=>{const s=llegeixA(q);if(!s||!CODI.test(s.c)||!Array.isArray(s.g))return null;const t=taulerA(s.c);return t.w.map(y=>y[0]).join()===s.w?{...t,g:s.g.filter(x=>Number.isInteger(x)&&x>=-1&&x<25)}:null};
const casella=(x,i,cl,ex='',m='')=>`<button type="button" data-i="${i}" class="${cl}"${ex} style="--l:${Math.max(6,...x[0].split(' ').map(y=>y.length))};--f:${x[0].includes(' ')?1.5:1}">${m}<span>${e(x[0])}</span></button>`;
const DEQUI=[...EQ.map(x=>`de l'equip ${x}`),'de ningú','el virus'];
let AX=null,AG=null,NA=0,CV=0,segur=0;
// g és la llista de jugades: el número de la casella destapada, o -1 si es passa el torn. A cada torn se'n poden encertar MAXT com a màxim: després passa sol. k són les encertades del torn i tn, el número de torn. Qui destapa el virus queda fora. Si només queda un equip, guanya.
const MAXT=2,estatA=()=>{let t=AX.primer,v=null,k=0,tn=0;const q=[...AX.q],fora=new Set,ob=new Set,passa=()=>{k=0;tn++;do t=(t+1)%AX.n;while(fora.has(t))};
 for(const x of AX.g){if(x<0){passa();continue}const c=AX.mapa[x];ob.add(x);if(c===VIRUS){fora.add(t);passa();if(AX.n-fora.size===1)v=t}else{if(c<MUT&&!--q[c]&&!fora.has(c))v=c;if(v==null&&(c!==t||++k===MAXT))passa()}if(v!=null)break}return {t,v,ob,q,fora,k,tn}};
const clauA=(v,n)=>`aula-${v}${n}`,desaV=(v,n)=>{try{localStorage.setItem('aula-v',`${v}${n}`)}catch{}},desaJ=()=>{desaA(clauA(AX.cv,AX.n),AX);desaV(AX.cv,AX.n)};
const novaA=(v,n)=>{let c;do c=`${v}${n}`+String(Math.floor(Math.random()*1000)).padStart(3,'0');while(c===AX?.c);AX={...taulerA(c),g:[],sel:-1};desaJ();$('aavis').textContent='';pausaT();pintaA()};
// Compte enrere de cada torn. Comença aturat, perquè els guies tinguin temps d'obrir el mapa. Es torna a omplir a cada torn i, si s'acaba, el torn passa sol. No corre si la pàgina no es veu ni mentre es llegeixen les instruccions.
// La finestra «Temps» de cada joc
const finestra=(q,obre)=>{const d=$(q);$(obre).addEventListener('click',()=>d.showModal());d.addEventListener('click',v=>{const b=v.target.closest('button');if(v.target===d||b?.matches('.tanca'))d.close()});addEventListener('hashchange',()=>d.close())};
// «TEMPS!» en gran quan s'acaba el compte enrere. Va dins de la sala perquè també es vegi a pantalla completa. Mentre hi és, o amb una finestra oberta, el temps no corre
const CRIT=document.createElement('div');CRIT.className='crit';CRIT.setAttribute('aria-hidden','true');CRIT.innerHTML='<svg viewBox="0 0 120 120"><path d="M28 104l-10 12M92 104l10 12" stroke="#ffe14d" stroke-width="9" stroke-linecap="round"/><path d="M12 40A24 24 0 0 1 44 14M108 40A24 24 0 0 0 76 14" fill="none" stroke="#f7a9bf" stroke-width="13" stroke-linecap="round"/><circle cx="60" cy="66" r="42" fill="#fff" stroke="#ffe14d" stroke-width="9"/><path d="M60 42v24l16 10" fill="none" stroke="#2a1446" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg><b>TEMPS!</b>';
let crT=0;const crida=q=>{clearTimeout(crT);CRIT.remove();$(q).append(CRIT);crT=setTimeout(()=>CRIT.remove(),2400)},aturat=()=>CRIT.isConnected||!!document.querySelector('dialog[open]');
finestra('atw','atb');finestra('xtw','xtb');
// TEMPS són els segons de cada torn. El tria cada grup, a #arn o durant la partida, de TMIN a TMAX i de PAS en PAS. Queda desat en aquell aparell.
const TMIN=15,TMAX=300,PAS=15,min=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;let TEMPS=30;try{const s=+localStorage.getItem('arn-durada');if(s>=TMIN&&s<=TMAX&&s%PAS===0)TEMPS=s}catch{}
// espera: amb el compte enrere en marxa, quan el torn passa, el temps s'atura fins que es prem «Comença l'equip...»
let TQ=TEMPS,TC='',corre=false,espera=false,ult=0,ambT=true;try{ambT=localStorage.getItem('aula-temps')!=='no'}catch{}
const pintaT=()=>{for(const q of document.querySelectorAll('.atp')){q.hidden=!ambT;q.querySelector('output').textContent=min(TEMPS);for(const b of q.querySelectorAll('button'))b.disabled=+b.dataset.t<0?TEMPS<=TMIN:TEMPS>=TMAX}for(const b of document.querySelectorAll('.ate button'))b.setAttribute('aria-pressed',(b.dataset.t==='si')===ambT);if(!AX)return;
 const fi=estatA().v!=null,s=Math.ceil(TQ);if(fi||!ambT)espera=false;$('atem').hidden=fi||!ambT;$('aten').hidden=fi||!ambT||espera;$('apas').hidden=fi||espera;$('acom').hidden=!espera;$('acom').textContent=fi?'':`Comença l'equip ${EQ[estatA().t]}`;$('atb').hidden=fi;$('atem').textContent=min(s);$('atem').className=corre&&s<=10?'poc':'';$('aten').textContent=corre?'Atura el temps':'Engega el temps'};
const pausaT=()=>{corre=espera=false;TC=''};
const passaA=t=>{AX.g.push(-1);AX.sel=-1;desaJ();$('aavis').textContent=t;pintaA()};
setInterval(()=>{const ara=Date.now(),d=Math.min(ara-ult,1000)/1000;ult=ara;if(!corre||!ambT||document.hidden||$('p-taula').hidden||aturat())return;TQ-=d;if(TQ<=0){crida('sala');passaA(`S'ha acabat el temps de l'equip ${EQ[estatA().t]}.`)}else pintaT()},200);
$('aten').addEventListener('click',()=>{corre=!corre;pintaT()});
$('acom').addEventListener('click',()=>{espera=false;corre=true;$('aavis').textContent='';pintaT();$('aten').focus({preventScroll:true})});
const posaT=x=>{if(x===ambT)return;ambT=x;corre=false;TQ=TEMPS;try{localStorage.setItem('aula-temps',ambT?'si':'no')}catch{}pintaT()};
for(const q of document.querySelectorAll('.ate'))q.addEventListener('click',v=>{const b=v.target.closest('button');if(b)posaT(b.dataset.t==='si')});
// Canviar el temps també canvia el del torn que s'està jugant, però mai no l'acaba de cop: com a mínim hi queden 10 segons, o els que ja hi havia si en quedaven menys
for(const q of document.querySelectorAll('.atp'))q.addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;const a=TEMPS;TEMPS=Math.min(TMAX,Math.max(TMIN,a+ +b.dataset.t));TQ=Math.min(TEMPS,Math.max(Math.min(TQ,10),TQ+TEMPS-a));ambT=true;try{localStorage.setItem('arn-durada',TEMPS);localStorage.setItem('aula-temps','si')}catch{}pintaT()});
pintaT();
// Instruccions, en una finestra a sobre del tauler. Es tanca amb el botó, amb Esc, tocant a fora o canviant de pàgina.
$('ainb').addEventListener('click',()=>{$('ains').showModal();$('ains').scrollTop=0});
$('ains').addEventListener('click',v=>{if(v.target===$('ains')||v.target.closest('.ab'))$('ains').close()});addEventListener('hashchange',()=>$('ains').close());
// Cada versió guarda la seva partida: es pot canviar d'una a l'altra sense perdre-la
const versioA=(v,n)=>{const s=recupera(clauA(v,n));if(!s)return novaA(v,n);AX={...s,sel:-1};desaJ();$('aavis').textContent='';pausaT();pintaA()};
const pintaA=()=>{const s=estatA(),fi=s.v!=null;segur=0;$('anou').textContent='Partida nova';$('anum').textContent='Partida '+AX.c;$('acur').textContent=CURS[AX.cv];
 $('amar').style.setProperty('--n',AX.n);$('amar').innerHTML=AX.q.map((_,c)=>`<p class="a${c}${s.fora.has(c)?' fora':!fi&&s.t===c?' juga':''}">${SIG[c]}<span>Equip ${EQ[c]}${s.fora.has(c)?', fora':''}</span><b aria-label="en queden ${s.q[c]}">${s.q[c]}</b></p>`).join('');
 $('ator').textContent=fi?`Guanya l'equip ${EQ[s.v]}!`:`Juga l'equip ${EQ[s.t]}`;$('ator').className='a'+(fi?s.v:s.t);
 $('ata').innerHTML=AX.w.map((x,i)=>{const c=AX.mapa[i],o=s.ob.has(i);return casella(x,i,o||fi?`a${c}${o&&fi?' oberta':''}`:'',o||fi?` aria-label="${e(x[0])}, ${DEQUI[c]}"`:` aria-pressed="${AX.sel===i}"`,o||fi?SIG[c]:'')}).join('');
 if(TC!==AX.c+'/'+s.tn){TC=AX.c+'/'+s.tn;TQ=TEMPS;if(corre){corre=false;espera=true}}if(fi)corre=false;pintaT();
 $('ades').hidden=!AX.g.length;$('afi').hidden=!fi;
 if(fi){$('aft').textContent=`Guanya l'equip ${EQ[s.v]}!`;$('afp').textContent=(s.q[s.v]?'És l\'únic que no ha destapat el virus. ':'S\'han descobert totes les seves paraules. ')+'Toqueu qualsevol paraula per veure\'n la definició.'}};
// Quan ja s'han triat els equips i el nivell, en qualsevol ordre, surt el botó per començar i el del guia. «Comença» continua la partida que s'hagi deixat a mitges. Si ja estava acabada, en fa una de nova.
const triaA=(q,f)=>$(q).addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;for(const x of $(q).children)x.setAttribute('aria-pressed',x===b);f(b.dataset);$('afal').textContent=NA&&CV?'Tot a punt!':`Per començar, trieu ${NA?'el nivell':'els equips'}.`;if(!NA||!CV)return;desaV(CV,NA);$('aque').hidden=false});
let comenca=false;document.querySelector('#aque [href="#taula"]').addEventListener('click',()=>{comenca=true});
triaA('aver',d=>{NA=+d.n});triaA('acu',d=>{CV=+d.v});
let tocada=0;
$('ata').addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;const i=+b.dataset.i,s=estatA(),[w,d]=AX.w[i];
 if(s.v!=null||s.ob.has(i)){$('aavis').textContent=`${w}: ${d}`;return}
 if(espera){$('aavis').textContent=`Primer premeu «Comença l'equip ${EQ[s.t]}».`;return}
 // Cal tocar-la dos cops, i no de seguida, perquè cap paraula es destapi sense voler
 if(AX.sel!==i){AX.sel=i;tocada=Date.now();pintaA();$('aavis').textContent=`Segur que és «${w}»? Toqueu-la un altre cop per descobrir-la.`}
 else{if(Date.now()-tocada<350)return;AX.g.push(i);AX.sel=-1;desaJ();pintaA();const c=AX.mapa[i],f=estatA();$('aavis').textContent=c===VIRUS?`«${w}» era el virus! L'equip ${EQ[s.t]} queda fora.`:`«${w}» és ${DEQUI[c]}${f.v!=null?'':c!==s.t?', i el torn passa':f.tn!==s.tn?'. Ja en són dues, i el torn passa':'. En podeu destapar una altra'}. ${d}`;if(f.v!=null){$('aft').focus({preventScroll:true});$('afi').scrollIntoView({block:'nearest'});return}}
 $('ata').querySelector(`[data-i="${i}"]`).focus({preventScroll:true})});
$('apas').addEventListener('click',()=>passaA(''));
$('ades').addEventListener('click',()=>{AX.g.pop();AX.sel=-1;desaJ();$('aavis').textContent='S\'ha desfet l\'última jugada';pintaA()});
$('anou').addEventListener('click',()=>{if(AX.g.length&&estatA().v==null&&!segur){segur=1;$('anou').textContent='Segur? Es perdrà aquesta';return}novaA(AX.cv,AX.n)});
$('acop').addEventListener('click',()=>copia(`Codi Hox, ARN missatger, ${CURS[AX.cv].replace('B','b')}, ${AX.n} equips, partida ${AX.c}\nGuanya l'equip ${EQ[estatA().v]}\n`+AX.g.filter(x=>x>=0).map(x=>['🟪','🟨','🟩','🟦','⬜','🦠'][AX.mapa[x]]).join(''),'aavis'));
reinicia('arei',()=>{pausaT();AX.g=[];AX.sel=-1;desaJ();$('aavis').textContent='';pintaA()});
if(document.fullscreenEnabled){$('apan').hidden=false;$('apan').addEventListener('click',()=>(document.fullscreenElement?document.exitFullscreen():$('sala').requestFullscreen()).catch(()=>{$('apan').hidden=true}));document.addEventListener('fullscreenchange',()=>{$('apan').textContent=document.fullscreenElement?'Surt de la pantalla completa':'Pantalla completa'})}
const pintaG=()=>{$('gmap').hidden=!AG;$('gfor').hidden=!!AG;if(!AG)return;$('gtit').textContent=`Partida ${AG.c}. ${CURS[AG.cv]}, ${['dos','tres','quatre'][AG.n-2]} equips. Comença l'equip ${EQ[AG.primer]}.`;
 $('glle').innerHTML=[...AG.q.map((_,c)=>[c,'Equip '+EQ[c]]),[MUT,'De ningú'],[VIRUS,'El virus']].map(([c,t])=>`<li class="a${c}">${SIG[c]}${t}</li>`).join('');
 $('gta').innerHTML=AG.w.map((x,i)=>{const c=AG.mapa[i],o=AG.g.includes(i);return casella(x,i,`a${c}${o?' vista':''}`,` aria-pressed="false" aria-label="${e(x[0])}, ${DEQUI[c]}${o?', ja descoberta':''}"`,SIG[c])}).join('');$('gta').hidden=$('glle').hidden=AG.amagat;$('gama').textContent=AG.amagat?'Mostra el mapa':'Amaga el mapa'};
$('gfor').addEventListener('submit',v=>{v.preventDefault();const c=$('gnum').value.trim();if(!CODI.test(c)){$('gavis').textContent='El número té cinc xifres i és a dalt del projector. Torna\'l a mirar.';return}$('gavis').textContent='';$('gnum').value='';AG={...taulerA(c),g:[]};desaA('guia-set',AG);pintaG()});
$('gta').addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;const i=+b.dataset.i,k=AG.g.indexOf(i);k<0?AG.g.push(i):AG.g.splice(k,1);desaA('guia-set',AG);pintaG();$('gta').querySelector(`[data-i="${i}"]`).focus({preventScroll:true})});
$('gama').addEventListener('click',()=>{AG.amagat=!AG.amagat;pintaG()});
$('gcan').addEventListener('click',()=>{AG=null;try{localStorage.removeItem('guia-set')}catch{}pintaG();$('gnum').focus()});
if(DINS){const q=document.createElement('p');q.className='prv';q.innerHTML='<b>Només a la vista prèvia.</b> Per fer de guia, obre aquest mateix enllaç en una altra pestanya o en una tauleta, amb el teu compte de Claude, i ves a «Jocs», «ARN missatger», «Guia». Quan sigui al web, els alumnes no necessitaran cap compte.';$('abox').before(q)}
// Exemples de l'explicació i de la pantalla del guia. Sempre el mateix tauler inventat, amb 9 paraules liles i 8 de grogues: el guia lila diu «Sang, 2» per «Cor» i «Vena». Totes les paraules són curtes, perquè es llegeixin al mòbil.
{const X='Grip1 Cor0 Lupa4 Gen0 Sabó1 Nas4 Son1 Pulmó5 Tendó0 Fong1 Vena0 Midó4 Fibra1 Crani0 Taula4 Dieta1 Retina0 Aigua4 Febre1 Melic0 Pell0 Font4 Brot1 Model4 Iris0'.split(' ').map(x=>[x.slice(0,-1),+x.at(-1)]),bo=w=>w==='Cor'||w==='Vena',
 cel=(w,c,cl,ex='')=>`<div class="${cl}" style="--l:6;--f:1">${cl?SIG[c]:''}<span>${w}</span>${ex}</div>`;
 const fig=(q,t,x)=>{$(q).setAttribute('role','img');$(q).setAttribute('aria-label',t);$(q).innerHTML=x};
 fig('exg','La pantalla del guia: el mapa diu de quin equip és cada paraula. «Cor» i «Vena» són de l\'equip lila, i «Pulmó» és el virus.',`<div class="lle">${[0,1,MUT,VIRUS].map(c=>`<span class="a${c}">${SIG[c]}${c<MUT?'Equip '+EQ[c]:c===MUT?'De ningú':'El virus'}</span>`).join('')}</div><div class="amt mini">${X.map(([w,c])=>cel(w,c,`a${c}${bo(w)?' tria':''}`)).join('')}</div>`);
 fig('ext','La taula de paraules del projector: només es veu el color de «Cor» i «Vena», que l\'equip lila acaba de descobrir. Ara juga l\'equip groc.',`<div class="cap"><span class="a1">Juga l'equip groc</span><span class="hora">0:30</span></div><div class="marc" style="--n:2">${[7,8].map((n,c)=>`<p class="a${c}${c?' juga':''}">${SIG[c]}<span>Equip ${EQ[c]}</span><b>${n}</b></p>`).join('')}</div><div class="amt mini">${X.map(([w,c])=>cel(w,c,bo(w)?'a0':'')).join('')}</div>`);
 $('exq').innerHTML=X.filter(([w])=>/^(Cor|Vena|Grip|Aigua|Pulmó)$/.test(w)).sort((a,b)=>a[1]-b[1]).map(([w,c])=>cel(w,c,`a${c}`,`<small>${c<MUT?EQ[c]:c===MUT?'de ningú':'virus'}</small>`)).join('')}
const obreAula=v=>{if(v==='taula'){const d=/^([345])([234])$/.exec(llegeixA('aula-v'))||[0,3,2],[a,n]=NA&&CV?[CV,NA]:[+d[1],+d[2]];if(!AX||AX.cv!==a||AX.n!==n)versioA(a,n);if(comenca&&estatA().v!=null)novaA(a,n);comenca=false}else{AG??=recupera('guia-set');pintaG()}};
// Jocs a l'aula, «Ull clínic»: a #ull hi ha l'explicació i la tria, i a #xifres, la partida, al projector. Les preguntes són a dades/xifres.json. Les que porten n:4 són de 4t d'ESO i les que porten n:5, de batxillerat.
// Una partida són PREG preguntes: les tria cada grup, a #ull o durant la partida, de PMIN a PMAX, i queden desades en aquell aparell. Les d'una partida ja començada són UX.q. De les de 4t i batxillerat, almenys la meitat són pròpies del nivell. No se'n repeteix cap fins que han sortit totes les que hi podien sortir.
let PREG=8;const PMIN=3,PMAX=20,GRAN=1e4,MULT=[[1,'unitats'],[1e3,'mil'],[1e6,'milions'],[1e9,'mil milions'],[1e12,'bilions']];
try{const s=+localStorage.getItem('ull-preguntes');if(Number.isInteger(s)&&s>=PMIN&&s<=PMAX)PREG=s}catch{}
let XIF=null,UX=null,XN=0,XV=0,seguX=0;
const punts=t=>t.replace(/\B(?=(\d{3})+$)/g,'.'),dec=(n,d)=>{const [a,b]=String(+n.toFixed(d)).split('.');return punts(a)+(b?','+b:'')};
// Els anys s'escriuen sense punt i les xifres molt grans, amb paraules
const xifra=(n,p)=>p?.u==='any'?String(n):n>=1e15?dec(n/1e12,0)+' bilions':n>=1e12?dec(n/1e12,2)+(n===1e12?' bilió':' bilions'):n>=1e9?(n===1e9?'':dec(n/1e9,2)+' ')+'mil milions':n>=1e6?dec(n/1e6,2)+(n===1e6?' milió':' milions'):dec(n,3);
// El punt separa els milers i la coma, els decimals. Un punt que no separa milers es llegeix com una coma.
const llegeixN=t=>{t=t.replace(/\s/g,'');return /^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)?+t.replace(/\./g,'').replace(',','.'):/^\d+([.,]\d+)?$/.test(t)?+t.replace(',','.'):null};
const petita=p=>p.u==='any'||p.u==='%'||p.u==='de cada 100';
// Distància d'una resposta. Amb les xifres de GRAN o més, compta quantes vegades se n'allunya. Amb la resta, la diferència. Si la font dona un interval, tot el que hi cau és encert.
const lluny=(p,g)=>{const [a,b]=p.r||[p.x,p.x];if(g>=a&&g<=b)return {d:0,clava:true,t:p.r?'Dins de l\'interval!':'Exacte!'};const c=g<a?a:b,mes=g>b;
 if(p.x>=GRAN){const d=g>0?Math.max(g/c,c/g):1e99;return {d,clava:d<=1.1+1e-9,t:d>1e6?(mes?'Moltíssim més':'Moltíssim menys'):d<1.1+1e-9?`Gairebé! Un ${dec(Math.max(.1,(d-1)*100),1)} % ${mes?'més':'menys'}`:`${dec(d,d<10?1:0)} vegades ${mes?'més':'menys'}`}}
 const d=Math.abs(g-c);return {d,clava:d<=(p.u==='any'?2:c*.1)+1e-9,t:`${dec(d,2)} de ${mes?'més':'menys'}`}};
// Punts d'una pregunta: 3 a qui s'hi acosta més, 1 al segon si hi ha tres equips o més, i 2 de propina a qui la clava. Si empaten, tots cobren igual.
const puntua=(p,g)=>{const L=g.map(x=>x==null?null:lluny(p,x));return L.map(l=>{if(!l)return {p:0,t:'Sense resposta'};const abans=L.filter(x=>x&&x.d<l.d-1e-12).length;return {...l,top:!abans,p:(!abans?3:abans===1&&g.length>2?1:0)+(l.clava?2:0)}})};
const preg=i=>UX.P.get(UX.q[i]),vistaX=()=>UX.g.length>UX.k,totalX=()=>{const t=Array(UX.n).fill(0);UX.g.forEach((g,i)=>puntua(preg(i),g).forEach((x,j)=>t[j]+=x.p));return t};
const clauX=(v,n)=>`ull-${v}${n}`,desaU=()=>{try{localStorage.setItem(clauX(UX.cv,UX.n),JSON.stringify({q:UX.q,g:UX.g,k:UX.k}));localStorage.setItem('ull-v',`${UX.cv}${UX.n}`)}catch{}};
const jaVistes=()=>{const s=llegeixA('ull-vistes');return Array.isArray(s)?s:[]},apuntaX=id=>{try{localStorage.setItem('ull-vistes',JSON.stringify([...jaVistes().filter(x=>x!==id),id]))}catch{}};
// Primer les que no han sortit mai i després les que fa més temps que van sortir
const triaX=(cv,fora=[])=>{const V=jaVistes(),P=barreja([...UX.P.values()].filter(p=>niv({2:p.n})<=cv&&!fora.includes(p.id)),Math.random);return P.sort((a,b)=>V.indexOf(a.id)-V.indexOf(b.id))};
// Afegeix preguntes a les que ja hi ha fins a arribar a PREG
const ompleX=()=>{const v=UX.cv,q=UX.q,T=triaX(v,q),seva=p=>p.n===v,s=v>3?T.filter(seva).slice(0,Math.max(0,Math.min(PREG-q.length,Math.ceil(PREG/2)-q.filter(i=>seva(UX.P.get(i))).length))):[];return [...q,...barreja([...s,...T.filter(p=>!s.includes(p)).slice(0,PREG-q.length-s.length)],Math.random).map(p=>p.id)]};
// Posa la partida a mitges al nombre de preguntes triat. No treu mai les que ja s'han jugat ni la que es juga, i una partida acabada no es toca
const fiX=()=>UX.g.length===UX.q.length,ajustaX=()=>{if(fiX()||UX.q.length===PREG)return;UX.q=UX.q.length>PREG?UX.q.slice(0,Math.max(PREG,UX.k+1,UX.g.length)):ompleX();desaU()};
const novaX=(v,n)=>{const P=new Map(Object.values(XIF).flat().map(p=>[p.id,p]));UX={P,cv:v,n,q:[],g:[],k:0,e:[]};UX.q=ompleX();comX()};
const comX=()=>{UX.e=Array.from({length:UX.n},()=>['',1]);desaU();$('xavis').textContent='';aturaX();pintaX()};
const recuperaX=(v,n)=>{const s=llegeixA(clauX(v,n)),P=new Map(Object.values(XIF).flat().map(p=>[p.id,p]));if(!s||!Array.isArray(s.q)||s.q.length<PMIN||s.q.length>PMAX||new Set(s.q).size!==s.q.length||!s.q.every(x=>P.has(x))||!Array.isArray(s.g)||!s.g.every(g=>Array.isArray(g)&&g.length===n&&g.every(x=>x===null||typeof x==='number'))||!(s.k>=0&&s.k<s.q.length)||s.g.length<s.k||s.g.length>s.k+1)return novaX(v,n);UX={P,cv:v,n,q:s.q,g:s.g,k:s.k};comX()};
// Compte enrere: comença aturat i, un cop engegat, torna a córrer sol a cada pregunta nova
// MINUT són els segons de cada pregunta. Els tria cada grup, a #ull o durant la partida, de 15 en 15, i queden desats en aquell aparell
let MINUT=30;try{const s=+localStorage.getItem('ull-durada');if(s>=15&&s<=300&&s%15===0)MINUT=s}catch{}
const rell=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
let XT=MINUT,corX=false,ultX=0,temX=true;try{temX=localStorage.getItem('ull-temps')!=='no'}catch{}
const aturaX=()=>{corX=false;XT=MINUT};
const pintaR=()=>{for(const q of document.querySelectorAll('.xtp')){q.hidden=!temX;q.querySelector('output').textContent=rell(MINUT);for(const b of q.querySelectorAll('button'))b.disabled=+b.dataset.t<0?MINUT<=15:MINUT>=300}for(const b of document.querySelectorAll('.xte button'))b.setAttribute('aria-pressed',(b.dataset.t==='si')===temX);if(!UX)return;const v=vistaX(),s=Math.ceil(XT);$('xtem').hidden=v||!temX;$('xten').hidden=v||!temX||XT<=0;$('xtb').hidden=v;$('xtem').textContent=rell(s);$('xtem').className='rell'+(s<=10&&(corX||!s)?' poc':'');$('xten').textContent=corX?'Atura el temps':'Engega el temps'};
setInterval(()=>{const ara=Date.now(),d=Math.min(ara-ultX,1000)/1000;ultX=ara;if(!corX||document.hidden||$('p-xifres').hidden||aturat())return;XT=Math.max(0,XT-d);if(!XT){corX=false;crida('xsala');$('xavis').textContent='S\'ha acabat el temps! Ensenyeu les xifres tots alhora.'}pintaR()},200);
// Canviar el temps també canvia el de la pregunta que es juga, però no l'acaba de cop
for(const q of document.querySelectorAll('.xtp'))q.addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;const a=MINUT;MINUT=Math.min(300,Math.max(15,a+ +b.dataset.t));XT=Math.min(MINUT,Math.max(Math.min(XT,10),XT+MINUT-a));temX=true;try{localStorage.setItem('ull-durada',MINUT);localStorage.setItem('ull-temps','si')}catch{}pintaR()});
pintaR();
// La finestra d'instruccions copia les regles de #ull: només s'han d'escriure en un lloc
$('xinb').addEventListener('click',()=>{$('xint').replaceChildren(document.querySelector('#p-ull .rega').cloneNode(true));$('xins').showModal();$('xins').scrollTop=0});
$('xins').addEventListener('click',v=>{if(v.target===$('xins')||v.target.closest('.ab'))$('xins').close()});addEventListener('hashchange',()=>$('xins').close());
$('xten').addEventListener('click',()=>{corX=!corX;pintaR()});
const posaX=x=>{if(x===temX)return;temX=x;aturaX();try{localStorage.setItem('ull-temps',temX?'si':'no')}catch{}pintaR()};for(const q of document.querySelectorAll('.xte'))q.addEventListener('click',v=>{const b=v.target.closest('button');if(b)posaX(b.dataset.t==='si')});
// Nombre de preguntes. Durant la partida no pot baixar de la que s'està jugant
const pintaN=()=>{const jo=!$('p-xifres').hidden||location.hash==='#xifres',m=jo&&UX&&!fiX()?Math.max(PMIN,UX.k+1):PMIN;for(const q of document.querySelectorAll('.xnp')){q.querySelector('output').textContent=PREG;for(const b of q.querySelectorAll('button'))b.disabled=+b.dataset.p<0?PREG<=m:PREG>=PMAX}};
for(const q of document.querySelectorAll('.xnp'))q.addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;PREG=Math.min(PMAX,Math.max(PMIN,PREG+ +b.dataset.p));try{localStorage.setItem('ull-preguntes',PREG)}catch{}if(UX&&!$('p-xifres').hidden){ajustaX();pintaX()}pintaN()});
$('xtb').addEventListener('click',pintaN);addEventListener('hashchange',pintaN);pintaN();
// «Comença la partida» continua la que hi havia a mitges. Si ja s'havia acabat, en fa una de nova
let comencX=false;$('xque').addEventListener('click',v=>{if(v.target.closest('a'))comencX=true});
const valorX=j=>{const [t,m]=UX.e[j],n=llegeixN(t);return n==null?null:n*(petita(preg(UX.k))?1:m)};
const llegida=j=>{const n=valorX(j),p=preg(UX.k);return !UX.e[j][0].trim()?'':n==null?'Escriu només el número':p.u==='any'||n<1000?'':'= '+(n<1e15&&Number.isInteger(n)?punts(String(n)):xifra(n))};
const pintaX=()=>{const p=preg(UX.k),v=vistaX(),T=totalX(),fi=fiX(),R=v?puntua(p,UX.g[UX.k]):[];seguX=0;$('xnou').textContent='Partida nova';
 $('xnum').textContent=`Pregunta ${UX.k+1} de ${UX.q.length}`;$('xcur').textContent=CURS[UX.cv];$('xq').textContent=p.q;
 $('xmod').textContent=p.x>=GRAN?'Xifra molt gran: compta quantes vegades us n\'allunyeu.':p.u==='any'?'Digueu un any.':p.u==='%'?'Digueu un percentatge.':p.u==='de cada 100'?'Digueu un número del 0 al 100.':'Guanya qui se n\'allunya menys.';
 $('xeq').style.setProperty('--n',UX.n);
 $('xeq').innerHTML=Array.from({length:UX.n},(_,j)=>{const r=R[j],g=v&&UX.g[UX.k][j];return `<fieldset class="a${j}${r?.top?' xtop':''}"><legend>${SIG[j]}<span>Equip ${EQ[j]}</span><b aria-label="${T[j]} punts">${T[j]}</b></legend>${v?`<div class="cmp"><p class="xdt">${g==null?'—':e(xifra(g,p))}</p></div><p>${e(r.t)}</p><p class="pun">${r.p?`+${r.p} ${r.p>1?'punts':'punt'}${r.clava?', clavada!':''}`:'0 punts'}</p>`:`<div class="cmp"><input data-j="${j}" inputmode="decimal" maxlength="20" aria-label="Xifra de l'equip ${EQ[j]}" value="${e(UX.e[j][0])}">${petita(p)?'':`<select data-j="${j}" aria-label="Milions o bilions, equip ${EQ[j]}">${MULT.map(([m,t])=>`<option value="${m}"${UX.e[j][1]===m?' selected':''}>${t}</option>`).join('')}</select>`}</div><p data-l="${j}">${llegida(j)}</p>`}</fieldset>`}).join('');
 $('xres').hidden=!v;
 if(v){const u=p.u==='any'?'':p.u==='%'?' %':' '+(p.x>=1e6&&!/^[aeiouhàèéíòóú]/i.test(p.u)?'de ':p.x>=1e6?'d\'':'')+p.u;$('xval').textContent=(p.r?`Entre ${xifra(p.r[0],p)} i ${xifra(p.r[1],p)}`:(p.est?'≈ ':'')+xifra(p.x,p))+u;
  $('xdiu').textContent=p.diu+(p.est?' És una estimació: el valor exacte no se sap o canvia.':'');$('xfon').innerHTML=`Font: <a href="${url(p.f[1])}" target="_blank" rel="noopener">${e(p.f[0])}</a>`;
  // La recta: on ha caigut cada equip. Amb les xifres molt grans, cada tros multiplica
  const G=UX.g[UX.k],log=p.x>=GRAN,f=x=>log?Math.log10(Math.max(x,1)):x,c=p.r||[p.x,p.x],z=[...G.filter(x=>x!=null),...c].map(f),lo=Math.min(...z),am=Math.max(...z)-lo,pos=x=>am?(f(x)-lo)/am*100:50;
  $('xlin').innerHTML=`<i class="ver" style="left:${pos(c[0])}%;width:max(8px,${pos(c[1])-pos(c[0])}%)"></i>`+G.map((x,j)=>x==null?'':`<i class="a${j}" style="left:${pos(x)}%">${SIG[j]}</i>`).join('')}
 $('xpro').hidden=v;$('xseg').hidden=!v||fi;$('xcor').hidden=!v;$('xalt').hidden=v;$('xfi').hidden=!fi;pintaR();
 if(fi){const m=Math.max(...T),W=EQ.filter((_,j)=>T[j]===m);$('xft').textContent=W.length>1?`Empat entre ${W.slice(0,-1).join(', ')} i ${W.at(-1)}!`:`Guanya l'equip ${W[0]}!`;$('xfl').innerHTML=T.map((t,j)=>[t,j]).sort((a,b)=>b[0]-a[0]).map(([t,j])=>`<li class="a${j}">${SIG[j]}Equip ${EQ[j]}: ${t} ${t===1?'punt':'punts'}</li>`).join('')}};
$('xeq').addEventListener('input',v=>{const j=v.target.dataset.j;if(j==null)return;UX.e[j][v.target.matches('select')?1:0]=v.target.matches('select')?+v.target.value:v.target.value;$('xeq').querySelector(`[data-l="${j}"]`).textContent=llegida(j)});
// En copiar les xifres, la tecla de retorn passa a l'equip següent que encara no en té
$('xeq').addEventListener('keydown',v=>{if(v.key!=='Enter'||!v.target.matches('input')||!v.target.value.trim())return;const x=[...$('xeq').querySelectorAll('input')].slice(+v.target.dataset.j+1).find(y=>!y.value.trim());if(x){v.preventDefault();x.focus()}});
$('xfor').addEventListener('submit',v=>{v.preventDefault();if(vistaX())return;const g=UX.e.map((_,j)=>valorX(j)),mal=UX.e.findIndex(([t],j)=>t.trim()&&g[j]==null);
 if(mal>=0||g.every(x=>x==null)){$('xavis').textContent=mal>=0?`No s'entén la xifra de l'equip ${EQ[mal]}. Escriviu-hi només el número.`:'Escriviu com a mínim la xifra d\'un equip.';$('xeq').querySelector(`input[data-j="${Math.max(mal,0)}"]`).focus();return}
 UX.g.push(g);apuntaX(UX.q[UX.k]);desaU();const c=corX;aturaX();UX.seguit=c||UX.seguit;const buits=g.map((x,j)=>x==null?EQ[j]:0).filter(Boolean);$('xavis').textContent=buits.length?`Sense resposta: ${buits.join(', ')}.`:'';pintaX();
 const f=fiX()?$('xft'):$('xval');f.focus({preventScroll:true});$('xpre').scrollIntoView({block:'start'})});
$('xseg').addEventListener('click',()=>{const c=UX.seguit;UX.k++;comX();if(c&&temX){corX=true;pintaR()}$('xq').focus({preventScroll:true});$('xpre').scrollIntoView({block:'nearest'})});
$('xcor').addEventListener('click',()=>{UX.g.pop();desaU();$('xavis').textContent='Corregiu la xifra i torneu a comprovar.';aturaX();pintaX()});
$('xalt').addEventListener('click',()=>{const p=preg(UX.k);apuntaX(p.id);const T=triaX(UX.cv,UX.q),x=T.find(y=>niv({2:y.n})===niv({2:p.n}))||T[0];if(!x)return;UX.q[UX.k]=x.id;const c=corX;comX();if(c)corX=true;pintaR();$('xq').focus({preventScroll:true})});
$('xnou').addEventListener('click',()=>{if(UX.g.length&&!seguX){seguX=1;$('xnou').textContent='Segur? Es perdrà aquesta';return}novaX(UX.cv,UX.n)});
$('xcop').addEventListener('click',()=>{const T=totalX();copia(`Codi Hox, Ull clínic, ${CURS[UX.cv].replace('B','b')}\n`+T.map((t,j)=>`${['🟪','🟨','🟩','🟦'][j]} Equip ${EQ[j]}: ${t} ${t===1?'punt':'punts'}`).join('\n'),'xavis')});
// Com que les respostes ja s'han vist, es torna a començar amb preguntes noves
reinicia('xrei',()=>novaX(UX.cv,UX.n));
if(document.fullscreenEnabled){$('xpan').hidden=false;$('xpan').addEventListener('click',()=>(document.fullscreenElement?document.exitFullscreen():$('xsala').requestFullscreen()).catch(()=>{$('xpan').hidden=true}));document.addEventListener('fullscreenchange',()=>{$('xpan').textContent=document.fullscreenElement?'Surt de la pantalla completa':'Pantalla completa'})}
for(const [q,f] of [['xver',d=>{XN=+d.n}],['xcu',d=>{XV=+d.v}]])$(q).addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;for(const x of $(q).children)x.setAttribute('aria-pressed',x===b);f(b.dataset);if(XN&&XV){$('xque').hidden=false;$('xque').scrollIntoView({block:'nearest'})}});
// Només a la vista prèvia: la llista de totes les preguntes amb la resposta i la font, per repassar-les
if(DINS)carrega('xifres.json').then(D=>{const q=document.createElement('details');q.className='prv';q.innerHTML=`<summary><b>Només a la vista prèvia:</b> totes les preguntes, amb la resposta i la font</summary>${Object.entries(D).map(([b,l])=>`<h3 style="margin:16px 0 6px">${e(b)}</h3><ul>${l.map(p=>`<li><b>${e(p.q)}</b> ${e(p.r?xifra(p.r[0],p)+' a '+xifra(p.r[1],p):xifra(p.x,p))}${p.u==='any'?'':' '+e(p.u)}. ${e(CURS[niv({2:p.n})])}. ${e(p.diu)} <a href="${url(p.f[1])}" target="_blank" rel="noopener">${e(p.f[0])}</a></li>`).join('')}</ul>`).join('')}`;$('xver').closest('.in').append(q)}).catch(()=>{});
const obreX=()=>{const d=/^([345])([234])$/.exec(llegeixA('ull-v'))||[0,3,2],[a,n]=XN&&XV?[XV,XN]:[+d[1],+d[2]];if(!UX||UX.cv!==a||UX.n!==n)recuperaX(a,n);if(comencX&&fiX())novaX(a,n);comencX=false;if(UX.q.length!==PREG){ajustaX();pintaX()}pintaN()};
// «Pissarra» (#pissarra): la tauleta de cada equip. Ensenya la xifra ben gran, amb el color de l'equip, i algú la copia al projector. No es connecta amb res i només recorda l'equip
let PE=null,PM=1;try{const s=localStorage.getItem('ull-equip');if(/^[0-3]$/.test(s))PE=+s}catch{}
$('peq').innerHTML=EQ.map((q,j)=>`<button type="button" class="a${j}" data-j="${j}">${SIG[j]}Equip ${q}</button>`).join('');
$('pmu').innerHTML=MULT.map(([m,t])=>`<button type="button" data-m="${m}">${t}</button>`).join('');
// Fins a 9.999, sense punt, perquè pot ser un any. «1 mil» s'escriu 1.000
const valorP=()=>{const n=llegeixN($('pnum').value);return n==null?null:n*PM},granP=()=>{const n=llegeixN($('pnum').value),t=MULT.find(x=>x[0]===PM)[1],f=x=>x<1e4?String(+x.toFixed(6)).replace('.',','):dec(x,3);return PM===1?[f(n),n>=1e6&&n<1e15?'= '+xifra(n):'']:n===1?(PM===1e3?['1.000','']:PM===1e9?['1.000','milions']:['1',t.replace('ions','ió')]):[f(n),t]};
const pintaP=()=>{const n=valorP(),t=$('pnum').value.trim();$('ptri').hidden=PE!=null;$('pfor').hidden=PE==null;for(const b of $('pmu').children)b.setAttribute('aria-pressed',+b.dataset.m===PM);$('plle').textContent=!t?'':n==null?'Escriviu només el número.':n>=1e4&&n<1e15&&Number.isInteger(n)?'= '+punts(String(n)):'';if(PE!=null){$('pcap').className='pcap a'+PE;$('pcap').innerHTML=SIG[PE]+'Equip '+EQ[PE]+'<button type="button" class="ab">Canvia d\'equip</button>'}};
const equipP=j=>{PE=j;try{j==null?localStorage.removeItem('ull-equip'):localStorage.setItem('ull-equip',j)}catch{}pintaP();j==null?$('peq').querySelector('button').focus():$('pnum').focus()};
$('peq').addEventListener('click',v=>{const b=v.target.closest('button');if(b)equipP(+b.dataset.j)});$('pcap').addEventListener('click',v=>{if(v.target.closest('button'))equipP(null)});
$('pnum').addEventListener('input',pintaP);$('pmu').addEventListener('click',v=>{const b=v.target.closest('button');if(b){PM=+b.dataset.m;pintaP()}});
$('pfor').addEventListener('submit',v=>{v.preventDefault();if(valorP()==null){$('plle').textContent='Escriviu només el número.';$('pnum').focus();return}const [x,t]=granP();$('pnum').blur();$('pmos').className='a'+PE;$('pqui').innerHTML=SIG[PE]+'Equip '+EQ[PE];$('pval').style.setProperty('--l',Math.max(x.length,2));$('pval').innerHTML=e(x)+(t?`<span>${e(t)}</span>`:'');$('pmos').showModal()});
$('pcor').addEventListener('click',()=>$('pmos').close());$('pnet').addEventListener('click',()=>{$('pnum').value='';PM=1;pintaP();$('pmos').close();$('pnum').focus()});addEventListener('hashchange',()=>$('pmos').close());pintaP();
// Pàgina «Jocs anteriors»: les setmanes ja passades, de la més nova a la més antiga, 12 per pàgina. Surten soles del calendari.
const passades=()=>{const a=setmana()[0];return [...new Set([...Object.keys(JOC.setmanes),...Object.keys(JX.setmanes)])].filter(k=>k<a).sort().reverse()};
const icoJoc=q=>document.querySelector(`.qj .q-${q} svg`).outerHTML;
const anteriors=p=>{const o=passades(),t=Math.max(1,Math.ceil(o.length/PER)),k=Math.min(Math.max(p,1),t);
 $('apa').textContent='Torna a jugar els jocs de les setmanes passades.'+(t>1?` Pàgina ${k} de ${t}.`:'');
 $('ato').innerHTML=o.length?`<ul class="set3">${o.slice((k-1)*PER,k*PER).map(s=>{const x=JX.setmanes[s],r=x&&JX.ordena.find(j=>j.id===x[1]);return `<li><h2>Jocs del ${dia(s)}</h2>${JOC.setmanes[s]?`<a href="#joc-${s}">${icoJoc('joc')}Paraules de la setmana</a>`:''}${x?`<a href="#connexions-${s}">${icoJoc('connexions')}Connexions</a>`:''}${r?`<a href="#ordena-${s}">${icoJoc('ordena')}Ordena: ${e(r.titol)}</a>`:''}</li>`}).join('')}</ul>${pagina(k,t,i=>'#jocs-anteriors'+(i>1?'-'+i:''))}`:'<p>Encara no n\'hi ha cap. Cada dilluns, els jocs de la setmana anterior quedaran guardats aquí.</p>'};
// En una setmana passada, el menú de dalt porta als altres jocs d'aquella mateixa setmana
for(const m of document.querySelectorAll('.mj')){const p=document.createElement('p');p.className='ant';p.hidden=true;m.after(p);for(const a of m.children)a.dataset.q=a.hash.slice(1)}
const menuJocs=()=>{for(const a of document.querySelectorAll('.mj a')){const q=a.dataset.q;a.hash=SET&&(q==='joc'?JOC:JX).setmanes[SET]?q+'-'+SET:q}
 for(const p of document.querySelectorAll('.ant')){p.hidden=!SET;p.innerHTML=SET?`Jocs del ${dataDe(SET).split('-').reverse().join('/')}. <a href="#jocs-anteriors">Jocs anteriors</a>`:''}};
if(DINS){const q=document.createElement('div');q.className='prv';q.innerHTML='<b>Només a la vista prèvia, per veure com anirà creixent «Jocs anteriors»</b><br><select aria-label="Fes veure que és un altre dia"><option value="0">Avui</option><option value="4">D\'aquí a 4 setmanes</option><option value="20">D\'aquí a 20 setmanes</option></select>';q.querySelector('select').addEventListener('change',v=>{SIMULA=+v.target.value;go(true)});$('p-jocs').querySelector('h1').before(q)}
// Només a la vista prèvia: repeteix les notícies que hi ha amb dates futures, per veure com quedaran les pàgines
if(DINS){const q=document.createElement('div');q.className='prv';q.innerHTML='<b>Només a la vista prèvia, per veure com aniran sortint les pàgines</b><br><select aria-label="Fes veure que hi ha més setmanes"><option value="0">Les setmanes que hi ha ara</option><option value="5">Amb 5 setmanes</option><option value="12">Amb 12 setmanes</option><option value="40">Amb 40 setmanes, un curs sencer</option></select><br><small>Les notícies es repeteixen perquè són de mostra.</small>';
 q.querySelector('select').addEventListener('change',v=>{const m=Math.max(0,v.target.value-E.length);EL=[...Array.from({length:m},(_,i)=>({id:E[(m-1-i)%E.length].id,data:dia(new Date(Date.parse(E[0].id)+(m-i)*6048e5).toISOString().slice(0,10))})),...E];filtra()});$('p-noticies').querySelector('.fil').before(q)}
// Només a la vista prèvia: permet repassar tots els jocs preparats, també els de les setmanes que venen
if(DINS)carrega('jocs.json').then(D=>{for(const [t,p,obre] of [['connexions','cgr',obreC],['ordena','oll',obreO]]){const q=document.createElement('div'),S=Object.entries(D.setmanes),k=t==='connexions'?0:1;q.className='prv';
 q.innerHTML=`<b>Només a la vista prèvia, per repassar tots els jocs</b><br><select aria-label="Tria un joc per repassar">${D[t].map((j,i)=>{const s=S.find(x=>x[1][k]===j.id)?.[0];return [s||'9',`<option value="${e(j.id)}">${s?`Jocs del ${+dataDe(s).slice(8)}/${+s.slice(5,7)}`:'Sense data'}: ${e(j.titol||j.grups[0][0])}</option>`]}).sort((a,b)=>a[0].localeCompare(b[0])).map(x=>x[1]).join('')}</select><button type="button">Mostra la solució</button>`;
 const s=q.querySelector('select');s.addEventListener('change',()=>obre(s.value));
 q.querySelector('button').addEventListener('click',()=>{if(k){OX.g=[OX.j.passos.map((_,i)=>i)];pintaO()}else{CX.g=CX.j.grups.map(g=>[...g[1]]);CX.tria=[];pintaC()}});
 $(p).closest('.in').querySelector('.mj').after(q)}});
for(const a of $('blo').children){a.querySelector('i').innerHTML=pic({dibuix:a.dataset.d}).replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" ');a.addEventListener('click',()=>{$('cerca').value='';[...document.querySelectorAll('.fil button')].find(b=>b.dataset.t===a.dataset.t)?.click()})}
let torn=0;
const go=async first=>{const t=++torn;try{const h=location.hash.slice(1),n=N.find(x=>x.id===h),db=E.find(x=>'debat-'+x.id===h),pw=I.fitxes.find(w=>sl(w)===h&&G.has(w)),np=/^noticies(?:-(\d+))?$/.exec(h),dp=/^debats(?:-(\d+))?$/.exec(h),ja=/^jocs-anteriors(?:-(\d+))?$/.exec(h),js=/^(joc|connexions|ordena)-(\d{4}-\d\d-\d\d)$/.exec(h),gp=/^glossari(?:-([a-z]+))?$/.exec(h),v=n?'noticia':pw?'paraula':db?'debat':np?'noticies':dp?'debats':gp?'glossari':ja?'anteriors':js?js[1]:['debat','sinapsi','canals','podcasts','llibres','articles','jocs','joc','connexions','ordena','arn','taula','guia','ull','xifres','pissarra','glossari','sobre'].includes(h)?h:'inici';
 const ed=n?n.ed:v==='debat'?(db||E[0]).id:0,x=ed?await carrega('edicions/'+ed+'.json'):pw?await carrega('fitxes/'+slug(pw)+'.json'):/^(jocs|anteriors|joc|connexions|ordena|arn|taula|guia|ull|xifres)$/.test(v)?await Promise.all([carrega('joc.json'),carrega('jocs.json')]):0;const aula=v==='taula'||v==='guia'?await carrega('aula.json'):0,xif=v==='xifres'?await carrega('xifres.json'):0;if(t!==torn)return;
 if(n){const i=N.indexOf(n);art({...n,...x.noticies[i-N.findIndex(m=>m.ed===ed)]},i)}if(pw)par(pw,x);if(v==='debat')deb(x,db||E[0]);if(np)llista(+np[1]||1);if(dp)debats(+dp[1]||1);if(gp)glos(gp[1]);if(Array.isArray(x)){[JOC,JX]=x;SET=js&&js[2]<setmana()[0]&&(v==='joc'?JOC:JX).setmanes[js[2]]?js[2]:null;menuJocs();$('jan').hidden=!passades().length;if(ja)anteriors(+ja[1]||1)}if(v==='joc'&&(!J||J.k!==jugada()[0])){obre(0);const o=sis().findIndex(x=>!llest(x));if(o>0)obre(o)}if(v==='connexions'||v==='ordena'){const k=jugada()[0];if(v==='connexions'?!CX?.k.startsWith(k):!OX?.k.startsWith(k))v==='ordena'?obreO():obreC()}if(aula){AULA=aula;obreAula(v)}if(xif){XIF=xif;obreX()}$('p-error').hidden=true;for(const x of ['inici','noticies','noticia','debat','debats','sinapsi','canals','podcasts','llibres','articles','jocs','anteriors','joc','connexions','ordena','arn','taula','guia','ull','xifres','pissarra','glossari','paraula','sobre'])$('p-'+x).hidden=x!==v;
 for(const a of document.querySelectorAll('.bar nav a')){const on=a.hash==='#'+(n?'noticies':pw?'glossari':dp?'debat':['canals','podcasts','llibres','articles'].includes(v)?'sinapsi':['anteriors','joc','connexions','ordena','arn','taula','guia','ull','xifres','pissarra'].includes(v)?'jocs':v);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
 document.querySelector('main').removeAttribute('aria-busy');
 if(!first){scrollTo(0,0);document.querySelector('#p-'+v+' h1').focus({preventScroll:true})}}catch(x){if(t===torn){console.error(x);avaria()}}};
addEventListener('hashchange',()=>go());await go(true);
};
inicia().catch(x=>{console.error(x);avaria()});
