const groups=[[0,1,2],[3,4],[5,6,7],[8,9]];
let q='XXXX';
const frames=vectors.map((line,n)=>{
  const [bits,expected]=line.split(' ');
  const mode=groups.map(([r,...s])=>{
    const set=s.some(i=>bits[i]==='0');
    if(bits[r]==='0'&&set)throw Error('Conflict '+(n+1));
    return set?'置位':bits[r]==='0'?'复位':'保持';
  });
  q=mode.map((m,i)=>m==='保持'?q[i]:m==='置位'?1:0).join('');
  if(q!==expected)throw Error('Mismatch '+(n+1));
  return {bits,q,mode};
});
if(frames.length!==52)throw Error('Missing vectors');
if(typeof document==='undefined') console.log('PASS 52 vectors / 208 outputs');
else {
 const el=id=>document.getElementById(id);
 const pins='1/R 1/S1 1/S2 1Q 2/R 2/S 2Q GND 3Q 3/R 3/S1 3/S2 4Q 4/R 4/S VCC'.split(' ');
 const order=[1,2,3,5,6,10,11,12,14,15,4,7,9,13,8,16];
 let n=0,timer;
 function draw(i){
  n=Math.max(0,Math.min(51,i));
  const {bits,q,mode}=frames[n];
  el('step').value=n;
  el('num').textContent=String(n+1).padStart(2,'0')+' / 52';
  el('chip').innerHTML=pins.map((p,j)=>{
    const b=(bits+q+'01')[order.indexOf(j+1)];
    return '<div class="b'+b+'" style="grid-row:'+(j<8?j+1:16-j)+';grid-column:'+(j<8?1:2)+'">'+(j+1)+'　'+p+' <b>'+b+'</b></div>';
  }).join('');
  el('out').innerHTML=mode.map((m,k)=>'<section>Q'+(k+1)+' · '+m+'<strong>'+q[k]+'</strong></section>').join('');
  let start=Math.max(0,n-9),svg='';
  [1,2,3,4,7,9,13].forEach((pin,k)=>{
   const y=31+k*32;
   let d='';
   for(let j=start;j<=n;j++){
    let f=frames[j],v=(f.bits+f.q)[order.indexOf(pin)];
    d+=(d?'V':'M60 ')+(y-v*18)+'h48';
   }
   svg+='<text x="0" y="'+y+'">'+pins[pin-1]+'</text><path d="'+d+'" stroke="'+(k<3?'#ffbe77':'#56e1ca')+'"/>';
  });
  el('wave').innerHTML=svg+'<rect x="'+(60+48*(n-start))+'" width="48" height="230" fill="#ffffff12"/>';
  el('note').textContent='第 1 路 · '+(bits[0]==0?'1 脚为低，复位使 Q1 回到 0。':bits.slice(1,3).includes('0')?'2、3 脚至少一个为低，置位使 Q1 变为 1。':'三个输入都为高，反馈使 Q1 保留上一步的 '+q[0]+'。');
  if(n===51)stopPlay();
 }
 function stopPlay(){clearInterval(timer);timer=null;el('play').textContent='▶ 播放'}
 el('play').onclick=()=>{
  if(timer)return stopPlay();
  if(n===51)draw(0);
  el('play').textContent='Ⅱ 暂停';
  timer=setInterval(()=>draw(n+1),1100);
 };
 el('prev').onclick=()=>{stopPlay();draw(n-1)};
 el('next').onclick=()=>{stopPlay();draw(n+1)};
 el('step').oninput=e=>{stopPlay();draw(+e.target.value)};
 draw(0);
}
