const assert=require('node:assert/strict');
const {scenarios,observe279,diagnose}=require('./diagnose');
const src=require('fs').readFileSync(require.resolve('./vectors.js'),'utf8');
const rows=JSON.parse(src.slice(src.indexOf('['),src.lastIndexOf(']')+1));
assert.equal(rows.length,52);
assert.deepEqual(observe279(rows,scenarios[0]),rows.map(x=>x.split(' ')[1]));
for(const f of scenarios){
 const r=diagnose(rows,f);
 assert(r.matches.includes(f.name));
 assert.equal(r.matches.length,[6,15].includes(f.set)||([7,13].includes(f.out)&&f.bit===0)?2:1);
 if(f.set||f.out)assert(r.bad.length>0);
 if(f.out)for(const t of r.bad)assert.deepEqual(t.wrong,[f.out]);
}
assert.equal(diagnose(rows,scenarios[3]).bad[0].step,15);
assert.throws(()=>observe279(['0000000000 0000'],{}));
assert.equal(observe279(['1111111111 0000'],{})[0],'XXXX');
console.log('52 vectors x 15 scenarios, 2 indistinguishable pairs OK');
