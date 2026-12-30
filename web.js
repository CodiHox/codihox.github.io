import {e,norm,pic,figura,BG,slug,afegeix} from './dibuixos.js';
const $=i=>document.getElementById(i),url=u=>/^https:\/\//.test(u)?e(u):'#';
// Dades: cada fitxer es demana només quan cal. A la vista prèvia ja venen dins de la pàgina (#tot).
const DINS=$('tot')&&JSON.parse($('tot').textContent),memo=new Map;
const carrega=p=>{if(!memo.has(p)){const r=DINS?(DINS[p]?Promise.resolve(DINS[p]):Promise.reject(Error('Falta '+p))):fetch('dades/'+p,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(p+' '+r.status);return r.json()});memo.set(p,r);r.catch(()=>memo.delete(p))}return memo.get(p)};
const avaria=()=>{for(const x of document.querySelectorAll('main>[id^=p-]'))x.hidden=x.id!=='p-error';document.querySelector('main').removeAttribute('aria-busy')};
const inicia=async()=>{
const [I,extra,M]=await Promise.all([carrega('index.json'),carrega('dibuixos.json'),carrega('sinapsi.json').catch(()=>({creadors:[]}))]);afegeix(extra);
const E=I.edicions,P=['Ordinador','Cèl·lules','Animals','Persones'];
const N=E.flatMap(d=>d.noticies.map((n,i)=>({...n,id:'n-'+d.id+'-'+(i+1),data:d.data,ed:d.id})));
const sec=a=>a.map(x=>`<h3>${e(x[0])}</h3>${x[1].map(t=>`<p>${e(t)}</p>`).join('')}`).join('');
const card=(n,big)=>`<a class="c${big?' big':''}" href="#${e(n.id)}">${pic(n)}<div><b>${e(n.tema)}, ${n.mins} min</b><h3>${e(n.titol)}</h3><p>${e(n.entrada)}</p></div></a>`;
$('data').textContent='Edició del '+E[0].data;
$('port').innerHTML=N.filter(n=>n.ed===E[0].id).map((n,i)=>card(n,!i)).join('');
const fo=f=>`<div class="fo"><b>Fonts</b><br>${f.map(x=>`<a href="${url(x[1])}" target="_blank" rel="noopener">${e(x[0])}</a>`).join('<br>')}</div>`,ps=t=>t.map(x=>`<p>${e(x)}</p>`).join('');
$('duo').innerHTML=(E[0].mite?`<a href="#debat"><b>Cert o fals?</b><h2>«${e(E[0].mite.frase)}»</h2><span>Comprova-ho</span></a>`:'')+(E[0].dilema?`<a href="#debat"><b>El dilema</b><h2>${e(E[0].dilema.titol)}</h2><span>Pensa-hi i debat</span></a>`:'')+'<a href="#joc"><b>Joc</b><h2>Les paraules de la setmana</h2><span>Endevina-les en sis intents</span></a>';
const deb=(d,ara)=>{$('deb').innerHTML=(d.mite?`<section class="band mi" data-c="${d.mite.cert?1:0}"><div class="in"><b>Cert o fals? ${e(d.data)}</b><h2>«${e(d.mite.frase)}»</h2><button type="button" data-r="1" aria-pressed="false">Cert</button><button type="button" data-r="0" aria-pressed="false">Fals</button><div class="sol" aria-live="polite"><div hidden><h3></h3>${ps(d.mite.text)}${fo(d.mite.fonts)}</div></div></div></section>`:'')+(d.dilema?`<section class="band di"><div class="in"><b class="k">El dilema, ${e(d.data)}</b><h2>${e(d.dilema.titol)}</h2>${ps(d.dilema.text)}<div class="fc"><section><h3>Arguments a favor</h3><ul>${d.dilema.favor.map(x=>`<li>${e(x)}</li>`).join('')}</ul></section><section><h3>Arguments en contra</h3><ul>${d.dilema.contra.map(x=>`<li>${e(x)}</li>`).join('')}</ul></section></div><h3 style="font-size:21px;margin-bottom:10px">I tu, què en penses?</h3><ol class="q" style="margin-bottom:20px">${d.dilema.preguntes.map(x=>`<li>${e(x)}</li>`).join('')}</ol>${fo(d.dilema.fonts)}</div></section>`:'');
 const o=E.filter(x=>x!==ara&&(x.mite||x.dilema));
 $('dar').innerHTML=o.length?`<ul>${o.map(x=>`<li><a href="#debat-${e(x.id)}"><b>${e(x.data)}</b>${x.dilema?`<strong>${e(x.dilema.titol)}</strong>`:''}${x.mite?`<span>Cert o fals? «${e(x.mite.frase)}»</span>`:''}</a></li>`).join('')}</ul>`:'<p>Encara no n\'hi ha cap. Cada setmana, el debat anterior quedarà guardat aquí.</p>'};
$('deb').addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;const m=b.closest('.mi'),s=m.querySelector('.sol div');for(const x of m.querySelectorAll('button'))x.setAttribute('aria-pressed',x===b);s.querySelector('h3').textContent=(b.dataset.r===m.dataset.c?'Ben vist: és ':'No ben bé: és ')+(m.dataset.c==='1'?'cert':'fals');s.hidden=false});
let tema='',C=null;
const llista=()=>{const q=norm($('cerca').value.trim());if(q&&!C)carrega('cerca.json').then(x=>{C=x;llista()}).catch(()=>{});const r=N.filter(n=>(!tema||n.tema===tema)&&(!q||(C?C[n.id]:norm([n.titol,n.entrada,...n.glossari.flat()].join(' '))).includes(q)));
 $('llista').innerHTML=E.map(d=>{const x=r.filter(n=>n.ed===d.id);return x.length?`<section class="ed"><h2>${e(d.data)}</h2><div class="cards">${x.map(n=>card(n)).join('')}</div></section>`:''}).join('')||(q?'<p>No hi ha cap notícia amb aquesta cerca. Prova una altra paraula o tria «Totes».</p>':'<p>Encara no hi ha cap notícia en aquest bloc. Tria «Totes» per veure les altres.</p>')};
