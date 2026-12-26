const fs = require("node:fs");
const vm = require("node:vm");
const code = ["vectors.js","lab.js"].map(f=>fs.readFileSync(f,"utf8")).join("\n");
vm.runInNewContext(code,{console});
const nodes = {};
const document = {getElementById:id=>nodes[id]??={}};
vm.runInNewContext(code,{document,clearInterval});
for(let i=0;i<52;i++){
  nodes.step.oninput({target:{value:i}});
  if(nodes.wave.innerHTML.includes("NaN")||nodes.step.value!==i) throw Error("Frame "+i);
}
console.log("52 frames rendered in mock DOM");
