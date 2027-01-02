// Deterministic offline Canvas capture. No running game state is modified.
// Run at repository root: node tools/pixel-film/render.cjs [--app path] [--review]
const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');const {once}=require('node:events');
const {chromium}=require('playwright-core');
const argv=process.argv.slice(2),at=argv.indexOf('--app');
const app=at<0?path.resolve(__dirname,'../..'):path.resolve(argv[at+1]);
const folder=__dirname,review=argv.includes('--review');
const out=path.join(folder,'renders');
(async()=>{
 await fs.mkdir(out,{recursive:true});const browser=await chromium.launch({args:['--no-sandbox']});
 try {
 const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 page.on('console',m=>console.error('browser:',m.text()));page.on('requestfailed',r=>console.error('requestfailed',r.url(),r.failure()));
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());const name=decodeURIComponent(u.pathname);
  if(u.origin!=='http://film.test'||name.includes('..'))return route.abort();
  const file=name.startsWith('/tools/pixel-film/')?path.join(folder,name.slice('/tools/pixel-film/'.length)):path.join(app,name.slice(1));
  const ext=path.extname(file),type={'.html':'text/html','.js':'text/javascript','.ttf':'font/ttf'}[ext];
  if(!type)return route.abort();
  try {await route.fulfill({path:file,contentType:type});}
  catch(error){console.error('Failed local module',file,error.message);await route.abort();}
 });
 await page.goto('http://film.test/tools/pixel-film/view.html');
 const moduleStatus=await page.evaluate(async()=>{try{await import('./film.js');return 'module ready'}catch(error){return error.stack||String(error)}});
 console.log(moduleStatus);
 await page.evaluate(()=>document.fonts.ready);
 try {await page.waitForFunction(()=>typeof renderFrame==='function',null,{timeout:5000});}
 catch(error){console.error(await page.content());throw error;}
 async function png(t,cat){return Buffer.from(await page.evaluate(({t,cat})=>{renderFrame(t,cat);return document.querySelector('canvas').toDataURL('image/png').split(',')[1]},{t,cat}),'base64')}
 const isolated=await png(12.68,false);await png(21.1,true);assert.deepEqual(await png(12.68,false),isolated);
 console.log('Frame isolation: identical after rendering another animal/scene');
 for(const cat of [false,true]){
  const animal=cat?'cat':'dog';
  for(let shot=0;shot<6;shot++)for(const [index,t] of [.45,1.35,2.35,3.45].entries()){
   await fs.writeFile(path.join(out,animal+'-review-'+shot+'-'+index+'.png'),await png(shot*3.75+t,cat));
  }
  if(argv.includes('--audit')){
   // Dense sequence strips expose foot sliding, hand contacts and cuts;
   // sparse scene contact sheets alone cannot review an animation.
   const moments={run:[.8,.9,1,1.1,1.2,1.3,1.4,1.5],
    dinner:[3.75,3.88,3.96,4.12,4.34,4.55,4.80,5.05],
    button:[8.88,8.98,9.05,9.10,9.18,9.28,9.48,9.62],
    theft:[12.25,12.40,12.55,12.68,12.88,13.15,13.45,13.85],
    dodge:[15.50,15.66,15.83,16,16.16,16.33,16.5,16.66],
    leap:[19.17,19.25,19.42,19.62,19.85,20.05,20.25,20.37]};
   for(const [name,times]of Object.entries(moments))for(const [i,t]of times.entries())
    await fs.writeFile(path.join(out,animal+'-audit-'+name+'-'+i+'.png'),await png(t,cat));
  }
  if(review)continue;
  // Each take is small and independently replaceable. FFV1 preserves every
  // exact RGB pixel before the two delivery codecs are generated.
  const encoder=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','24','-i','pipe:0','-an','-c:v','ffv1','-pix_fmt','bgr0','-threads','2',path.join(out,animal+'.mkv')],{stdio:['pipe','inherit','inherit']});
  const done=once(encoder,'close');
  try {
   for(let frame=0;frame<540;frame++){
    const bytes=await png(frame/24,cat);
    if(!encoder.stdin.write(bytes))await once(encoder.stdin,'drain');
    if(frame%90===89)console.log(animal,'shot',Math.floor(frame/90)+1,'captured');
   }
   encoder.stdin.end();const [code]=await done;assert.equal(code,0,'FFmpeg capture failed');
  }catch(error){encoder.kill('SIGTERM');throw error}
 }
 assert.deepEqual(errors,[]);console.log(review?'Review passed: 48 native images, both animals':'Pixel film capture passed; native 640x360 / 24 fps / 540 frames per animal');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
