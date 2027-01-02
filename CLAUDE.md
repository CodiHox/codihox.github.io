# Codi Hox: normes del repositori

Web en català amb notícies científiques per a 3r d'ESO. GitHub Pages publica tot el que hi ha a la branca `main`: **el que arriba a `main` ho veuen els alumnes.** Una edició pendent d'acceptar viu en una branca `claude/edicio-AAAA-MM-DD`.

**Primer es veu a Claude, després es publica.** Cap canvi que es vegi al web (una edició, una correcció, el disseny, el joc) no va a `main` fins que en David n'ha obert la vista prèvia privada a Claude i l'ha acceptada. Es fa amb `eines/empaqueta.mjs` i s'ensenya com a pàgina privada, amb una línia que digui què ha canviat. Els canvis que no es veuen al web (normes i eines) no en necessiten.

- Què ha de dir cada edició, el to i els límits: les instruccions del projecte «Codi Hox».
- Quines fonts es fan servir i com es verifiquen: `PROTOCOL.md`.
- Els passos de cada setmana: `TASCA-SETMANAL.md`.
- Aquest fitxer: com s'escriuen les dades i com es comproven.

## Fitxers

| Fitxer | Què és | Qui el canvia |
|---|---|---|
| `dades/edicions/AAAA-MM-DD.json` | Una edició. La data és la del dilluns en què es publica | S'escriu un cop. No es toca més |
| `dades/fitxes/paraula.json` | Una fitxa del glossari. Nom en minúscules, sense accents i amb guions | S'escriu un cop. No es toca més |
| `dades/joc.json` | Paraules del joc i calendari | Tu afegeixes paraules al final. El calendari el fa `eines/joc.mjs` |
| `dades/jocs.json` | «Connexions» i «Ordena el procés», i el calendari | Tu afegeixes jocs al final de cada llista. El calendari el fa `eines/joc.mjs` |
| `dades/aula.json` | Les paraules de «ARN missatger», el joc per equips | Només si el professor ho demana |
| `dades/xifres.json` | Les preguntes d'«Ull clínic», l'altre joc per equips | Només si el professor ho demana |
| `dades/dibuixos.json` | Dibuixos i formes nous | Només s'hi afegeix |
| `dades/sinapsi.json`, `logos/` | L'apartat Sinapsi: canals, pòdcasts, llibres, articles i revistes, amb els seus logos i portades | Només si el professor ho demana |
| `dades/index.json`, `dades/cerca.json` | Resum i cerca | **Mai a mà.** Els fa `eines/index.mjs` |
| `revisio/AAAA-MM-DD.json` | Full de revisió de cada edició | S'escriu un cop |
| `revisio/enllacos.json` | Quan es va obrir cada enllaç per última vegada i què hi sortia | **Mai a mà.** El fa `eines/enllacos.mjs` |
| `configuracio.json` | Adreça del web, tipus de publicació i pauses | Només si el professor ho demana |
| `icona.svg`, `icona.png`, `icona-mobil.png` | El logo de la pestanya del navegador i de la pantalla d'inici del mòbil | Només si el professor ho demana |
| `index.html`, `web.js`, `dibuixos.js`, `eines/` | El disseny i el codi | Només si el professor ho demana |

Una edició setmanal només toca `dades/` i `revisio/`. Els enllaços `#n-AAAA-MM-DD-1`, `#debat-AAAA-MM-DD` i `#paraula-nom` surten del nom dels fitxers i de l'ordre de les notícies: no canviïs cap de les dues coses en una edició publicada.

