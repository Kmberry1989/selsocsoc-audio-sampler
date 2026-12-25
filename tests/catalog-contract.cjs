const {readFileSync}=require('fs');
const vm=require('vm');
const assert=require('node:assert/strict');
const html=readFileSync('index.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
scripts.forEach(source=>new vm.Script(source));
function fn(name){
 const src=scripts[0],start=src.indexOf('function '+name+'('),end=src.indexOf('\n    }',start);
 return (src.slice(start-6,start)==='async ' ? 'async ' : '') + src.slice(start,end+6);
}
const ctx=vm.createContext({Uint8Array,Blob,TextEncoder,String,RegExp,Array,Math,Number,volume:.7,catalogToken:0,catalogLoop:false,catalogAudio:null,catalogButton:null,activeMusic:null,activeUpload:null,flash:s=>ctx.lastNotice=s});
vm.runInContext(['replacementPath','audioExtension','clearCatalogAudition','auditionCatalog','sceneFromText','sceneForCreation','crc32bytes','buildStoredZip'].map(fn).join('\n')+'\nvar GAME_SCENES=["title-screen","home","plaza","shops","minigames","board-game","pond","garden","footbridge","cat-shelter","bank","festival"];',ctx);
(async()=>{
 const b=Buffer.alloc(46);b.write('RIFF');b.write('WAVE',8);
 assert.equal(await ctx.audioExtension(new Blob([b])),'wav');
 assert.equal(await ctx.audioExtension(new Blob(['not audio'])),'');
 assert.equal(ctx.replacementPath('suite','minigame-whistle','wav'),'assets/audio/sfx/minigame-whistle.wav');
 assert.equal(ctx.replacementPath('music','plaza','wav'),'assets/audio/music/plaza.wav');
 assert.equal(ctx.replacementPath('music','plaza','mp3'),null);
 assert.equal(ctx.replacementPath('suite','../escape','wav'),null);
 assert.equal(ctx.sceneFromText('garden and plaza'),null);
 assert.equal(ctx.sceneForCreation({kind:'music',filename:'cat-shelter'}),'cat-shelter');
 assert.equal(ctx.sceneForCreation({kind:'music',filename:'custom',purpose:'Festival'}),'festival');
 const playback=()=>({paused:true,currentTime:0,async play(){this.paused=false},pause(){this.paused=true}});
 const button=()=>({classList:{add(){},remove(){}},setAttribute(){}});
 const a=playback(), c=playback();ctx.catalogLoop=true;
 await ctx.auditionCatalog(a,button(),true,'first');assert.equal(a.loop,true);assert.equal(a.volume,.7);
 await ctx.auditionCatalog(c,button(),false,'second');assert.equal(a.paused,true);assert.equal(c.loop,false);
 ctx.clearCatalogAudition();assert.equal(c.paused,true);assert.equal(ctx.catalogAudio,null);
 const failed=playback();failed.play=async()=>{throw Error('unavailable')};
 await ctx.auditionCatalog(failed,button(),true,'fail');assert.equal(ctx.catalogAudio,null);assert.match(ctx.lastNotice,/Audio unavailable/);
 const zip=await ctx.buildStoredZip([{name:'assets/audio/music/garden.wav',data:Uint8Array.from([1,2,3])}]).arrayBuffer();
 const bytes=Buffer.from(zip); assert.equal(bytes.readUInt32LE(0),0x04034b50); assert.equal(bytes.subarray(30,30+bytes.readUInt16LE(26)).toString(),'assets/audio/music/garden.wav');
 assert.equal(bytes.readUInt16LE(12),33);
 const directory=bytes.readUInt32LE(bytes.length-6);
 assert.equal(bytes.readUInt16LE(directory+14),33);
 const sw=readFileSync('sw.js','utf8');assert.match(sw,/k\.startsWith\('audio-sampler-'\)/);
 console.log('PASS: scripts parse; audio-container, path, scene, A/B lifecycle, loop, volume, failure fallback and cache isolation contracts');
})().catch(e=>{console.error(e);process.exitCode=1});
