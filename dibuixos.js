// Dibuixos de les notícies (D) i peces dels dibuixos del glossari (H). Els dibuixos nous van a dades/dibuixos.json, no aquí.
export const e=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const S='stroke="#2a1446" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
export const D={
bacteri:['#f7a9bf',`<g transform="rotate(-14 160 90)"><rect x="70" y="50" width="180" height="84" rx="42" fill="#6b3fa0"/><path d="M70 92a42 42 0 0 0 42 42h96a42 42 0 0 0 42-42c-36 22-144 22-180 0z" fill="#522c82"/><path d="M104 82c16-22 32 18 48-4s32 18 46-2" fill="none" stroke="#d9c2f2" stroke-width="7" stroke-linecap="round"/><path d="M70 90c-28-8-24 24-54 12" fill="none" stroke="#6b3fa0" stroke-width="6" stroke-linecap="round"/></g><circle cx="272" cy="52" r="19" fill="none" ${S.replace('"5"','"14"')}/><circle cx="272" cy="52" r="19" fill="none" stroke="#ffe14d" stroke-width="8"/>`],
xat:['#ffe14d',`<path d="M44 34h150v72H92l-24 24v-24H44z" fill="#fff" ${S}/><path d="M66 60h104M66 80h70" ${S} fill="none"/><path d="M160 88h116v56h-18v20l-22-20h-76z" fill="#6b3fa0" ${S}/><path d="M218 100v32M202 116h32" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`],
cor:['#6b3fa0',`<path d="M160 156C96 112 84 84 92 60c10-30 50-32 68-2 18-30 58-28 68 2 8 24-4 52-68 96z" fill="#f58aa6"/><path d="M160 156c64-44 76-72 68-96-4-12-12-19-22-22 10 40-8 82-46 118z" fill="#e8688b"/><path d="M20 96h84l14-26 22 54 20-40 10 12h130" fill="none" stroke="#ffe14d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`],
ull:['#fbc3d1',`<path d="M40 92c56-72 184-72 240 0-56 68-184 68-240 0z" fill="#fff" ${S}/><circle cx="160" cy="90" r="42" fill="#6b3fa0"/><path d="M160 48a42 42 0 0 1 0 84z" fill="#522c82"/><circle cx="160" cy="90" r="20" fill="#2a1446"/><circle cx="147" cy="76" r="9" fill="#fff"/>`],
adn:['#2a1446',`<g stroke="#d9c2f2" stroke-width="6" stroke-linecap="round"><path d="M46 70v40M74 60v60M130 60v60M158 68v44M214 60v60M242 60v60M284 74v36"/></g><path d="M20 90c40-62 60-62 84 0s44 62 84 0 60-62 112 0" fill="none" stroke="#f58aa6" stroke-width="10" stroke-linecap="round"/><path d="M20 90c40 62 60 62 84 0s44-62 84 0 60 62 112 0" fill="none" stroke="#ffe14d" stroke-width="10" stroke-linecap="round"/>`],
cellula:['#fbc3d1',`<path d="M70 92c0-52 50-66 96-62s92 20 88 66-48 60-94 58-90-14-90-62z" fill="#f58aa6" ${S}/><circle cx="150" cy="92" r="30" fill="#6b3fa0"/><circle cx="142" cy="84" r="10" fill="#d9c2f2"/><g fill="#ffe14d" ${S.replace('"5"','"4"')}><ellipse cx="212" cy="74" rx="17" ry="9"/><ellipse cx="206" cy="122" rx="17" ry="9"/><ellipse cx="100" cy="122" rx="14" ry="8"/></g>`]};
export const pic=n=>{const d=D[n.dibuix]||D[{'Cèl·lula i genètica':'adn','El cos per dins':'cor','Defenses i infeccions':'bacteri','Ciència amb lupa':'xat'}[n.tema]||'cellula'];return `<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="${d[0]}"/>${d[1]}</svg>`};
const K={v:'#6b3fa0',r:'#f58aa6',g:'#ffe14d',d:'#2a1446',t:'#3f9d6b',x:'#c9c3d1',w:'#fff',m:'#d64562',l:'#8d6bb5'},Z='stroke="#2a1446" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"',fl='fill="none"';
const lab=(t,y=0,z=16,c='#2a1446')=>`<text x="0" y="${y}" font-size="${z}" font-weight="700" fill="${c}" text-anchor="middle" dominant-baseline="central" font-family="Atkinson Hyperlegible,Verdana,sans-serif">${e(t)}</text>`;
const COR='M0 46C-46 18-56-6-49-24c7-20 38-21 49-1 11-20 42-19 49 1 7 18-3 42-49 70z',TUB=o=>`<rect x="-105" y="-38" width="210" height="76" fill="#f58aa6" ${Z}/><rect x="-107" y="-24" width="214" height="48" fill="#d64562"/>${o==2?'<rect x="14" y="-24" width="93" height="48" fill="#fbc3d1"/>':''}${o?`<path d="M-50-24c20 34 80 34 100 0z" fill="#ffe14d" ${Z}/>`:''}${o==2?`<circle cx="0" cy="10" r="17" fill="#7a1530" ${Z}/><path d="M-98 0h40m-12-10 12 10-12 10" ${fl} stroke="#fff" stroke-width="5" stroke-linecap="round"/>`:`<path d="M-98 6h40m-12-10 12 10-12 10M55 6h40m-12-10 12 10-12 10" ${fl} stroke="#fff" stroke-width="5" stroke-linecap="round"/>`}`;
const CRO=c=>`<path d="M-17-40C-8-14-8 14-17 40M17-40C8-14 8 14 17 40" ${fl} stroke="#2a1446" stroke-width="22" stroke-linecap="round"/><path d="M-17-40C-8-14-8 14-17 40M17-40C8-14 8 14 17 40" ${fl} stroke="${c}" stroke-width="14" stroke-linecap="round"/><path d="M-9 0H9" stroke="${c}" stroke-width="14"/>`;
const PER=c=>`<circle cy="-32" r="17" fill="${c}" ${Z}/><path d="M-30 32c0-56 60-56 60 0z" fill="${c}" ${Z}/>`;
const PIN=(a,b)=>`<g transform="rotate(-35)"><rect x="-30" y="-14" width="60" height="28" rx="14" fill="${a}" ${Z}/><path d="M0-14h16a14 14 0 0 1 0 28H0z" fill="${b}" ${Z}/></g>`;
const HEX=`<path d="M0-24 20-12v24L0 24l-20-12v-24z" fill="#ffe14d" ${Z}/>`,ALC='#ffe14d';
export const H={
bac:c=>`<rect x="-50" y="-26" width="100" height="52" rx="26" fill="${K[c]||K.v}" ${Z}/><path d="M-30 2c8-16 16 12 24-2s16 12 26-2" ${fl} stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>`,
pla:c=>`<circle r="16" ${fl} stroke="#2a1446" stroke-width="13"/><circle r="16" ${fl} stroke="${K[c]||K.g}" stroke-width="7"/>`,
fag:()=>`<path d="M0 0v26M-6 26H6M-5 26l-16-8-8 26M5 26l16-8 8 26M-2 28l-7 18M2 28l7 18" ${fl} ${Z}/><g transform="translate(0 -14)">${HEX}</g>`,
hex:()=>HEX,frag:()=>`<path d="M-62-6c4-26 30-30 44-26l-8 18 10 10-14 14c-14 6-30 2-32-16zM-4-30h34c12 2 22 8 26 18l-16 6-14-8-18 6zM-6 14l16-8 14 10 26-6c-4 14-14 20-26 20h-30z" fill="#b99bdb" ${Z}/>`,
adn:c=>`<path d="M-75-14v28M-55-20v40M-22-16v32M0-20v40M32-16v32M54-20v40M76-10v20" ${Z}/><path d="M-90 0c22-40 38-40 60 0s38 40 60 0 38-40 60 0" ${fl} stroke="${K[c]}" stroke-width="9" stroke-linecap="round"/><path d="M-90 0c22 40 38 40 60 0s38-40 60 0 38 40 60 0" ${fl} stroke="#6b3fa0" stroke-width="9" stroke-linecap="round"/>`,
arn:()=>`<path d="M-70 0v15M-45-9v15M-20 0v15M5 9v15M30 0v15M55-9v15" ${Z}/><path d="M-88 0c14-14 30-14 44 0s30 14 44 0 30-14 44 0 30 14 44 0" ${fl} stroke="#d64562" stroke-width="8" stroke-linecap="round"/>`,
tis:()=>`<path d="M-14-40 10 14M14-40-10 14" ${fl} stroke="#2a1446" stroke-width="8" stroke-linecap="round"/><circle cx="-16" cy="27" r="12" ${fl} stroke="#d64562" stroke-width="8"/><circle cx="16" cy="27" r="12" ${fl} stroke="#d64562" stroke-width="8"/>`,
pin:()=>PIN('#fff','#d64562'),pinb:()=>PIN('#fff','#c9c3d1'),
esc:c=>`<g ${c==='l'||c==='h'?'stroke="#cdb9da"':'stroke="#2a1446"'} stroke-width="4" stroke-linecap="round"><path d="M-16-14-30-24M-20 0h-16M-16 14l-14 10M16-14l14-10M20 0h16M16 14l14 10" ${fl}/><ellipse rx="20" ry="26" fill="${c==='d'||c==='l'?'#4a2a72':K.g}"/><path d="M0-26v52"/></g>`,
creu:()=>`<path d="M-18-18 18 18M18-18-18 18" ${fl} stroke="#fff" stroke-width="16" stroke-linecap="round"/><path d="M-18-18 18 18M18-18-18 18" ${fl} stroke="#d64562" stroke-width="9" stroke-linecap="round"/>`,
ok:()=>`<path d="M-20 2-6 17 22-16" ${fl} stroke="#2e7d32" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,int:()=>lab('?',2,52,'#6b3fa0'),
doc:()=>`<path d="M-24-32h34l16 16v48h-50z" fill="#fff" ${Z}/><path d="M-13-8h26M-13 5h26M-13 18h16" ${fl} ${Z}/>`,
llis:()=>`<rect x="-36" y="-44" width="72" height="88" fill="#fff" ${Z}/><path d="M-6-22h30M-6 2h30M-6 26h30" ${fl} ${Z}/><path d="m-26-22 5 5 8-10M-26 2l5 5 8-10M-26 26l5 5 8-10" ${fl} stroke="#2e7d32" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
bal:()=>`<path d="M0-40v76M-20 38h40M-38-30l76 12" ${fl} ${Z}/><path d="M-58 2a20 14 0 0 0 40 0zM18 14a20 14 0 0 0 40 0z" fill="#6b3fa0" ${Z}/><path d="M-38-30-56 2M-38-30-20 2M38-18 20 14M38-18l18 32" ${fl} stroke="#2a1446" stroke-width="2.5"/>`,
bub:c=>`<path d="M-62-32H62v52H-10l-18 20v-20h-34z" fill="${K[c]}" ${Z}/>`,
cap:o=>`<path d="M-34 52V30c-20-14-24-40-12-58 16-26 62-28 80-2 8 14 8 24 8 32l12 16-12 4v14c0 8-8 8-20 8v8z" fill="#fbc3d1" ${Z}/><path d="M-34-4c-6-22 14-38 34-34 20-2 32 14 26 30-6 12-22 8-28 12-10 8-28 6-32-8z" fill="#f58aa6" ${Z}/><path d="M-20-16c8-8 14 4 22-4M-14 0c10-8 16 2 24-6" ${fl} stroke="#2a1446" stroke-width="3" stroke-linecap="round"/>${o==1?`<circle cx="10" cy="-20" r="12" fill="#7a1530" ${Z}/>`:''}`,
cara:()=>`<circle r="42" fill="#fbc3d1" ${Z}/><circle cx="-15" cy="-10" r="4" fill="#2a1446"/><path d="M10-8h11" ${Z}/><path d="M-20 12c10 10 20 8 38 16" ${fl} ${Z}/>`,
brac:()=>`<circle cy="-34" r="15" fill="#fbc3d1" ${Z}/><rect x="-16" y="-16" width="32" height="54" rx="10" fill="#6b3fa0" ${Z}/><path d="M-16-6h-34" ${Z} stroke-width="10"/><path d="m16-6 24 34" ${Z} stroke-width="10"/><path d="M54 4v28m-8-9 8 9 8-9" ${fl} stroke="#d64562" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
tel:()=>`<rect x="-30" y="-52" width="60" height="104" rx="9" fill="#2a1446"/><rect x="-24" y="-42" width="48" height="80" fill="#fff"/>${lab('112',-12,24,'#d64562')}<circle cy="20" r="10" fill="#2e7d32"/>`,
nuc:()=>`<ellipse rx="72" ry="52" fill="#fbc3d1" ${Z}/><circle cx="-12" r="28" fill="#d9c2f2" ${Z}/>`,
rib:()=>`<ellipse cy="-14" rx="34" ry="24" fill="#6b3fa0" ${Z}/><ellipse cy="16" rx="27" ry="13" fill="#b99bdb" ${Z}/>`,
pro:()=>['g','r','t','g','v'].map((c,i)=>`<circle cx="${i*19-30}" cy="${[16,2,-8,-4,8][i]}" r="11" fill="${K[c]}" ${Z}/>`).join(''),
cel:()=>[-52,0,52].map((x,i)=>`<rect x="${x-26}" y="-20" width="52" height="40" rx="8" fill="#fbc3d1" ${Z}/><circle cx="${x-4+i*4}" cy="${i%2*6-2}" r="8" fill="#6b3fa0"/>`).join(''),mar:()=>`<rect x="-24" y="-46" width="48" height="92" rx="10" fill="#ffe14d"/>`,gota:()=>`<circle r="7" fill="#ffe14d" ${Z} stroke-width="3"/>`,
vas:o=>{const p=`M-115 30H115${o==1?'M-60 30c0-34 22-26 24-52M10 30c0-30-14-32-8-56M66 30c0-34-18-26-22-54':''}`;return `<path d="${p}" ${fl} stroke="#2a1446" stroke-width="24"/><path d="${p}" ${fl} stroke="#d64562" stroke-width="16"/>`},
art:o=>TUB(+o),
corz:()=>`<path d="${COR}" fill="#f58aa6" ${Z}/><path d="M0 46c-20-12-34-24-42-36 14-10 30-10 40 0 8 12 6 26 2 36z" fill="#7a1530" ${Z}/>`,
corc:()=>`<path d="M-8-28c-4-22 22-26 24-4" ${fl} stroke="#2a1446" stroke-width="18"/><path d="M-8-28c-4-22 22-26 24-4" ${fl} stroke="#d64562" stroke-width="10"/><path d="${COR}" fill="#f58aa6" ${Z}/><path d="M-6-24c-26 4-34 14-30 34M-28-10c10 4 14 12 14 22M8-24c24 2 32 12 28 32M27-10c-12 6-16 14-14 28" ${fl} stroke="#d64562" stroke-width="6" stroke-linecap="round"/>`,
per:c=>PER(K[c]||K.v),
grup:(n,c)=>{let t='';for(let y=0;y<4;y++)for(let x=0;x<n*2;x++)t+=`<g transform="translate(${(x-n+.5)*30} ${(y-1.5)*30}) scale(.36)">${PER(K[c])}</g>`;return t},
ratl:()=>`<path d="M0-60V60" stroke="#2a1446" stroke-width="3" stroke-dasharray="7 8"/>`,
seq:(t,m)=>[...t].map((c,i)=>`<g transform="translate(${(i-2.5)*36} 0)"><rect x="-16" y="-19" width="32" height="38" fill="${i==m?'#d64562':'#fff'}" ${Z} stroke-width="3"/>${lab(c,1,21,i==m?'#fff':'#2a1446')}</g>`).join(''),
ull:()=>`<path d="M-54 2c26-40 82-40 108 0-26 36-82 36-108 0z" fill="#fff" ${Z}/><circle r="20" fill="#6b3fa0"/><circle r="9" fill="#2a1446"/>`,
ull2:()=>`<path d="M-104-22-46-6M-104 0h58M-104 22-46 6" ${fl} stroke="#e0b400" stroke-width="5" stroke-linecap="round"/><path d="M46-8h30v18H44z" fill="#ffe14d" ${Z}/><circle r="50" fill="#fff" ${Z}/><path d="M14-46a48 48 0 0 1 0 92" ${fl} stroke="#d64562" stroke-width="9"/><path d="M-46-18c-12 8-12 28 0 36" fill="#cfe6f5" ${Z}/><ellipse cx="-32" rx="9" ry="18" fill="#b99bdb" ${Z}/>${`<g transform="translate(6 0)">${lab('retina',0,14,'#d64562')}</g>`}`,
bast:()=>`<rect x="-8" y="-52" width="16" height="62" rx="8" fill="#d9c2f2"/><circle cy="24" r="11" fill="#d9c2f2"/><path d="M0 34v20" stroke="#d9c2f2" stroke-width="5"/>`,
con:c=>`<path d="M0-44 14 10h-28z" fill="${K[c]}" stroke="${K[c]}" stroke-width="6" stroke-linejoin="round"/><circle cy="24" r="12" fill="${K[c]}"/><path d="M0 34v20" stroke="${K[c]}" stroke-width="5"/>`,
cro:c=>CRO(K[c]),crom:()=>CRO('#c9c3d1')+`<circle cx="13" cy="-26" r="8" fill="#d64562" ${Z} stroke-width="3"/>`,
croy:()=>`<path d="M-11-20 0 0 11-20M0 0v24" ${fl} stroke="#2a1446" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="M-11-20 0 0 11-20M0 0v24" ${fl} stroke="#3f9d6b" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`,
pes:c=>`<circle r="36" fill="${K[c]}" ${Z}/><path d="M-18-14c4-8 10-11 18-12" ${fl} stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`};
const al=(x,y,t,f)=>`<g transform="translate(${x} ${y})"><circle r="17" fill="${f||(t==='a'?'#d64562':'#6b3fa0')}" ${Z} stroke-width="3"/>${lab(t,1,20,'#fff')}</g>`;
export const figura=t=>t.split(';').map(q=>{const [n,...a]=q.trim().split(' '),x=+a[0]||0,y=+a[1]||0;
 if(n==='lin'){const u=+a[2],w=+a[3],g=Math.atan2(w-y,u-x)*180/Math.PI;return `<path d="M${x} ${y}L${u} ${w}" ${Z}/><path d="m-9-7 9 7-9 7" ${fl} ${Z} transform="translate(${u} ${w}) rotate(${g})"/>`}
 if(n==='txt'||n==='txtd')return `<g transform="translate(${x} ${y})">${lab(a.slice(3).join(' '),0,+a[2]||16,n==='txtd'?'#2a1446':'#fff')}</g>`;
 if(n==='caix')return `<g transform="translate(${x} ${y})"><rect x="-29" y="-19" width="58" height="38" fill="${a[3]==1?'#6b3fa0':'#fff'}" ${Z}/>${lab(a[2],1,18,a[3]==1?'#fff':'#2a1446')}</g>`;
 if(n==='al')return al(x,y,a[2]);
 if(n==='dos')return `<g transform="translate(${x} ${y})"><rect x="-19" y="-44" width="38" height="88" fill="${a[4]==1?'#ffe14d':'#fff'}" ${Z}/></g>`+al(x,y-20,a[2])+al(x,y+20,a[3]);
 if(n==='seq')return `<g transform="translate(${x} ${y})">${H.seq(a[2],+a[3])}</g>`;
 if(n==='grup')return `<g transform="translate(${x} ${y})">${H.grup(+a[2],a[3])}</g>`;
 return H[n]?`<g transform="translate(${x} ${y}) scale(${+a[2]||1})">${H[n](a[3])}</g>`:''}).join('');
export const BG={pal:'#fff0f4',fos:'#2a1446',groc:'#fff3b0'};
// Paraules de les fitxes que no són dins de H
export const ESPECIALS=['lin','txt','txtd','caix','al','dos'];
export const slug=w=>norm(w).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// Icones de «Cert o fals?»: [color del cercle, dibuix de 160 x 160]. Totes són a dades/dibuixos.json
export const MITES={},icona=m=>{const d=MITES[m.dibuix];return d?`<svg class="ico" viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="80" fill="${d[0]}"/>${d[1]}</svg>`:''};
export const afegeix=x=>{Object.assign(D,x.noticies);Object.assign(MITES,x.mites);for(const [n,s] of Object.entries(x.formes||{}))H[n]=()=>s};