**Pàgines que surten soles.** El web les fa a partir de les dades. No cal fer res cada setmana. Els números són a `web.js`.
- Notícies: 4 setmanes per pàgina (`#noticies`, `#noticies-2`...). A partir de 5 surten els números i el botó «Notícies anteriors». Els blocs i el cercador busquen a totes les setmanes, amb un màxim de 24 notícies per pàgina. Ho va demanar en David. Sempre hi ha **dues notícies per fila**, també al mòbil. Les de la mateixa setmana van **juntes**. Si a una setmana en sobra una, va al costat de la que sobra de la setmana següent, cada columna amb la seva data. Si a la següent no en sobra cap, la primera ocupa tot l'ample i les altres van en parelles: no hi ha d'haver forats.
- Debat: a la franja rosa hi ha els tres últims, a part del de la setmana. A partir de 5 debats en total surt el botó «Debats anteriors» (`#debats`), amb 12 per pàgina (`#debats-2`).
- Jocs anteriors (`#jocs-anteriors`): els jocs de cada setmana passada, amb 12 setmanes per pàgina. Surten del calendari de `joc.json` i `jocs.json`, i s'obren amb `#joc-AAAA-MM-DD`, `#connexions-AAAA-MM-DD` i `#ordena-AAAA-MM-DD`. Per això **no s'esborra mai cap joc, cap paraula ni cap setmana del calendari**. La setmana del 21 de desembre de 2026 surt amb la data del 27, la de la primera edició: ho va demanar en David.
- Glossari: fins a 50 paraules surt sencer. A partir de 51, una pàgina per lletra (`#glossari-c`). Només surten les lletres que tenen alguna paraula: no n'afegeixis cap per omplir-les.

## Edició

```
{"id":"2027-01-04", "data":"4 de gener de 2027",
 "mite":   {"frase", "cert": true o false, "dibuix", "text":[paràgrafs], "fonts"},
 "dilema": {"titol", "text":[paràgrafs], "favor":[2-4], "contra":[2-4], "preguntes":[2-4], "fonts"},
 "noticies":[{"tema", "titol", "entrada", "dibuix",
   "context":[["subtítol",["paràgraf"]]],   3 o 4 apartats
   "pausa",                                 una pregunta
   "noticia":[["subtítol",["paràgraf"]]],   uns 4 apartats
   "importa", "prova":[0-3], "compte", "preguntes":[2],
   "glossari":[["Paraula","definició curta"]],   de 3 a 5
   "fonts":[["títol","https://..."]]}]}
```

- `tema`: el nom exacte del bloc. Són Cèl·lula i genètica, El cos per dins, Defenses i infeccions, Viure amb salut, Ciència amb lupa.
- `dibuix` del mite: la icona de «Cert o fals?». **Cada mite en porta una de pròpia**, que tingui a veure amb la frase. Com es fa: apartat «Icona del mite».
- `prova`: 0 ordinador, 1 cèl·lules, 2 animals, 3 persones. `compte`: els límits de l'estudi.
- `fonts`: la primera és l'estudi original, amb l'enllaç a la fitxa de PubMed i el DOI escrit al text: `["Estudi original a PubMed, Science (en anglès). DOI 10.1126/...","https://pubmed.ncbi.nlm.nih.gov/NÚMERO/"]`. No enllacis `doi.org`: porta a webs de revistes que sovint no s'obren. Si l'estudi és sencer a PubMed Central, afegeix-hi l'enllaç. Com a mínim n'hi ha una altra de divulgativa o institucional.
- De 800 a 1.100 paraules, comptant entradeta, context, pausa, notícia, importa i compte.
- Text net: sense HTML ni Markdown. Cometes «així».

## Fitxa

```
{"paraula":"Plasmidi",
 "d":[["pal","bac 120 80 1.5 v;pla 160 92 .7 g","Peu del dibuix."], ...],   3 dibuixos
 "e":[["Què és",["paràgraf"]], ...],                                          3 apartats, 120-170 paraules en total
 "v":["Títol de l'article","https://ca.wikipedia.org/wiki/..."],
 "r":["Paraules relacionades que ja tenen fitxa"]}
```

- La paraula s'escriu igual que a la notícia, majúscules incloses.
- Dibuix: `[fons, formes, peu]`. Fons `pal`, `fos` o `groc`. El llenç fa 240 x 160.
- Cada forma és `nom x y mida opció`, separades per `;`. Les que hi ha surten amb `node eines/estat.mjs`, i el codi és a `dibuixos.js`.
- Colors (opció): `v` lila, `r` rosa, `g` groc, `d` fosc, `t` verd, `x` gris, `w` blanc, `m` vermell, `l` lila clar.
- Especials: `lin x y x2 y2` (fletxa), `txt x y mida text` (blanc) i `txtd` (fosc), `caix x y text 0|1`. El text no pot portar `;`.
- Forma nova: `dades/dibuixos.json`, `"formes":{"nom":"<path .../>"}`, dibuixada al voltant del punt 0,0. Dibuix nou de notícia: `"noticies":{"nom":["#color de fons","<g>...</g>"]}`, en 320 x 180. Només formes SVG bàsiques, amb els colors del web.

