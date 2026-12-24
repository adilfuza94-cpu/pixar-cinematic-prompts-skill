const {chromium}=require('playwright');const fs=require('fs');
const out=process.argv[2],dur=+process.argv[3],fps=30;
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/anim.html');
const n=Math.round(dur*fps);
for(let i=0;i<n;i++){await p.evaluate(t=>render(t),i/fps);await p.screenshot({path:`${out}/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:92})}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
