# Protocol de fonts i revisió

Quines fonts es fan servir a Codi Hox i com es comprova que cada notícia és certa. Se segueix cada setmana, en aquest ordre. Els passos generals són a `TASCA-SETMANAL.md` i el format de les dades, a `CLAUDE.md`.

La regla que mana sobre les altres: **la notícia explica l'estudi, no la nota de premsa.** Si no es poden comprovar les dades, no es publica.

## 1. On es busca

### Per trobar notícies

| Font | Llengua | Per a què va bé | Com s'obre |
|---|---|---|---|
| [Agència SINC](https://www.agenciasinc.es) | castellà | La primera que cal mirar. Molta recerca d'aquí, ben explicada, sovint amb opinions d'experts de fora | `agenciasinc.es/articulos-del-dia/DD-MM-AA`, un dia darrere l'altre |
| [Clínic Barcelona-IDIBAPS](https://www.clinicbarcelona.org/ca/noticies) | català | Salut, infeccions, càncer, cervell | WebFetch |
| [Institut de Recerca Sant Pau](https://recercasantpau.cat/en/tipus-actualitat/news) | anglès | Salut i estudis amb pacients | WebFetch |
| [CRG](https://www.crg.eu/en/news) | anglès | Genètica i cèl·lules | WebFetch |
| [IRB Barcelona](https://www.irbbarcelona.org/en/news) | anglès | Càncer, envelliment, cèl·lules | WebFetch |
| [Institut de Ciències del Mar](https://icm.csic.es/en/news) | anglès | Animals i evolució | WebFetch |
| [EurekAlert](https://www.eurekalert.org) | anglès | Notes de premsa de tot el món | Cerca web amb `site:eurekalert.org`. La seva llista de novetats surt antiga |

### Per comprovar l'estudi

| Font | Què dona |
|---|---|
| Web de la revista | L'estudi sencer, si és d'accés obert |
| [PubMed Central](https://pmc.ncbi.nlm.nih.gov) | Estudis sencers gratuïts |
| [PubMed](https://pubmed.ncbi.nlm.nih.gov) | El resum oficial, els conflictes d'interès i si l'estudi s'ha retirat |
| `api.crossref.org/works/DOI` | Que el DOI existeix, el títol i la data |
| `api.semanticscholar.org/graph/v1/paper/DOI:…?fields=title,abstract,externalIds` | El número de PubMed i, de vegades, el resum. Pot ser una versió antiga: no n'hi ha prou |

### Per al context, els mites i els dilemes

- **En català:** UOC, UAB, Govern de les Illes Balears (salut), BOE en català (lleis), Viquipèdia (només per a «Vols saber-ne més?», mai com a font d'una dada).
- **En anglès:** StatPearls, BrainFacts, Institut McGovern del MIT, Museu d'Història Natural de Londres, Premis Nobel, Comissió Europea.
- Tria la font en català si diu el mateix. Si no n'hi ha, castellà, i després anglès, indicant-ho a l'enllaç.

### No serveixen com a font única

Blogs, agregadors (Medical Xpress, ScienceDaily), diaris, xarxes socials, webs que venen productes i textos fets amb IA. Poden donar una pista, però cal arribar a l'estudi.

## 2. Triar

Una notícia és bona si compleix **tot** això:

1. Hi ha un estudi publicat en una revista amb revisió d'experts, amb DOI. No s'accepten prepublicacions (bioRxiv, medRxiv).
2. És dels últims dos mesos.
3. Se'n pot llegir l'estudi sencer o, com a mínim, el resum oficial.
4. Hi ha una segona font institucional o divulgativa.
5. L'entén un alumne de 14 anys amb 3 o 4 apartats de context.
6. No ha sortit abans, ni amb un altre títol. Busca el DOI i el tema a `dades/`.

Prefereix estudis d'accés obert: es poden comprovar sencers. Prioritza els blocs amb menys contingut. Com a màxim, **una** notícia per edició amb només la nota de premsa llegida (`"nota"`), i només si la nota és de la universitat o la revista.

## 3. Llegir l'estudi

Fes-ho **abans** d'escriure i omple el full de revisió mentre llegeixes.

- **Mètodes i resultats, no només el resum.** WebFetch resumeix: demana-li sempre la frase literal, i les taules a part.
- **Les xifres.** De cadascuna, apunta què mesura i **amb què es compara**. Un «40 % menys» no vol dir res fins que saps menys que què. Mira si la diferència pot ser casualitat.
- **Mitjana o mediana.** Si són molt diferents, digues-ho o fes servir la mediana.
- **Quants i com.** Quants participants o animals, si es van repartir a l'atzar i si hi havia grup de comparació.
- **Què va anar malament.** Busca morts, efectes adversos i animals retirats (*death, died, adverse, excluded*). Si n'hi ha, surten a la notícia.
- **Qui hi guanya.** Busca *competing interests*: accions, patents, sous. Si afecten el resultat, surten a «On s'ha provat?».
- **Límits.** Els que diuen els autors (*limitations*), i els que veus tu.
- **Nota i estudi.** Compara'ls. Si no diuen el mateix, mana l'estudi i s'avisa el professor.

Apunta amb honestedat què has pogut llegir: `estudi`, `resum` o `nota`. Una cosa que no has pogut obrir no l'has llegida.

## 4. El full de revisió

A més del que demana `CLAUDE.md`, cada notícia de `revisio/AAAA-MM-DD.json` porta:

| Camp | Què hi va |
|---|---|
| `llegit_a` | Adreça de la pàgina llegida de debò |
| `segona_font` | Adreça de la segona font |
| `context` | `[{"diu","font"}]`, d'on surten les afirmacions del context |
| `interessos` | Conflictes d'interès, o «No se n'han trobat» i on s'ha mirat |
| `dubtes` | Contradiccions entre fonts i coses que no s'han pogut comprovar |

El mite i el dilema també necessiten dues fonts obertes i llegides. Les lleis es comproven al text oficial. La icona del mite no pot revelar si és cert o fals.

## 5. Escriure

- No diguis que A causa B si l'estudi només ha vist que van juntes.
- En animals o cèl·lules, que es vegi ja al títol o a l'entradeta.
- Res de «cura», «revolució», «miracle» ni «els científics han demostrat».
- Els exemples inventats s'avisen dins del text.
- Paraules teves. No tradueixis frases de la font.

## 6. Última lectura

Torna a llegir cada notícia com si fos d'una altra persona i respon:

1. Cada xifra és al full, i vol dir el mateix que a la font?
2. Hi ha alguna frase més segura que l'estudi?
3. Si un alumne només llegís el títol i l'entradeta, s'enduria una idea falsa?
4. S'hi expliquen els límits, els problemes i els interessos?
5. La fitxa de PubMed és la de l'estudi, amb el mateix DOI? Tots els altres enllaços s'obren i porten a la pàgina que diuen?

Un «no» a la 1, la 4 o la 5, o un «sí» a la 2 o la 3, s'ha d'arreglar abans d'ensenyar l'edició.

## 7. Quan no es publica

**Fora la notícia** si l'estudi ha estat retirat, no es pot llegir ni el resum ni una nota oficial, una xifra important no es troba, dues fonts es contradiuen i no se sap per què, o només es pot explicar exagerant.

**Edició més curta** si al cap d'una bona cerca no hi ha sis notícies que compleixin l'apartat 2. És millor publicar-ne tres de bones que sis de fluixes. Si no n'hi ha cap, no hi ha edició. En tots dos casos s'avisa el professor.

## 8. Què ha de mirar primer el professor

Va a `revisar_primer`, del més important al menys, amb una frase que digui què mirar:

1. Salut mental, alimentació, addiccions, sexualitat, mort, violència o patiment d'animals.
2. Notícies on la nota de premsa i l'estudi no diuen el mateix.
3. Notícies amb només el resum o la nota llegits.
4. Estudis amb interessos econòmics o amb molt pocs participants.
5. Afirmacions generals que no tenen una font concreta.

## 9. Si una pàgina no s'obre

- PubMed es llegeix amb `curl`, en dos passos. El primer dona el número i el segon, el resum i els conflictes d'interès:
  - `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&term=DOI`
  - `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&rettype=abstract&retmode=text&id=NÚMERO`
- SINC i la Viquipèdia en català també responen amb `curl`. EurekAlert i els centres de recerca, amb WebFetch.
- cell.com, thelancet.com, nature.com i sciencedirect.com no s'obren amb WebFetch. No vol dir que l'enllaç estigui trencat.
- Per a l'estudi sencer, prova PubMed Central i, si n'hi ha, el navegador integrat.
- Un estudi publicat fa pocs dies pot tenir un DOI que encara no funciona i no ser a PubMed. Deixa'l per a la setmana següent.
- No passis mai cap verificació de «no soc un robot», ni cap pagament.
- WebFetch diu de vegades que un article de la Viquipèdia en català no existeix, i sí que existeix. Comprova-ho amb `curl` abans d'enllaçar l'anglès.
- Si no te'n surts, tria un altre estudi. Si el mantens, escriu `resum` o `nota` i avisa'n el professor.
