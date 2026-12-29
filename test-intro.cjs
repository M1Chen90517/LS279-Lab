const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const html=read('intro.html');
const story=html.match(/const story=\[[\s\S]*?\n\];/)[0];
const logic=html.match(/function latch\([^\n]+/)[0];
const times=html.match(/const times=\[.+?\];/)[0];
const model=vm.runInNewContext([story,logic,times,'({story,latch,times})'].join('\n'));
assert.equal(model.story.length,10);
let last=0;
for (const [i,[title,hint,s,r,previous]] of model.story.entries()) {
  assert.equal(previous,last,title);
  last=model.latch(s,r,last);
  assert.equal(last,[0,0,1,1,1,1,1,0,0,0][i],title);
}
assert.throws(()=>model.latch(0,0,1));
const rows=read('vectors.js').match(/[01]{10} [01]{4}/g);
assert.equal(rows.length,52);
last=undefined;
for(const row of rows) {
  const [input,output]=row.split(' ');
  last=model.latch(+input[4],+input[3],last);
  assert.equal(last,+output[1],row);
}
const cues=read('lesson.srt').trim().split(/\r?\n\r?\n/);
assert.equal(cues.length,10);
function stamp(time){
  const [h,m,s,ms]=time.split(/[:,]/).map(Number);
  return ((h*60+m)*60+s)*1000+ms;
}
let frame=0;
for(const [i,cue] of cues.entries()){
  const [n,time,words]=cue.split(/\r?\n/);
  assert.equal(+n,i+1);assert.ok(words);
  const [start,end]=time.split(' --> ').map(stamp);
  assert.equal(start,Math.round(1000*frame/30));
  frame+=model.times[i];
  assert.equal(end,Math.round(1000*(frame-1)/30));
}
const mp3=Buffer.from(html.match(/data:audio\/mpeg;base64,([^"]+)/)[1],'base64');
assert.equal(mp3.subarray(0,3).toString(),'ID3');
assert(mp3.length>600000);
console.log('PASS | 10 scenes, 52 second-channel vectors, 10 subtitle cues, embedded audio');
