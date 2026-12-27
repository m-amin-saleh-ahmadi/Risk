'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const css = fs.readFileSync('styles.css', 'utf8');
new vm.Script(app, { filename: 'app.js' });
const ids = [...html.matchAll(/<[a-z][^>]*\bid=["']([^"']+)["'][^>]*>/gi)].map(m => m[1]);
const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
assert.deepEqual([...new Set(duplicates)], [], 'HTML IDs must be unique');
for (const id of ['projectName','population','assetValue','replacementCost','horizon','discountRate','criticality','fragilityBeta','fragilityMid','physicsWeight','trainEpochs','runAnalysisBtn','kpiAal','kpiRisk','kpiPeople','kpiService','kpiStructure','hazardChart','physicsChart','cascadeOutput','mitigationTable','structureTable','decisionTable']) {
  assert.ok(ids.includes(id), 'Missing UI binding: ' + id);
}
for (const id of ['flood','earthquake','landslide','wildfire','drought','heat','storm']) {
  assert.ok(app.includes('["' + id + '"'), 'Missing hazard driver: ' + id);
}
assert.equal((app.match(/\{id:"(?:flood|seismic|slope|heat|fire|water)"/g)||[]).length,6,'Expected six mitigation packages');
assert.equal((app.match(/\{id:"(?:rc|steel|isolated|masonry|lightsteel|hybrid)"/g)||[]).length,6,'Expected six structural typologies');
for (const token of ['function train()','function topsis(','function calculate()','function run()','function csv()','function json()','servicePriority=risk*criticality','cascade=1+Math.min(.5','baseAal=hr.reduce','monotonic:points.every','clamp(sigmoid']) {
  assert.ok(app.includes(token), 'Missing model invariant: ' + token);
}
assert.ok(css.includes('@media(max-width:1050px)'), 'Desktop/tablet breakpoint missing');
assert.ok(css.includes('@media(max-width:760px)'), 'Tablet/mobile breakpoint missing');
assert.ok(css.includes('@media(max-width:430px)'), 'Small-screen breakpoint missing');
assert.ok(html.includes('kpiService'), 'Critical-service KPI not wired');
assert.ok(html.includes('Mean hazard-weighted population proxy'), 'Population proxy must be labelled as a hazard-weighted proxy');
assert.ok(html.includes('Mean of seven hazard-specific proxies; not unique persons'), 'Population proxy must disclose averaging and non-unique person limitation');
assert.ok(html.includes('میانگین شاخص جمعیتی وزن‌دهی‌شده به مخاطرات'), 'Persian population proxy label missing');
assert.ok(html.includes('Mean hazard-weighted population proxy'), 'English population proxy label missing');
assert.ok(html.includes('Mean of seven hazard-specific proxies; not unique persons'), 'Population proxy limitation note missing');
assert.ok(html.includes('میانگین هفت شاخص مختص هر مخاطره؛ بیانگر تعداد افراد یکتا نیست'), 'Persian population proxy limitation translation missing');
console.log('Risk structural validation passed: 7 hazards, 6 mitigation packages, 6 structural typologies, UI bindings, model invariants, unique IDs and responsive breakpoints.');
\n
assert.ok(app.includes('function offerFederationShare(r)'), 'Risk result-sharing adapter missing');
assert.ok(app.includes("masa:result-ready"), 'Risk result-sharing event missing');
assert.ok(app.includes("source_site:\"risk\""), 'Risk source identity missing');
assert.ok(app.includes("annual_loss:\"USD million/year\""), 'Risk result units missing');
assert.ok(app.includes("confirm sharing in the M.A.S.A. exchange panel"), 'Risk share confirmation handoff missing');