## Icona del mite

En David vol que cada «Cert o fals?» porti una icona que hi tingui a veure. Surt a la portada i a la pàgina del debat, on l'ordre és sempre icona, frase i «Cert / Fals» d'esquerra a dreta, amb l'explicació a sota quan l'alumne tria (al mòbil, els botons van sota la frase). Això ho fa el web sol. Se'n fa una de nova per a cada mite, a `dades/dibuixos.json`:

```
"mites":{"nom":["#color del cercle","<g>...</g>"]}
```

- El llenç fa 160 x 160. El web hi posa el cercle de color al darrere, sobre un fons lila `#6b3fa0`: el cercle ha de ser clar (groc `#ffe14d`, rosa `#f7a9bf`...).
- **No pot donar cap pista de si és cert o fals.** Dibuixa el tema de la frase (un cervell, una persona amb grip), sense creus, marques de correcte, colors de bé i malament ni res que surti a l'explicació.
- Una o dues coses grans, amb línia fosca `#2a1446` de gruix 5: a la portada es veu molt petita. Només formes SVG bàsiques. Els textos no hi van: una xifra curta es dibuixa amb línies, com a `cervell`.
- Mateixos límits que la resta de dibuixos: res de mètodes, cossos ni pesos en temes delicats.

## El dilema

Ho va demanar en David i val per a totes les edicions, també les antigues. El web ho fa sol: no cal posar res a les dades.

- **Sempre en groc** (`#ffe14d`), a la portada i a la pàgina del debat, també en mode fosc. Els arguments van en capses blanques.
- **Ocupa tot l'ample.** A l'ordinador, tres files de dues meitats: títol i text, a favor i en contra, preguntes i fonts. Al mòbil, tot seguit.
- **Sempre la mateixa icona:** una balança amb l'ADN al mig, amb els dos plats a la mateixa altura perquè no afavoreixi cap resposta. És `DILEMA`, a `dibuixos.js`. No se'n fa cap de nova per a cada dilema, a diferència dels mites.
- `prova-web.mjs` avisa si es perd el groc o la icona.

## Sinapsi

`dades/sinapsi.json` té cinc llistes. L'ordre és el que es veu al web.

```
"creadors": {"nom","logo","dibuix","intro":[paràgrafs],"video":{"id","mini","titol","que","data","lloc":"youtube"|"3cat","web"},"boto","canal"}
"podcasts", "llibres", "articles" i "revistes": {"nom","logo","fitxa","intro":[paràgrafs],"enllacos":[["text del botó","https://..."]]}
```

- El vídeo no es carrega fins que l'alumne el toca. No hi posis res que connecti abans amb YouTube, 3Cat o un altre servei.
- `mini` és la miniatura original del vídeo, desada a `logos/`. Sense `mini`, surt el dibuix.
- Si un canal necessita més d'un botó, en lloc de `boto` i `canal` porta `enllacos`, com els pòdcasts.
- A `articles`, la foto de cada persona ha de tenir llicència lliure (Wikimedia Commons, SINC) i es desa a `logos/`. `foto` porta `autor`, `web`, `llicencia` i `url` de la llicència. L'autor i la llicència surten en petit sota la foto. La majoria de llicències hi obliguen: no ho treguis. Els enllaços van a la pàgina que recull els seus articles a cada mitjà.
- `logos/` és l'única excepció a la norma de no fer servir imatges d'internet, demanada pel professor: logos, portades, miniatures i retrats per identificar cada recomanació, desats aquí i mai enllaçats a fora.
- Aquest apartat l'actualitza en David quan vol. No entra a la tasca setmanal i `enllacos.mjs` no en revisa els enllaços: obre'ls a mà quan en canviïs cap.

