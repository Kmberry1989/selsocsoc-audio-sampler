const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const server = spawn('python', ['-m','http.server','18749','--bind','127.0.0.1'], {cwd:path.resolve(__dirname,'..'),stdio:'ignore'});
(async () => {
  let browser;
  try {
    for(let i=0;i<30;i++){try{const r=await fetch('http://127.0.0.1:18749/');if(r.ok)break}catch{} await new Promise(r=>setTimeout(r,100));}
    browser = await chromium.launch({...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}),args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
    const page=await browser.newPage({acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:18749/');
    await page.locator('#catalog .sound-card').first().waitFor();
    assert.equal(await page.locator('#catalog .sound-card').count(),42);
    await page.locator('#catalog-search').fill('whistle');
    assert.equal(await page.locator('#catalog .sound-card:visible').count(),1);
    await page.locator('#sound-jump').selectOption('sound-plaza');
    assert.equal(await page.locator('#catalog-search').inputValue(),'');
    assert.equal(await page.evaluate(()=>document.activeElement.closest('.sound-card')?.id),'sound-plaza');
    const music=page.locator('#sound-plaza');
    await page.locator('#catalog-loop').click();
    await music.locator('.play-track').click();
    await page.waitForFunction(()=>catalogAudio && !catalogAudio.paused && catalogAudio.loop);
    await page.locator('#master-volume').fill('25');
    assert.equal(await page.evaluate(()=>catalogAudio.volume),.25);
    // WAV container header plus one silent PCM sample: generated test data, no music.
    const b=Buffer.alloc(46); b.write('RIFF');b.writeUInt32LE(38,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(16000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(2,40);
    await music.locator('input[type=file]').setInputFiles({name:'not-plaza.mp3',mimeType:'audio/wav',buffer:b});
    await music.locator('.download-replacement:enabled').waitFor();
    assert.match(await music.locator('.status-text').textContent(),/assets\/audio\/music\/plaza.wav/);
    const [download]=await Promise.all([page.waitForEvent('download'),music.locator('.download-replacement').click()]);
    assert.equal(download.suggestedFilename(),'plaza.wav');
    await page.locator('#catalog-stop').click();
    assert.equal(await page.evaluate(()=>catalogAudio===null),true);
    await music.locator('input[type=file]').setInputFiles({name:'fake.wav',mimeType:'audio/wav',buffer:Buffer.from('not audio')});
    await page.waitForFunction(()=>document.querySelector('#sound-plaza .status-text').textContent.includes('Preview only'));
    assert.equal(await music.locator('.download-replacement').isDisabled(),true);
    assert.equal(await page.evaluate(()=>sceneFromText('garden')==='garden' && sceneFromText('garden and plaza')===null),true);
    assert.deepEqual(errors,[]);
    console.log('PASS: catalog filtering, music jump focus, live loop/volume, WAV container sniff + canonical download, stop, invalid upload guard, scene aliases');
  } finally { if(browser)await browser.close();server.kill(); }
})().catch(e=>{console.error(e);process.exitCode=1;server.kill()});
