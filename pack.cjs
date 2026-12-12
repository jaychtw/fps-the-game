// One portable HTML file, generated directly from the local sources.
const fs=require('node:fs'),path=require('node:path');
function read(file){return fs.readFileSync(path.join(__dirname,file),'utf8')}
const src=read('index.html');
const html=src.replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
 const body=read(file);
 if(/<\/script/i.test(body))throw Error('Unexpected closing script tag in '+file);
 const license=file==='vendor/three.min.js'?'/*\n'+read('vendor/THREE-LICENSE.txt')+'\n*/\n':'';
 return '<script>\n'+license+body+'\n</script>'
});
fs.writeFileSync(process.argv[2]||'Black-Tide-2.html',html);
