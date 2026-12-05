import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=file=>readFile(path.join(root,file),'utf8');
let css=await read('src/style.css');
for(const [,asset] of [...css.matchAll(/url\(\.\.\/(assets\/fonts\/[\w.-]+)\)/g)]){
  const bytes=await readFile(path.join(root,asset));
  css=css.replace('../'+asset,'data:font/ttf;base64,'+bytes.toString('base64'));
}
const counterArt=(await readFile(path.join(root,'assets/art/lime-counter.webp'))).toString('base64');
css=css.replace('../assets/art/lime-counter.webp','data:image/webp;base64,'+counterArt);
const sfx=Object.fromEntries(await Promise.all(['ice','shake'].map(async name=>[name,(await readFile(path.join(root,'assets/sfx',name+'.mp3'))).toString('base64')])));
const code=[];
for(const file of ['engine','levels','campaign','art','street','sound','app']){
  code.push((await read('src/'+file+'.mjs')).replace('/* AUDIO_SAMPLES */ {}',JSON.stringify(sfx)).replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,''));
}
const licenses=await Promise.all(['Barlow','Barlow-Condensed'].map(f=>read('assets/fonts/'+f+'-LICENSE.txt')));
const html=(await read('src/page.html')).replace('<!-- STYLE -->',()=>'<style>'+css+'</style>').replace('<!-- SCRIPT -->',()=>'<script type="text/plain" id="font-licenses">'+licenses.join('\n')+'</script>\n<script>\n(()=>{\n'+code.join('\n')+'\n})();\n</script>');
await mkdir(path.join(root,'dist'),{recursive:true});
await writeFile(path.join(root,'dist/index.html'),html);
console.log('Built dist/index.html ('+Buffer.byteLength(html)+' bytes), with embedded artwork, fonts, and sound.');
