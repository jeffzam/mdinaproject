const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'});
  try {
    const context = await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:1000}});
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    const failedResponses = [];
    const remoteRequests = [];
    const base = process.env.APP_URL || 'http://127.0.0.1:3000/';
    const origin = new URL(base).origin;
    await context.route(/^https?:/, route => {
      const url = route.request().url();
      if (new URL(url).origin === origin) return route.continue();
      remoteRequests.push(url);
      return route.abort();
    });
    page.on('pageerror', error => { errors.push(error.message); console.error(error); });
    page.on('response', response => { if (response.status() >= 400) failedResponses.push(response.url()); });
    const go = async route => {
      console.log('Checking ' + route);
      await page.goto(base + '#' + route);
      await page.locator('main[data-screen="' + route + '"] h1').waitFor();
    };
    const checkClue = async () => {
      const card = page.locator('.clue-toggle');
      const back = page.locator('#' + await card.getAttribute('aria-controls'));
      assert.equal(await back.isVisible(), false);
      assert.match(await card.locator('.scene').evaluate(scene => getComputedStyle(scene).backgroundImage), /\.webp/);
      await card.focus();
      await card.press('Enter');
      assert.equal(await card.getAttribute('aria-expanded'), 'true');
      assert.equal(await back.isVisible(), true);
      await card.press('Enter');
      assert.equal(await back.isVisible(), false);
    };
    const fill = async (id, values) => {
      const form = page.locator('form[data-form="' + id + '"]');
      for (const [name,value] of Object.entries(values)) {
        const field = form.locator('[name="' + name + '"], [data-note="' + name + '"]');
        if (await field.evaluate(element => element.tagName) === 'SELECT') await field.selectOption(String(value));
        else await field.fill(String(value));
      }
      await form.locator('[type="submit"]').click();
    };
    const feedback = async (id, match) => assert.match(await page.locator('#fb-' + id).innerText(), match);
    await go('home');
    assert.match(await page.locator('h1').innerText(), /Time Machine/);
    assert.equal(await page.locator('.tile-illustration .scene').count(), 6);
    assert.ok(await page.locator('.hero-picture img').evaluate(image => image.complete && image.naturalWidth > 0));
    if (process.env.MDINA_SCREENSHOT) await page.screenshot({path:process.env.MDINA_SCREENSHOT,fullPage:true});
    await page.getByRole('button',{name:'Start investigation'}).click();
    assert.match(await page.locator('dialog').innerText(), /TIMELINE CORRUPTED/);
    await page.getByRole('button',{name:'Pause',exact:true}).click();
    await page.getByRole('button',{name:'Replay',exact:true}).click();
    await page.getByRole('button',{name:'Skip to Mission 1'}).click();
    await checkClue();
    const eventCard = page.locator('.event-flip').first();
    const eventBack = page.locator('#' + await eventCard.getAttribute('aria-controls'));
    await eventCard.click();
    assert.equal(await eventBack.isVisible(), true);
    assert.ok(await eventBack.locator('[lang=mt]').innerText());
    await eventBack.getByRole('button',{name:'Explore this event'}).click();
    assert.equal(await page.getByText('Storybook illustration',{exact:true}).isVisible(), true);
    await page.getByRole('button',{name:'Close dialog'}).click();
    await eventCard.click();
    const order = () => page.locator('[data-sort]').evaluateAll(rows => rows.map(row => +row.dataset.sort));
    let current = await order();
    assert.notDeepEqual(current,[0,1,2,3,4,5,6]);
    await fill('m1',{});
    await feedback('m1',/Compare/);
    const grip = page.locator('.drag-handle').first();
    await grip.scrollIntoViewIfNeeded();
    const from = await grip.boundingBox();
    const to = await page.locator('.sort-row').nth(1).boundingBox();
    await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
    await page.mouse.down();
    await page.mouse.move(to.x+20,to.y+to.height/2,{steps:10});
    await page.mouse.up();
    assert.equal((await order())[1],current[0]);
    for (let id=0; id<7; id++) {
      current = await order();
      while (current.indexOf(id)>id) {
        const move = page.locator('[data-sort="'+id+'"] [data-value="-1"]');
        await move.focus();
        await page.keyboard.press('Enter');
        current = await order();
      }
    }
    await fill('m1',{m1:'The Roman period came first. I compared the hundreds digits. A period lasts many years.'});
    await feedback('m1',/chronological order/);
    await go('m2');
    await checkClue();
    assert.equal(await page.locator('.peg-card').count(),0);
    assert.equal(await page.getByText('38.6 cm',{exact:false}).count(),0);
    await fill('m2',{'m2-predictions':'Near start, before middle and near end.',y1530:6,y1693:39,y1973:94.6});
    await feedback('m2',/38\.6 cm/);
    assert.equal(await page.locator('.peg-card').count(),3);
    await go('m3');
    await checkClue();
    await fill('calc0',{working:'1693 - 1530',answer:162});
    await feedback('calc0',/Recheck/);
    assert.equal(await page.locator('#calc-line-0 .interval-traveller').count(),1);
    for (const [i,working,answer] of [[0,'1693 − 1530 = 163',163],[1,'1973 - 1693',280],[2,'1530 + 443 = 1973',443]]) {
      await fill('calc'+i,{working,answer});
      await feedback('calc'+i,/Working and answer agree/);
    }
    await fill('m3',{longer:'second',difference:117,m3:'280 minus 163 gives 117.'});
    await feedback('m3',/117 years longer/);
    await go('m4');
    await checkClue();
    const marker = page.locator('[data-drag="position"]');
    await marker.scrollIntoViewIfNeeded();
    const markerRect = await marker.boundingBox();
    const trackRect = await marker.locator('..').boundingBox();
    await page.mouse.move(markerRect.x+markerRect.width/2,markerRect.y+markerRect.height/2);
    await page.mouse.down();
    await page.mouse.move(trackRect.x+trackRect.width*193/500,markerRect.y+markerRect.height/2,{steps:12});
    await page.mouse.up();
    assert.equal(await page.locator('[name=position]').inputValue(),'1693');
    await fill('museum0',{choice:'b',longer:'second',museum0:'The 163 and 280 year gaps require different lengths.'});
    await feedback('museum0',/match Timeline B/);
    await page.getByRole('button',{name:'Inconsistent labels',exact:true}).click();
    await fill('museum2',{choice:'b',position:1700,longer:'second',museum2:'A 200-year gap and a 300-year gap cannot have the same length.'});
    await feedback('museum2',/match Timeline B/);
    await go('m5');
    await checkClue();
    await fill('m5',{scale:10,m5:'The lengths are 100, 50 and 25 cm. The dates do not change.'});
    await feedback('m5',/Try all three/);
    const widths = [];
    for (const scale of [5,10,20]) {
      await page.getByRole('button',{name:'1 cm = '+scale+' years',exact:true}).click();
      await page.waitForFunction(expected => Math.abs(document.querySelector('.scale-rail').getBoundingClientRect().width - expected) < 1,
        await page.locator('.line-shell').evaluate((shell, s) => (shell.clientWidth-2*parseFloat(getComputedStyle(shell).paddingLeft))*5/s, scale));
      widths.push(await page.locator('.scale-rail').evaluate(rail => rail.getBoundingClientRect().width));
      assert.equal(await page.locator('.board-strip').evaluate(strip => strip.style.getPropertyValue('--size')), 500/scale + '%');
    }
    assert.ok(Math.abs(widths[0]/widths[1] - 2) < 0.02);
    assert.ok(Math.abs(widths[0]/widths[2] - 4) < 0.04);
    await fill('m5',{scale:10});
    await feedback('m5',/exactly 50 cm/);
    await go('m6');
    await checkClue();
    await marker.focus();
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('[name=position]').inputValue(),'1832');
    await fill('missing0',{position:1800,after:107,before:173,closer:'early',missing0:'107 is smaller than 173. I need a dated source.'});
    await feedback('missing0',/placement matches/);
    await page.getByRole('button',{name:'Case 3',exact:true}).click();
    await fill('missing2',{position:1833,after:140,before:140,closer:'equal',missing2:'Both gaps are 140.'});
    await feedback('missing2',/placement matches/);
    await go('final');
    await checkClue();
    await fill('final',{scale:10,first:57,second:223,position:1750,'final-error':'57 is less than 223.','final-scale':'400 / 10 = 40. 150 / 10 = 15.','final-prevent':'Measure each gap with the same ruler.'});
    await feedback('final',/Numerical answers are correct/);
    await go('lab');
    await page.getByRole('button',{name:'Historical overview',exact:true}).click();
    await page.getByRole('button',{name:/Roman period.*Roman Melite/}).click();
    assert.match(await page.locator('dialog').innerText(),/Melite/);
    await page.getByRole('button',{name:'Record discovery'}).click();
    await page.getByRole('button',{name:'Close dialog'}).click();
    await page.getByRole('button',{name:'Mathematical laboratory'}).click();
    await fill('measure',{earlier:1530,later:1693});
    await feedback('measure',/163 years/);
    await fill('insert',{year:1800});
    await feedback('insert',/hypothetical year/);
    await page.getByRole('button',{name:'Zoom in'}).click();
    await page.getByRole('button',{name:'Later →'}).click();
    await go('notebook');
    assert.match(await page.locator('main').innerText(),/Melite/);
    const note = page.locator('[data-note=reflection-0]');
    await note.fill('Equal distances need equal intervals.');
    await page.reload();
    assert.equal(await note.inputValue(),'Equal distances need equal intervals.');
    for (const [label,name] of [['Download notebook','mdina-notebook.html'],['Download timeline diagram','mdina-timeline.svg']]) {
      console.log('Checking export ' + label);
      const [download] = await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label}).click()]);
      assert.equal(download.suggestedFilename(),name);
      assert.ok(await download.path());
    }
    await go('teacher');
    await page.getByRole('button',{name:'Event cards',exact:true}).click();
    assert.equal(await page.locator('.print-card').count(),7);
    if (process.env.MDINA_PDF) await page.pdf({path:process.env.MDINA_PDF,format:'A4'});
    await go('home');
    assert.match(await page.locator('.progress').innerText(),/6 of 6/);
    await page.setViewportSize({width:320,height:780});
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.setViewportSize({width:390,height:844});
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await go('m4');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const session = await context.newCDPSession(page);
    await session.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
    await marker.scrollIntoViewIfNeeded();
    const touchMarker = await marker.boundingBox();
    const touchTrack = await marker.locator('..').boundingBox();
    const touchPoint = {x:touchMarker.x+touchMarker.width/2,y:touchMarker.y+touchMarker.height/2};
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touchPoint]});
    await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...touchPoint,x:touchTrack.x+touchTrack.width*0.5}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.equal(await page.locator('[name=position]').inputValue(),'1750');
    await page.getByRole('button',{name:'Accessibility settings'}).click();
    await page.getByRole('checkbox',{name:'Reduce motion'}).check();
    await page.getByRole('button',{name:'Close dialog'}).click();
    await page.locator('.clue-toggle').click();
    assert.ok(await page.locator('.card-back').evaluate(card => parseFloat(getComputedStyle(card).animationDuration) < .01));
    assert.deepEqual(errors,[]);
    assert.deepEqual(failedResponses,[]);
    assert.deepEqual(remoteRequests,[]);
    console.log('Passed all six missions, flipping cards, animated models, reduced motion, final assessment, timeline lab, mobile controls, persistence, exports and printing.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
