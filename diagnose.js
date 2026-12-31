'use strict';
const inputs=[1,2,3,5,6,10,11,12,14,15];
const groups=[[1,2,3],[5,6],[10,11,12],[14,15]],outputs=[4,7,9,13];
const scenarios=[{name:'正常'},...[2,3,6,11,12,15].map(set=>({set,name:set+' 脚置位失效'})),
 ...outputs.flatMap(out=>[0,1].map(bit=>({out,bit,name:out+' 脚恒'+(bit?'高':'低')})))];
function observe279(data,f){
 const q=['X','X','X','X'];
 return data.map(line=>{
  if(!/^[01]{10} [01]{4}$/.test(line))throw Error('vector format');
  const low=p=>p!==f.set&&line[inputs.indexOf(p)]==='0';
  return groups.map(([reset,...sets],j)=>{
   const s=sets.some(low);
   if(s&&low(reset))throw Error('forbidden combination');
   if(low(reset))q[j]='0';
   else if(s)q[j]='1';
   return outputs[j]===f.out?String(f.bit):q[j];
  }).join('');
 });
}
function diagnose(data,f){
 const got=observe279(data,f);
 const rows=data.map((line,i)=>{
  const [input,want]=line.split(' ');
  return {step:i+1,input,want,got:got[i],wrong:outputs.filter((pin,j)=>got[i][j]!==want[j])};
 });
 const matches=scenarios.filter(c=>observe279(data,c).every((v,i)=>v===got[i])).map(c=>c.name);
 return {rows,bad:rows.filter(r=>r.wrong.length),matches};
}
if(typeof module!=='undefined')module.exports={scenarios,observe279,diagnose};
