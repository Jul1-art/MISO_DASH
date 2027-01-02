// Run with node tools/capture.cjs (npm ci, Playwright Chromium, FFmpeg with
// libx264 and libvpx-vp9). No game hacks: clicks and keystrokes on the real
// map and course. Render #city directly, without the HTML interface, so clips
// fit both languages. The simulated browser clock makes late frames impossible.
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const formats = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css',
  '.ttf':'font/ttf', '.svg':'image/svg+xml', '.webm':'video/webm', '.mp4':'video/mp4'};

// Times in ms from the first game frame. Reset the browser between takes, so
// wallet upgrades or an already collected postcard cannot change the route.
const takes = [
  // Paris: cross a gap, dash, then jump a second time in mid-air.
  {name:'course', city:12, seed:214, start:3744, duration:5600,
   keys:[[4512,'ArrowUp'], [5616,'KeyD'], [7664,'ArrowUp'], [8032,'ArrowUp']]},
  // Tokyo: enter, take a second ramp, collect the postcard and return up top.
  {name:'building', city:1, seed:4, start:0, duration:4800,
   keys:[[560,'ArrowDown'], [1248,'ArrowDown'], [2048,'ArrowUp'], [3568,'ArrowUp']]},
  // Shanghai: jump the first three gaps to reach the boss, then dodge the
  // ground wave, stay below the barrage, and shoot the exposed cockpit.
  {name:'duel', city:4, seed:1, start:21840, duration:6080,
   keys:[5456,10752,14384,23456,25840,26704].map(t=>[t,'ArrowUp'])}
];

// Pin only the initial map draw in our isolated Playwright page. The title
// runner and the first playable runner each advance the sequence once.
// Subsequent launches (including returns home) keep the normal game logic.
async function prepareReplay(page, firstSeed) {
  assert(Number.isInteger(firstSeed), 'Missing rehearsal seed');
  const stride = 2654435769;
  await page.addInitScript(initial => {
    if (location.origin !== 'http://miso.test') return;
    // Rehearsals start directly in the course, including after a film revision.
    localStorage.setItem('miso.anime.directors.v1','seen');
    const draw = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = array => {
      if (!(array instanceof Uint32Array) || array.length !== 1) return draw(array);
      delete crypto.getRandomValues;
      array[0] = initial;
      return array;
    };
    // Sparkles and other cosmetic particles use a separate stream.
    let seed = 123;
    Math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }, (firstSeed - 2 * stride) >>> 0);
  return offset => (firstSeed + offset * stride) >>> 0;
}
module.exports = { prepareReplay };

async function capture(browser, tmp, {name, city, seed, start, duration, keys}) {
  const page = await browser.newPage({viewport:{width:1024,height:544}});
  const errors = [];
  page.on('pageerror', err=>errors.push(err.message));
  await page.route('**/*', route=>{
    const url = new URL(route.request().url());
    const file = url.pathname.slice(1) || 'index.html';
    const contentType = formats[path.extname(file)];
    if (url.origin !== 'http://miso.test' || !/^[\w.-]+$/.test(file) || !contentType) {
      errors.push(file);
      return route.abort();
    }
    return route.fulfill({path:path.join(root, file), contentType});
  });
  const epoch = Date.UTC(2026,0,1,12);
  await page.clock.install({time:new Date(epoch)});
  await page.clock.pauseAt(new Date(epoch+60000));
  await prepareReplay(page, seed);
  await page.addInitScript(()=>localStorage.setItem('miso.sound','off'));
  await page.goto('http://miso.test/');
  await page.evaluate(()=>document.fonts.ready);
  async function click(selector, ms) {
    const b = await page.locator(selector).boundingBox();
    assert(b, selector);
    await page.mouse.click(b.x+b.width/2, b.y+b.height/2);
    await page.mouse.move(2,2);
    await page.clock.runFor(ms);
  }
  await click('#world',960);
  if(city!==1) await click('.at-pin:nth-child('+city+')',1280);
  await click('#atlasPlay',16);
  let t=0, input=0;
  async function advance(next) {
    if (t<next) await page.clock.runFor(next-t);
    t=next;
  }
  const frames=Math.round(duration*.03);
  for (let i=0; i<frames; i++) {
    const next=start+Math.round(i*1000/30);
    while(input<keys.length && keys[input][0]<=next){
      const [at,key]=keys[input++];
      await advance(at);
      await page.keyboard.press(key);
    }
    await advance(next);
    const image=await page.evaluate(()=>{
      const city=document.querySelector('#city');
      if (document.documentElement.dataset.mode!=='playing' || city.width!==512 || city.height!==272)
        throw Error('The run or viewport changed. Check this take.');
      return city.toDataURL().split(',')[1];
    });
    await fs.writeFile(path.join(tmp,name+i+'.png'),Buffer.from(image,'base64'));
    if (name==='building' && i===60) assert(await page.isVisible('#houseNav'));
  }
  if (name==='building') {
    assert(await page.evaluate(()=>JSON.parse(localStorage.getItem('miso.tour')).cards.includes(0)));
    assert(await page.isHidden('#houseNav'));
  }
  if (name==='duel') {
    assert(await page.isVisible('#versus'));
    assert.equal(await page.locator('#hearts i.empty').count(),0);
    assert(+await page.getAttribute('#health','aria-valuenow') < +await page.getAttribute('#health','aria-valuemax'));
  }
  assert.deepEqual(errors,[]);
  await page.close();
  // Crop only sky and foreground, never rescale game pixels. The same lossless
  // source feeds both encoders. Use WebM first with an H.264 fallback for iOS.
  const options=['-loglevel','error','-framerate','30','-i',path.join(tmp,name+'%d.png'),
    '-vf','crop=512:224:0:24','-pix_fmt','yuv420p','-an','-threads','4'];
  execFileSync('ffmpeg',[...options,'-c:v','libvpx-vp9','-row-mt','1','-cpu-used','3','-crf','26','-b:v','0',path.join(tmp,name+'.webm')]);
  execFileSync('ffmpeg',[...options,'-c:v','libx264','-preset','slow','-crf','18','-movflags','+faststart',path.join(tmp,name+'.mp4')]);
  console.log(name,frames,'frames');
}

if (require.main === module) (async()=>{
  const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'miso-guide-'));
  try {
    const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
    try {for(const take of takes) await capture(browser,tmp,take);}
    finally {await browser.close();}
    for (const {name} of takes) for(const ext of ['.webm','.mp4'])
      await fs.copyFile(path.join(tmp,name+ext), path.join(root,name+ext));
  } finally {await fs.rm(tmp,{recursive:true,force:true});}
})().catch(err=>{console.error(err); process.exitCode=1;});
