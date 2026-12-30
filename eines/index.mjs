// Refà dades/index.json i dades/cerca.json a partir de les edicions i les fitxes, i el segell del codi. No s'editen mai a mà.
import {writeFileSync} from 'node:fs';
import {ferIndex,ferCerca,desa,json,segell,cami} from './lib.mjs';
desa('dades/index.json',json(ferIndex()));desa('dades/cerca.json',json(ferCerca()));
for(const [f,t] of Object.entries(segell()))writeFileSync(cami(f),t);
console.log('Índex, cerca i segell refets.');
