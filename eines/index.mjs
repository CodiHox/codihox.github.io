// Refà dades/index.json i dades/cerca.json a partir de les edicions i les fitxes. No s'editen mai a mà.
import {ferIndex,ferCerca,desa,json} from './lib.mjs';
desa('dades/index.json',json(ferIndex()));desa('dades/cerca.json',json(ferCerca()));
console.log('Índex i cerca refets.');