## Textos justificats

En David vol que aquests textos estiguin **sempre justificats, també al mòbil**: el títol i el resum de les targetes de notícies (portada i «Notícies»), tot el text de dins de les notícies obertes (entradeta, context, pregunta, notícia, preguntes i paraules clau), el mite i el dilema, el glossari i les seves fitxes (menys els peus dels dibuixos: la columna és massa estreta i hi queden forats), tots els textos d'«El projecte» i les regles del joc. La regla és al principi d'`index.html`, `prova-web.mjs` avisa si es perd, i les edicions noves la segueixen soles. Si afegeixes un text en un d'aquests llocs, comprova que també hi entri.

- `sil()`, a `web.js`, marca on es pot partir cada paraula perquè no quedin forats entre paraules. Ho fa en obrir el web: no posis guions a les dades. Els títols no es parteixen.
- Només Sinapsi va justificada a l'ordinador i sense justificar al mòbil dret, perquè en David ho va triar així. No ho canviïs si no ho demana.

## Portada simètrica

Ho va demanar en David: **només una notícia en gran**, la primera, a dalt i a tot l'ample, i la resta de la mateixa mida. Si l'última fila no és plena, va **centrada**, perquè dreta i esquerra quedin iguals. A l'ordinador, files de tres (amb sis notícies: la gran, tres i dues de centrades); a la tauleta, files de dues; al mòbil, una sota l'altra. El web ho fa sol amb qualsevol nombre de notícies. La regla és a `index.html` (`#port`) i `prova-web.mjs` avisa si es perd. En David ja ha descartat dues alternatives: una fila de dues més grans, i la gran a l'esquerra amb les altres al voltant.

## Full de revisió

```
{"id":"2027-01-04",
 "noticies":[{"titol", "doi", "llegit":"estudi" | "resum" | "nota",
   "llegit_a":"https://...", "segona_font":"https://...",
   "xifres":[{"text":"82,6 %","diu":"frase curta de la font","font":"https://..."}],
   "context":[{"diu","font"}], "interessos", "dubtes" (només si n'hi ha)}],
 "revisar_primer":["Què convé que el professor miri primer"]}
```

Mateix ordre que les notícies. Hi va cada xifra de la notícia, també les escrites en lletra («un terç»), que el programa no pot detectar. Què va a cada camp és a l'apartat 4 de `PROTOCOL.md`.

## Jocs

`#jocs` té tres capses, com Sinapsi, una per joc: `#joc` (Paraules de la setmana), `#connexions` i `#ordena`. A sobre hi ha la frase dels gens Hox amb el dibuix de la mosca (el mateix que surt a la portada, a la capsa «Jocs») i, a cada capsa, una línia que explica el joc. Dins de cada joc hi ha un menú per anar als altres dos. Ho va demanar en David: no ho treguis. Tots canvien sols cada dilluns.

**En acabar, sempre dos botons de costat:** «Copia el resultat» i «Reinicia el joc», que buida la partida que es veu i la torna a començar. A «Paraules» reinicia només la paraula que es veu, no les altres cinc. Ho va demanar en David per a tots els jocs, també els que es facin més endavant: van dins de `class="fib"` a `index.html`, amb `reinicia()` a `web.js`, i `prova-web.mjs` avisa si falten. Si fas un joc nou, afegeix-l'hi també a la prova.

### Connexions i Ordena el procés

A `dades/jocs.json`. A cada edició **s'afegeixen un Connexions i un «Ordena el procés»**, al final de cada llista, perquè no s'acabin mai. Si cap notícia explica un procés amb passos clars, fes-ne un del temari d'institut. No repeteixis cap procés ni cap Connexions: els que hi ha surten amb `estat.mjs`. La reserva cobreix les setmanes sense edició i, si s'esgota, el web torna a posar el joc que fa més temps que no surt.

