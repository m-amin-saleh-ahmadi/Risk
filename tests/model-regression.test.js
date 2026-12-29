'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html','utf8');
const source = fs.readFileSync('app.js','utf8');
const elements = new Map();
const fake = () => ({value:'0',textContent:'',innerHTML:'',hidden:false,dataset:{},classList:{toggle(){}},style:{},checkValidity:()=>true,focus(){},scrollIntoView(){},appendChild(){},append(){},closest(){return this},remove(){}});
for (const m of html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)) {
  const attrs=m[2], id=attrs.match(/\bid=["']([^"']+)["']/i)?.[1];
  if (!id) continue;
  const value=attrs.match(/\bvalue=["']([^"']*)["']/i)?.[1] ?? '';
  const el=fake(); el.value=value; el.id=id;
  elements.set(id,el);
}
const defaults={
 projectName:'CI numerical scenario',population:'25000',assetValue:'180',replacementCost:'180',
 horizon:'30',discountRate:'5',criticality:'0.8',fragilityBeta:'2.2',
 fragilityMid:'0.55',physicsWeight:'2',trainEpochs:'350'
};
for(const [id,value] of Object.entries(defaults)){if(!elements.has(id))elements.set(id,fake());elements.get(id).value=value;}
const hazardRows={};
for(const id of ['flood','earthquake','landslide','wildfire','drought','heat','storm']){
 const values={'.hz-intensity':'0.5','.hz-prob':'0.1','.hz-vuln':'0.4','.hz-weight':'1'};
 hazardRows[id]={querySelector(sel){const e=fake();e.value=values[sel]??'0';return e;}};
}
const matrixInputs=new Map();
for(let i=0;i<7;i++)for(let j=0;j<7;j++){
 const e=fake();e.value=(i===j)?'0':(((i===0&&j===2)||(i===1&&j===2)||(i===4&&j===5)||(i===5&&j===4))?'.35':'0');
 matrixInputs.set(i+':'+j,e);
}
const weights=[
 Object.assign(fake(),{dataset:{criterion:'risk'},value:'0.35'}),
 Object.assign(fake(),{dataset:{criterion:'cost'},value:'0.20'}),
 Object.assign(fake(),{dataset:{criterion:'equity'},value:'0.15'}),
 Object.assign(fake(),{dataset:{criterion:'function'},value:'0.20'}),
 Object.assign(fake(),{dataset:{criterion:'environment'},value:'0.10'})
];
const tableBody=fake();
const document={
 querySelector(sel){
  if(sel==='#cascadeTable tbody')return tableBody;
  let m=sel.match(/^tr\[data-hazard=["']([^"']+)["']\]$/);if(m)return hazardRows[m[1]]||null;
  m=sel.match(/^\[data-from=["'](\d+)["']\]\[data-to=["'](\d+)["']\]$/);if(m)return matrixInputs.get(m[1]+':'+m[2])||null;
  if(sel[0]==='#')return elements.get(sel.slice(1))||fake();
  return fake();
 },
 querySelectorAll(sel){
  if(sel==='.criterion-weight')return weights;
  if(sel==='input[type=number]')return [...elements.values()].filter(e=>e.id);
  if(sel==='#observationRows .observation-row')return [];
  if(sel==='.side-tab'||sel==='.tab-panel')return [];
  return [];
 },
 createElement(){return {innerHTML:'',appendChild(){},className:'',dataset:{},querySelector(){return fake();}}}
};
const runtimeErrors=[];
const context={document,console:{error(...args){runtimeErrors.push(args.map(x=>String(x)).join(' '));}},Math,Number,String,Object,Array,JSON,Map,Set,Blob:function(){},URL:{createObjectURL(){return ''},revokeObjectURL(){}},print(){}};
let instrumented=source.replace(/\}\)\(\);\s*$/,'globalThis.__riskGetLast=()=>last;})();');
assert.notEqual(instrumented,source,'Could not instrument Risk closure for numerical test');
new vm.Script(instrumented,{filename:'app.js'}).runInNewContext(context);
elements.get('loadDemoBtn').onclick();
const first=context.__riskGetLast();
assert.ok(first,'Demo run must produce a result object: '+elements.get('validationText').textContent+' '+runtimeErrors.join(' | '));
assert.equal(first.hazards.length,7);
assert.equal(first.mitigations.length,6);
assert.equal(first.structures.length,6);
assert.ok(Number.isFinite(first.aal)&&first.aal>=0);
assert.ok(Number.isFinite(first.risk)&&first.risk>=0&&first.risk<=100);
assert.ok(first.cascade>=1&&first.cascade<=1.5);
assert.ok(first.servicePriority>=0&&first.servicePriority<=100);
assert.ok(Math.abs(first.servicePriority-first.risk*first.criticality)<1e-9);
assert.ok(first.model.points.every(p=>Number.isFinite(p.y)&&p.y>=0&&p.y<=1));
assert.equal(first.model.predict(0),0,'Zero hazard intensity must produce exactly zero damage ratio.');
assert.ok(first.model.predict(1)>=first.model.predict(0),'Damage response must be non-decreasing at the domain endpoints.');
assert.ok(first.model.points.every((p,i)=>!i||p.y+1e-4>=first.model.points[i-1].y),'Physics-constrained response must remain monotone on the audited grid.');
assert.ok(first.mitigations.every(x=>Number.isFinite(x.topsis)&&x.topsis>=0&&x.topsis<=1));
assert.ok(first.structures.every(x=>Number.isFinite(x.topsis)&&x.topsis>=0&&x.topsis<=1));
const originalAal=first.aal, originalRisk=first.risk;
elements.get('criticality').value='0.2';
elements.get('runAnalysisBtn').onclick();
const second=context.__riskGetLast();
assert.ok(Math.abs(second.aal-originalAal)<1e-9,'Criticality must not alter financial AAL');
assert.ok(Math.abs(second.risk-originalRisk)<1e-9,'Criticality must not alter relative physical risk');
assert.ok(Math.abs(second.servicePriority-second.risk*0.2)<1e-9,'Criticality must scale service-priority output');
console.log('Risk numerical regression passed: demo execution, AAL, bounded risk, capped cascade, TOPSIS outputs, bounded damage curve and criticality sensitivity.');
