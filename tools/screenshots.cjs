// Refresh the README gallery with actual gameplay. The browser's clock is
// controlled so screenshots don't depend on the host machine's frame rate.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { prepareReplay } = require('./capture.cjs');
const root = path.resolve(__dirname, '..');
const formats = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css',
  '.ttf':'font/ttf', '.svg':'image/svg+xml', '.webm':'video/webm', '.mp4':'video/mp4' };

async function capture(browser) {
  const page = await browser.newPage({viewport:{width:1280, height:720}, locale:'fr-FR'});
  const gallery = new Map(), errors = [];
  page.on('pageerror', err => errors.push(err.message));
  // Resolve relative paths against the cloned game, without opening a port.
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    const name = url.pathname.slice(1) || 'index.html';
    const contentType = formats[path.extname(name)];
    if (url.origin !== 'http://miso.test' || !/^[\w.-]+$/.test(name) || !contentType) {
      errors.push(name);
      return route.abort();
    }
    // Chromium seeks to a keyframe via byte ranges, even with a local file.
    const range = /^bytes=([0-9]+)-([0-9]*)$/.exec(route.request().headers().range || '');
    if (range && contentType.startsWith('video/')) {
      const data = await fs.readFile(path.join(root, name));
      const first = Number(range[1]), last = range[2] ? Number(range[2]) : data.length - 1;
      return route.fulfill({status:206, contentType, body:data.subarray(first,last+1), headers:{
        'accept-ranges':'bytes', 'content-range':'bytes '+first+'-'+last+'/'+data.length
      }});
    }
    return route.fulfill({path:path.join(root, name), contentType});
  });
  const start = new Date('2026-01-01T12:00:00Z');
  await page.clock.install({time:start});
  await page.clock.pauseAt(new Date(+start + 60000));
  const seedAt = await prepareReplay(page, 2348);
  await page.goto('http://miso.test/');
  await page.evaluate(() => document.fonts.ready);
  const advance = ms => page.clock.runFor(ms);
  const press = key => page.keyboard.press(key);
  async function click(selector) {
    const box = await page.locator(selector).boundingBox();
    assert(box, selector);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.move(2, 2);
  }
  async function shot(name, mode) {
    assert.equal(await page.getAttribute('html', 'data-mode'), mode);
    gallery.set(name, await page.screenshot());
    console.log(name);
  }
  async function choose(number, city) {
    await click('.at-pin:nth-child(' + number + ')');
    await advance(1280);
    assert.equal(await page.textContent('#atlasCity'), city);
  }
  const back = async () => {
    await press('Escape');
    await click('#mapBack');
    await advance(640);
  };

  await advance(992);
  await shot('accueil', 'ready');
  await click('#pet');
  await advance(112);
  await shot('aboiement', 'ready');
  await click('#world');
  await advance(960);
  await shot('carte', 'atlas');
  await click('#atlasPlay');
  await press('ArrowDown');
  await advance(1248);
  assert(await page.locator('#houseNav').isVisible());
  await shot('tokyo', 'playing');
  await back();
  await press('Escape');
  await advance(640);
  await click('[data-companion=cat]');
  await advance(2000);
  await click('#pet');
  await advance(272);
  await shot('caresse', 'ready');
  await click('#world');
  await advance(640);
  await choose(12, 'Paris');
  await click('#atlasPlay');
  await advance(1856);
  await press('ArrowUp');
  await advance(352);
  await shot('paris', 'playing');
  await back();
  await choose(4, 'Shanghai');

  // Rehearse the route with a separate instance of the same physics. Replay
  // the jump keys in the real game, without altering its state or the DOM.
  // Runner sequence from the first playable stage: Tokyo, home, Paris, Shanghai.
  const { jumps, elapsed } = await page.evaluate(async seed => {
    const { Runner } = await import('./runner.js');
    const { levels } = await import('./levels.js');
    const stage = levels[3], r = new Runner(()=>{}, null, seed, {}, stage);
    const jumps = [];
    let elapsed = 0, remainder = 0, second = false;
    while (elapsed < 60000 && !r.dead && !r.duel) {
      const roof = r.roofs.find(t => r.position >= t.start - 5 && r.position <= t.end + 5);
      if (!r.boost && r.grounded && roof && roof.end - r.position < r.speed * .12) {
        jumps.push(elapsed);
        r.jump();
        second = roof.wide;
      } else if (second && r.jumps === 1 && r.velocity < 0) {
        jumps.push(elapsed);
        r.jump();
        second = false;
      }
      elapsed += 16;
      remainder += .016;
      while (remainder >= 1/120) {
        r.step(1/120);
        remainder -= 1/120;
      }
    }
    if (!r.duel) throw Error('Shanghai : revoir le parcours de la capture');
    return { jumps, elapsed };
  }, seedAt(3));
  await click('#atlasPlay');
  await advance(16);
  let t = 0;
  for (const jump of jumps) {
    await advance(jump - t);
    await press('ArrowUp');
    t = jump;
  }
  await advance(elapsed - t + 3200);
  assert(await page.locator('#versus').isVisible());
  assert(await page.locator('#duelBanner').isHidden());
  await shot('duel', 'playing');
  await press('Escape');
  await click('#home');
  await advance(416);
  await click('#settings');
  await shot('parametres', 'settings');
  await click('#resume');
  await click('#help');
  await click('[data-guide="1"]');
  // Seek in media time, independently of the simulated game clock.
  await page.evaluate(async () => {
    const video = document.querySelector('#demo');
    if (video.readyState < 2) await new Promise(resolve => video.addEventListener('loadeddata', resolve, {once:true}));
    video.pause();
    const ready = new Promise(resolve => video.addEventListener('seeked', resolve, {once:true}));
    video.currentTime = 1.71;
    await ready;
  });
  await advance(80);
  assert(await page.isVisible('#lesson .cue'));
  await shot('guide', 'help');
  await click('#resume');
  await click('#replayStory');
  // The prologue runs on the media clock. Choose the picnic after the bowl lands.
  await page.evaluate(async () => {
    const film = document.querySelector('#storyPicture');
    if (film.readyState < 2) await new Promise(resolve => film.addEventListener('loadeddata', resolve, {once:true}));
    film.pause();
    const ready = new Promise(resolve => film.addEventListener('seeked', resolve, {once:true}));
    film.currentTime = 5.56;
    await ready;
  });
  await advance(96);
  assert.equal(await page.getAttribute('#story','data-shot'), '1');
  await shot('festin', 'story');
  assert.deepEqual(errors, []);
  return gallery;
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    const gallery = await capture(browser);
    const out = path.join(root, 'docs', 'screenshots');
    await fs.mkdir(out, {recursive:true});
    for (const [name, png] of gallery) await fs.writeFile(path.join(out, name + '.png'), png);
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