```
"connexions": {"id":"nom-curt","ed":"AAAA-MM-DD","grups":[["nom del grup",["paraula", x4],"explicació"], x4],"mes":["text","#adreça-interna"]}
"ordena":     {"id":"nom-curt","ed":"AAAA-MM-DD","titol","passos":[6 passos, en l'ordre bo],"explica","mes"}
```

- `ed`: la data de l'edició d'on surten. Es juguen la setmana següent, quan ja s'ha llegit la notícia. Sense `ed`, el joc va a la reserva i surt quan toca. `mes` és opcional.
- **Només hi pot haver una solució.** A Connexions, mira les 16 paraules una per una: hi pot haver trampes (una paraula que sembla d'un altre grup), però mai dues maneres de fer els quatre grups. A «Ordena», cap pas pot anar en dos llocs ni passar alhora que un altre.
- **Sempre de nivell d'institut**, també les paraules de la setmana: ho va demanar en David. Res que només s'estudiï a la universitat ni res massa infantil. Qui hi juga fa 3r d'ESO: a cada joc, la majoria de paraules han de ser del seu temari o haver sortit a les notícies, i les més difícils s'expliquen al final. Màxim dues paraules d'11 lletres per casella, i cada pas, 80 lletres. El nom del grup i l'explicació no surten fins que s'encerta o s'acaba.
- A «Ordena», cada pas **s'arrossega i es deixa entre dos altres**, i la resta s'aparta: ho va demanar en David. Amb el dit s'agafa pels puntets o mantenint premut, perquè la pàgina es pugui desplaçar. També es pot tocar un pas i després el lloc on ha d'anar. Els passos en verd no es mouen.
- La vista prèvia porta un selector, que els alumnes no veuen, per repassar tots els jocs i veure'n la solució.
- No canviïs mai un joc de la setmana en curs ni el calendari a mà.

### Jocs a l'aula

Ho va demanar en David: jocs per equips, amb el projector i les tauletes de l'escola. Van en un apartat propi a sota de `#jocs`, i no canvien cada setmana.

- **Cap pantalla es connecta amb una altra** i no es demana cap nom ni cap dada. Si un joc nou ho necessités, cal un servei extern: pregunta-ho abans a en David.
- **Sota el tauler, el més net possible**, a tots dos jocs: ho va demanar en David. El principal, «Engega el temps», «Temps», «Instruccions», «Pantalla completa» i «Partida nova», **sempre a la vista**: en David va descartar un menú «Opcions». «Temps» obre una finestra per canviar-lo o treure'l. «Desfés» i «Corregeix les xifres» només surten quan es poden fer servir, i «Canvia la pregunta» és dins de la capsa groga. Mentre hi ha una finestra oberta, el temps no corre. Al projector no hi surt l'adreça de les tauletes: també ho va demanar ell.
- Quan s'acaba el temps surt **«TEMPS!»** en gran durant uns dos segons (`crida()`, a `web.js`). També ho va demanar en David.
- «ARN missatger»: el nom i el recorregut els va triar en David. A `#jocs` hi ha un sol botó, amb una explicació curta. Porta a `#arn`, amb l'explicació detallada, un enllaç a la fitxa «ARN missatger» del glossari i un sol apartat per triar els equips (dos, tres o quatre), el nivell (3r d'ESO, 4t d'ESO o batxillerat) i el temps de cada torn. La capsa «Guia» (`#guia`), per a la tauleta o el mòbil de cada guia, va **abans de la tria**, perquè no cal triar res per obrir-la: ho va demanar en David. Un cop triats els equips i el nivell, surt «Comença la partida» (`#taula`), que mostra la taula de paraules al projector. El número de la partida té cinc xifres: la primera és el nivell (3, 3r d'ESO; 4, 4t d'ESO; 5, batxillerat) i la segona, el nombre d'equips. Fa sortir el mateix tauler a totes les pantalles (`taulerA()`, a `web.js`). Si canvies com es reparteixen les paraules, ha de donar el mateix a tot arreu.
- Sempre són 25 paraules. Amb dos equips, 9 i 8; amb tres, 7, 6 i 6; amb quatre, 6, 5, 5 i 5. Comença qui en té una més. Qui destapa el virus queda fora, i si només queda un equip, guanya.
- Perquè sigui dinàmic, en David vol **dues paraules encertades per torn com a màxim** (`MAXT`) i **un compte enrere** (`TEMPS`). En tots dos casos el torn passa sol, però **l'equip següent no comença fins que prem «Comença l'equip...»**, perquè no vagi tot seguit: ho va demanar en David. Mentrestant no es pot destapar cap paraula. El temps comença aturat, es pot aturar i es pot treure. Cada grup **tria quant dura el torn**, a `#arn` o durant la partida: de 15 segons a 5 minuts, de 15 en 15 segons. També es pot triar jugar sense temps. Si no es toca, **30 segons**, com a «Ull clínic»: ho va demanar en David. Canviar-lo també canvia el torn que es juga, però no l'acaba de cop.
- El botó **«Instruccions»** obre una finestra (`#ains`) amb un resum de com es juga i de com dona la pista el guia. Mentre és oberta, el temps no corre. Si canvies una regla, canvia-la als tres llocs: a `#arn`, a `#ains` i a `#guia`.
- **Els exemples** de `#arn` (la pantalla del guia i la del projector) i de `#guia` (pistes bones i dolentes) els va demanar en David. El de `#arn` va en un desplegable tancat. No són fotos: els dibuixa `web.js` amb el mateix estil que el joc, sempre amb el mateix tauler inventat i la pista «Sang, 2» per «Cor» i «Vena». Si canvies el disseny del joc, mira que encara s'hi assemblin.
- Les paraules són a `dades/aula.json`, repartides pels cinc blocs: `"bloc":[["Paraula","definició"]]`. Amb un `4` al final (`["Al·lel","...",4]`) són de 4t d'ESO (genètica, evolució i alguna de massa difícil per a 3r) i amb un `5`, de batxillerat. Cada nivell fa servir les seves i les dels anteriors, mai les d'un de més alt (`DEBLOC` i `PROPIES`, a `web.js`). A cada bloc n'hi ha d'haver almenys 30 per a 3r. En David vol que siguin **de la temàtica del web i del currículum de Catalunya** (Decret 175/2022 per a l'ESO i Decret 171/2022 per a batxillerat), en tres nivells. Són a part de «Paraules de la setmana»: canviar una llista no canvia l'altra. **No cal afegir-n'hi a cada edició.** No hi poden anar «virus», que és la casella que fa perdre, ni paraules que puguin incomodar algú davant de la classe. `comprova.mjs` les revisa.
- El projector no pot ensenyar mai el mapa abans d'acabar. `prova-web.mjs` ho comprova i juga sencera cada versió, amb el projector i la tauleta.

### Ull clínic

El segon joc de «Jocs a l'aula». Ho va demanar en David: una pregunta que es respon amb un número, i **guanya punts qui s'hi acosta més**. A `#ull` hi ha l'explicació i la tria d'equips, nivell i temps, i a `#xifres`, la partida. A `#pissarra`, la tauleta de cada equip fa de pissarra: trien el color, escriuen la xifra, surt ben gran i l'ensenyen tots alhora. Algú la copia a l'ordinador. També es pot fer amb un paper.

- Vuit preguntes per partida, si no es toca. En David vol que **es pugui triar quantes**, a `#ull` i durant la partida (finestra «Temps i preguntes»): de 3 a 20. En canviar-ho no es perd cap pregunta jugada. 3 punts a qui s'hi acosta més, 1 al segon si són tres equips o més, i 2 de propina a qui la clava (10 % o menys; als anys, dos anys o menys). Si empaten, tots cobren igual. Ho fa `puntua()`, a `web.js`.
- A partir de 10.000 (`GRAN`), compta **quantes vegades** se n'allunyen i no la resta. Amb la resta, a «quantes cèl·lules té el cos» guanyaria qui digués 1 abans que qui digués el triple.
- Les preguntes són a `dades/xifres.json`, repartides pels cinc blocs: `{"id","q":"Quants...?","x":valor,"r":[mínim,màxim],"u":"unitat","n":4 o 5,"est":1,"diu":"explicació","f":["font","https://..."]}`. `r`, `n` i `est` són opcionals: `r`, si la font dona un interval; `n`, si és de 4t (4) o de batxillerat (5); `est`, si és una estimació, i llavors el joc ho diu. `u` és `any`, `%` o `de cada 100` quan toca.
- **Cada xifra ha de sortir de la font enllaçada.** Res de pesos, calories ni dietes. Les dades que canvien cada any porten l'any a la pregunta.
- El temps va com a «ARN missatger»: es tria a `#ull` o durant la partida, també «Sense temps». Si no es toca, **30 segons**, que és el que vol en David, i es pot baixar fins a 15. «Comença la partida» continua la que hi havia a mitges i, si ja s'havia acabat, en fa una de nova.
- La pissarra **no envia res**: només recorda el color de l'equip en aquell aparell. En David ho va triar així el 2 de gener de 2027, en lloc d'un servei extern que passés les xifres soles. No l'hi connectis si no ho demana. Les unitats (mil, milions, bilions) han de ser les mateixes que al projector (`MULT`), perquè es copiïn igual.
- Les regles només s'escriuen a `#ull`: la finestra «Instruccions» les copia. No es repeteix cap pregunta en aquell aparell fins que han sortit totes. `prova-web.mjs` en juga partides senceres i calcula els punts a part.
- La vista prèvia porta a sota de `#ull` la llista de totes les preguntes, que els alumnes no veuen.

### Paraules de la setmana

A `dades/joc.json`. Afegeix al final de `paraules`: `["paraula","definició","AAAA-MM-DD"]`, amb la data de l'edició. De 5 a 8 lletres, sense ç, l·l, espais ni guions. La definició no pot contenir la paraula. Màxim 3 per edició: surten la setmana següent, quan els alumnes ja han llegit la notícia. No canviïs mai l'ordre ni les setmanes a mà.

## Eines

```
node eines/estat.mjs                     què hi ha publicat i què toca fer
node eines/joc.mjs AAAA-MM-DD            reparteix les paraules i els jocs per setmanes
node eines/index.mjs                     refà l'índex, la cerca i el segell del codi
node eines/comprova.mjs AAAA-MM-DD       revisa les dades
node eines/prova-web.mjs AAAA-MM-DD DIR  obre el web en mòbil i ordinador i en desa captures a DIR
node eines/prova-web.mjs AAAA-MM-DD --public   el mateix, amb el web ja publicat
node eines/enllacos.mjs AAAA-MM-DD       obre els enllaços i mira si algun estudi s'ha retirat (--tots, tot el web; --xifres, les fonts d'«Ull clínic»)
node eines/enllacos.mjs --vist ADREÇA "què hi surt" [DATA]   apunta un enllaç que has obert amb WebFetch
node eines/empaqueta.mjs SORTIDA AAAA-MM-DD   vista prèvia en un sol fitxer
```

**El segell.** `index.html` demana `web.js?v=...` i `web.js` demana `dibuixos.js?v=...`. El número surt del contingut i el posa `index.mjs`: executa'l sempre que canviïs `web.js` o `dibuixos.js`. Sense això, qui ja havia obert el web pot veure la pàgina nova amb el codi antic durant uns minuts.

**Cap enllaç trencat.** `comprova.mjs` no deixa passar cap edició si algun enllaç, també els de les fitxes, no s'ha obert durant l'última setmana. Que un lloc bloquegi els programes no vol dir ni que funcioni ni que no: obre'l amb una altra eina i llegeix què hi surt. `--vist` només és per a pàgines que has vist de debò. Si WebFetch diu «stored copy», és una còpia: apunta-la amb la data que diu (`retrieved_at`) i, si no en diu cap, no l'apuntis.

`comprova.mjs` separa els **errors** (no es pot publicar), els **avisos** (mira-ho i decideix) i el que s'ha de dir al professor. Si dona un error, corregeix el text. No canviïs l'eina perquè passi.

Per corregir una edició ja publicada, amb permís del professor: fes el canvi, executa `index.mjs` i després `comprova.mjs AAAA-MM-DD --correccio`. Si el canvi és de disseny, `--disseny`.
