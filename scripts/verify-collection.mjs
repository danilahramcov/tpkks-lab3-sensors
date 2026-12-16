import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const base = process.env.BASE_URL ?? 'http://127.0.0.1:3005';
const collection = JSON.parse(await readFile(new URL('../postman/ЛР3_Render.postman_collection.json', import.meta.url)));
const variables = new Map(collection.variable.map(v => [v.key, v.value]));
variables.set('baseUrl', base);
const expand = s => s.replace(/\{\{(\w+)\}\}/g, (_, k) => variables.get(k));
const results = [];
let assertions = 0;
async function walk(items, path = '') {
 for (const item of items) {
  if (item.item) { await walk(item.item, `${item.name} / `); continue; }
  const req = item.request, url = expand(req.url.raw);
  const body = req.body?.raw ? expand(req.body.raw) : undefined;
  const response = await fetch(url, { method: req.method, headers: Object.fromEntries((req.header ?? []).map(h => [h.key,h.value])), body });
  const raw = await response.text();
  const tests = [];
  const pm = {
   test(name, fn) { try { fn(); tests.push({name, passed:true}); } catch(e) { tests.push({name,passed:false,error:e.message}); } assertions++; },
   expect(value) { return { to: { eql(expected) { assert.deepEqual(value, expected); }, match(pattern) { assert.match(value, pattern); } } }; },
   response: { json: () => JSON.parse(raw), text: () => raw, to: { have: { status(code) { assert.equal(response.status,code); } } } },
   collectionVariables: { get: k => variables.get(k), set: (k,v) => variables.set(k,v) }
  };
  for (const event of item.event ?? []) if (event.listen === 'test') vm.runInNewContext(event.script.exec.join('\n'), {pm}, {timeout:1000});
  results.push({name:path+item.name, method:req.method,url,input:body?JSON.parse(body):null,status:response.status,body:raw?JSON.parse(raw):null,tests});
 }
}
await walk(collection.item);
const failed=results.flatMap(r=>r.tests.filter(t=>!t.passed).map(t=>({request:r.name,...t})));
const summary={requests:results.length,assertions,failed};
await mkdir(new URL('../results/',import.meta.url),{recursive:true});
await writeFile(new URL('../results/postman-collection.json',import.meta.url),JSON.stringify({runner:'Node fetch + Postman test scripts in vm, not GUI',...summary,results},null,2));
console.log(JSON.stringify(summary,null,2));process.exitCode=failed.length?1:0;