document.querySelector('.fil').addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;tema=b.dataset.t;for(const x of document.querySelectorAll('.fil button'))x.setAttribute('aria-pressed',x===b);llista()});
$('cerca').addEventListener('input',llista);llista();
const X=new Set(I.fitxes),sl=w=>'paraula-'+slug(w);
const enl=w=>X.has(w)?`<a href="#${sl(w)}">${e(w)}</a>`:e(w);
const G=new Map;for(const n of N)for(const [w,t] of n.glossari)if(!G.has(w))G.set(w,[t,n]);
$('gl').innerHTML=[...G].sort((a,b)=>a[0].localeCompare(b[0],'ca')).map(([w,[t,n]])=>`<div><dt>${enl(w)}</dt><dd>${e(t)}</dd>${X.has(w)?`<a href="#${sl(w)}">Aprofundeix-hi</a>`:`<a href="#${e(n.id)}">${e(n.titol)}</a>`}</div>`).join('');
const par=(w,f)=>{const [t]=G.get(w),ns=N.filter(n=>n.glossari.some(g=>g[0]===w));$('p-paraula').innerHTML=`<header class="band cp"><div class="in"><a class="tor" href="#glossari">Tot el glossari</a><h1 tabindex="-1">${e(w)}</h1><p>${e(t)}</p></div></header><div class="band"><div class="in"><ol class="dib">${f.d.map(d=>`<li><svg viewBox="0 0 240 160" role="img" aria-label="${e(d[2])}"><rect width="240" height="160" fill="${BG[d[0]]||BG.pal}"/>${figura(d[1])}</svg><p>${e(d[2])}</p></li>`).join('')}</ol><div class="tx">${f.e.map(x=>`<h2>${e(x[0])}</h2>${x[1].map(p=>`<p>${e(p)}</p>`).join('')}`).join('')}</div>${f.v?`<a class="viq" href="${url(f.v[1])}" target="_blank" rel="noopener">Vols saber-ne més?<b>${e(f.v[0])}, a la Viquipèdia</b></a>`:''}<h2 style="font-size:22px">Paraules relacionades</h2><div class="rel">${f.r.filter(x=>X.has(x)&&G.has(x)).map(x=>`<a href="#${sl(x)}">${e(x)}</a>`).join('')}</div><h2 style="font-size:22px;margin-bottom:6px">On surt</h2>${ns.map(n=>`<a class="tor" href="#${e(n.id)}">${e(n.titol)}</a>`).join('<br>')}</div></div>`};
const MES=['gener','febrer','març','abril','maig','juny','juliol','agost','setembre','octubre','novembre','desembre'],quan=d=>{const m=MES[d.slice(5,7)-1];return (/^[ao]/.test(m)?"d'":'de ')+m+' del '+d.slice(0,4)};
// Sinapsi: el vídeo no es carrega fins que l'alumne el toca. Abans no s'envia res a YouTube ni a 3Cat.
const LLOC={youtube:['YouTube',i=>`https://www.youtube-nocookie.com/embed/${i}?autoplay=1&rel=0&hl=ca`],'3cat':['3Cat',i=>`https://www.3cat.cat/3cat/video/${i}/embed/`]};
$('creadors').innerHTML=M.creadors.map(c=>`<article class="cr"><div class="ci"><h2><span>Connecta amb</span> ${e(c.nom)}</h2>${ps(c.intro)}</div><div class="cv"><div class="vi"><button type="button" data-v="${e(c.video.id)}" data-l="${e(c.video.lloc)}" data-w="${url(c.video.web)}" data-t="${e(c.video.titol)}" aria-label="Reprodueix el vídeo ${e(c.video.titol)}">${pic(c)}<i></i></button></div><p class="ori"><b>${e(c.video.titol)}</b><br>Vídeo de ${e(c.nom.split(':')[0])}, ${e(c.video.que)}, ${quan(c.video.data)}. En tocar-lo es carrega ${LLOC[c.video.lloc][0]}.</p></div><p class="cb"><a class="bt" href="${url(c.canal)}" target="_blank" rel="noopener">${e(c.boto)}</a></p></article>`).join('');
$('creadors').addEventListener('click',v=>{const b=v.target.closest('.vi button');if(!b||!/^[\w-]+$/.test(b.dataset.v))return;const c=b.parentNode,L=LLOC[b.dataset.l];if(!L)return;
 // La vista prèvia de Claude no deixa incrustar altres webs
 if(DINS){c.innerHTML=`<p class="nov"><b>Aquí el vídeo no es pot reproduir.</b> És un límit de la vista prèvia. Al web publicat es veurà en aquest mateix espai. <a href="${url(b.dataset.w)}" target="_blank" rel="noopener">Obre'l a ${L[0]}</a></p>`;return}
 const f=document.createElement('iframe');f.src=L[1](b.dataset.v);f.scrolling='no';f.title=b.dataset.t;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';c.replaceChildren(f);f.focus()});
const art=(n,i)=>{const a=N[i-1],b=N[i+1];$('p-noticia').innerHTML=`<header class="band cp"><div class="in"><div><a class="tor" href="#noticies">Totes les notícies</a><div class="k">${e(n.tema)}, ${e(n.data)}</div><h1 tabindex="-1">${e(n.titol)}</h1><p>${e(n.entrada)}</p><p class="lec">Temps de lectura: uns ${n.mins} minuts</p></div><div class="fig">${pic(n)}</div></div></header><div class="band"><div class="in"><div class="g"><div><section class="ctx"><h2>Per situar-te</h2>${sec(n.context)}</section><aside class="pau"><b>Abans de continuar</b>${e(n.pausa)}</aside><section class="cos"><h2>La notícia</h2>${sec(n.noticia)}</section><section><h2>Per què importa</h2><p>${e(n.importa)}</p></section><section><h2>Per debatre</h2><ol class="q">${n.preguntes.map(t=>`<li>${e(t)}</li>`).join('')}</ol></section></div><div><section><h2>On s'ha provat?</h2><ul class="ev">${P.map((p,j)=>`<li${n.prova.includes(j)?' class="on"':''}>${p}</li>`).join('')}</ul><p>${e(n.compte)}</p></section><section><h2>Paraules clau</h2><dl>${n.glossari.map(g=>`<dt>${enl(g[0])}</dt><dd>${e(g[1])}</dd>`).join('')}</dl></section></div></div><section class="src"><h2>Fonts</h2>${n.fonts.map(f=>`<a href="${url(f[1])}" target="_blank" rel="noopener">${e(f[0])}</a>`).join('<br>')}</section><nav class="pn" aria-label="Més notícies">${a?`<a href="#${e(a.id)}">Anterior: ${e(a.titol)}</a>`:''}${b?`<a href="#${e(b.id)}">Següent: ${e(b.titol)}</a>`:''}</nav></div></div>`};
// Joc
let JOC=null;const pla=w=>w.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const setmana=()=>{const t=new Date(),q=x=>String(x).padStart(2,'0'),d=new Date(t.getFullYear(),t.getMonth(),t.getDate()-(t.getDay()+6)%7);return [d.getFullYear()+'-'+q(d.getMonth()+1)+'-'+q(d.getDate()),Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,21))/6048e5)]};
// Les paraules de cada setmana són fixades a dades/joc.json. Si una setmana no hi és, se segueix l'ordre de la llista.
const mod=(a,b)=>((a%b)+b)%b,tria=(k,n,i)=>{const Q=JOC.paraules,s=JOC.setmanes[k];return s&&Q.find(q=>q[0]===s[i])||Q[mod(n*6+i,Q.length)]};
let desa={},J=null;try{desa=JSON.parse(localStorage.getItem('sem-set')||'{}')||{};for(const k of ['sem-joc','sem-nom','sem-clas'])localStorage.removeItem(k)}catch{}
const partida=(k,n,i)=>{const d=tria(k,n,i),w=pla(d[0]),s=desa[k+':'+i],b=s&&s.w===w&&Array.isArray(s.g);return {k,n,i,par:d[0],def:d[1],w,a:'',g:b?s.g.filter(x=>typeof x==='string'&&x.length===w.length).slice(0,6):[],p:!!(b&&s.p)}};
const llest=j=>j.g.includes(j.w)||j.g.length>=6;
const salva=()=>{desa[J.k+':'+J.i]={w:J.w,g:J.g,p:J.p};try{localStorage.setItem('sem-set',JSON.stringify(desa))}catch{}};
const sis=()=>Array.from({length:6},(_,i)=>i===J.i?J:partida(J.k,J.n,i));
$('set').innerHTML=Array.from({length:6},(_,i)=>`<button type="button" data-i="${i}">${i+1}</button>`).join('');
const nota=(g,w)=>{const o=Array(w.length).fill(0),l=[...w];[...g].forEach((c,i)=>{if(c===w[i]){o[i]=2;l[i]=''}});[...g].forEach((c,i)=>{if(!o[i]){const k=l.indexOf(c);if(k>=0){o[i]=1;l[k]=''}}});return o};
const obre=i=>{const [k,n]=setmana();J=partida(k,n,i);$('avis').textContent='';$('pis').textContent=J.def;$('pis').hidden=!J.p;pinta()};
const acabat=()=>llest(J);
const T=['no hi és','en un altre lloc','ben col·locada'];
const pinta=()=>{const L=J.w.length,f=acabat(),ok=J.g.includes(J.w),est={};
 const tot=sis();$('jsub').textContent=`Paraula ${J.i+1} de 6, ${L} lletres`;[...$('set').children].forEach((b,i)=>{const q=tot[i],o=q.g.includes(q.w),x=llest(q);b.className=o?'fet':x?'no':'';b.setAttribute('aria-pressed',i===J.i);b.setAttribute('aria-label',`Paraula ${i+1}${o?', encertada':x?', no encertada':''}`)});
 $('tau').style.setProperty('--n',L);$('tau').innerHTML=Array.from({length:6},(_,i)=>{const g=J.g[i],n=g&&nota(g,J.w),t=g||(i===J.g.length&&!f?J.a:'');if(n)[...g].forEach((c,k)=>est[c]=Math.max(est[c]??0,n[k]));
  return `<div class="fila">${Array.from({length:L},(_,k)=>`<span class="ca${n?' r'+n[k]:t[k]?' ple':''}"${n?` role="img" aria-label="${e(g[k])}, ${T[n[k]]}"`:''}>${e(t[k]||'')}</span>`).join('')}</div>`}).join('');
 $('tec').innerHTML=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map((x,i)=>`<div>${i===2?'<button type="button" class="am" data-k="Enter">Prova</button>':''}${[...x].map(c=>`<button type="button" data-k="${c}"${c in est?` class="r${est[c]}" aria-label="${c}, ${T[est[c]]}"`:''}>${c}</button>`).join('')}${i===2?'<button type="button" class="am" data-k="Backspace">Esborra</button>':''}</div>`).join('');
 $('tec').hidden=f;$('bpis').hidden=f||!$('pis').hidden;if(f)$('pis').hidden=true;$('fin').hidden=!f;
 if(f){$('fp').textContent=(ok?'Molt bé! És ':'Era ')+J.par;$('fd').textContent=J.def;const t=tot.every(llest);$('ff').hidden=!t;$('seg').hidden=t}};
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
$('cop').addEventListener('click',async()=>{const t=`Codi Hox, paraula ${J.i+1} de la setmana: ${J.g.includes(J.w)?J.g.length:'X'}/6\n`+J.g.map(g=>nota(g,J.w).map(x=>['⬜','🟨','🟩'][x]).join('')).join('\n');try{await navigator.clipboard.writeText(t);$('avis').textContent='Resultat copiat'}catch{$('avis').textContent='No s\'ha pogut copiar'}});
for(const a of $('blo').children){a.querySelector('i').innerHTML=pic({dibuix:a.dataset.d}).replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" ');a.addEventListener('click',()=>{$('cerca').value='';[...document.querySelectorAll('.fil button')].find(b=>b.dataset.t===a.dataset.t)?.click()})}
let torn=0;
const go=async first=>{const t=++torn;try{const h=location.hash.slice(1),n=N.find(x=>x.id===h),db=E.find(x=>'debat-'+x.id===h),pw=I.fitxes.find(w=>sl(w)===h&&G.has(w)),v=n?'noticia':pw?'paraula':db?'debat':['noticies','debat','sinapsi','joc','glossari','sobre'].includes(h)?h:'inici';
 const ed=n?n.ed:v==='debat'?(db||E[0]).id:0,x=ed?await carrega('edicions/'+ed+'.json'):pw?await carrega('fitxes/'+slug(pw)+'.json'):v==='joc'?await carrega('joc.json'):0;if(t!==torn)return;
 if(n){const i=N.indexOf(n);art({...n,...x.noticies[i-N.findIndex(m=>m.ed===ed)]},i)}if(pw)par(pw,x);if(v==='debat')deb(x,db||E[0]);if(v==='joc')JOC=x;if(v==='joc'&&(!J||J.k!==setmana()[0])){obre(0);const o=sis().findIndex(x=>!llest(x));if(o>0)obre(o)}$('p-error').hidden=true;for(const x of ['inici','noticies','noticia','debat','sinapsi','joc','glossari','paraula','sobre'])$('p-'+x).hidden=x!==v;
 for(const a of document.querySelectorAll('.bar nav a')){const on=a.hash==='#'+(n?'noticies':pw?'glossari':v);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
 document.querySelector('main').removeAttribute('aria-busy');
 if(!first){scrollTo(0,0);document.querySelector('#p-'+v+' h1').focus({preventScroll:true})}}catch(x){if(t===torn){console.error(x);avaria()}}};
addEventListener('hashchange',()=>go());await go(true);
};
inicia().catch(x=>{console.error(x);avaria()});
