import {copyFile,mkdir} from 'node:fs/promises';
const out=new URL('../public/ocr/',import.meta.url);await mkdir(out,{recursive:true});
for(const [path,name] of [
 ['tesseract.js/dist/worker.min.js','worker.min.js'],['tesseract.js/dist/worker.min.js.LICENSE.txt','worker.min.js.LICENSE.txt'],
 ['tesseract.js/LICENSE.md','tesseract-LICENSE.md'],['tesseract.js-core/LICENSE','core-LICENSE.txt'],
 ['tesseract.js-core/tesseract-core-lstm.wasm.js','tesseract-core-lstm.wasm.js'],
 ['@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz','eng.traineddata.gz'],
 ['@tesseract.js-data/eng/package.json','language-package.json']]){
 await copyFile(new URL('../node_modules/'+path,import.meta.url),new URL(name,out));
}
