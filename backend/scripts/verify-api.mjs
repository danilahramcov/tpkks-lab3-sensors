import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const base = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
const collection = JSON.parse(await readFile(new URL('../postman/sensors.postman_collection.json', import.meta.url)));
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
const collectionCount = results.length;
const collectionAssertions = assertions;
// Додаткові перевірки меж, типів, timestamp та незалежності сховищ.
async function check(name, method, route, input, expected, verify=()=>{}) {
 const res = await fetch(base+route,{method,headers:{'Content-Type':'application/json'},body:input===undefined?undefined:JSON.stringify(input)});
 const raw=await res.text(), data=raw?JSON.parse(raw):null;
 const tests=[];
 try {assert.equal(res.status,expected);verify(data);tests.push({name:`HTTP ${expected} та вміст`,passed:true});}
 catch(e){tests.push({name:`HTTP ${expected} та вміст`,passed:false,error:e.message});}
 results.push({name,method,url:base+route,input:input??null,expectedStatus:expected,status:res.status,body:data,tests});
 return data;
}
const h={sensorName:'Boundary',value:0,unit:'%'};
for (const value of [0,100]) {
 const row=await check(`Допустима межа ${value}%`,'POST','/humidity-sensors',{...h,value},201,d=>assert.equal(d.value,value));
 await check('Очищення граничного запису','DELETE',`/humidity-sensors/${row.id}`,undefined,204);
}
for(const [name,input] of [
 ['нижня межа',{...h,value:-1}],['верхня межа',{...h,value:101}],['рядкове число',{...h,value:'58.5'}],
 ['порожнє ім’я',{...h,sensorName:'   '}],['відсутнє поле',{sensorName:'H',unit:'%'}],
 ['невалідна дата',{...h,timestamp:'2026-02-30T12:00:00Z'}],['timestamp null',{...h,timestamp:null}],
 ['призначений клієнтом id',{...h,id:'client-id'}]
]) await check(name,'POST','/humidity-sensors',input,400);
const row=await check('Явний timestamp','POST','/humidity-sensors',{...h,timestamp:'2026-01-01T12:00:00Z'},201,d=>assert.equal(d.timestamp,'2026-01-01T12:00:00.000Z'));
await check('Ізоляція ресурсів','GET',`/sensors/${row.id}`,undefined,404);
await check('PATCH зберігає timestamp та UUID','PATCH',`/humidity-sensors/${row.id}`,{value:62},200,d=>{assert.equal(d.id,row.id);assert.equal(d.timestamp,row.timestamp);assert.equal(d.value,62);});
await check('Некоректний UUID','GET','/humidity-sensors/not-a-uuid',undefined,400);
await check('Очищення','DELETE',`/humidity-sensors/${row.id}`,undefined,204);
await check('Повторне видалення','DELETE',`/humidity-sensors/${row.id}`,undefined,404);
for(const route of ['/sensors','/humidity-sensors']) await check('Порожній список '+route,'GET',route,undefined,200,d=>assert.deepEqual(d,[]));
const failed=results.flatMap(r=>r.tests.filter(t=>!t.passed).map(t=>({request:r.name,...t})));
const report={date:new Date().toISOString(),base,runner:'Node.js fetch + виконання test-скриптів колекції у vm; не Newman і не Postman GUI',collectionRequests:collectionCount,collectionAssertions,requests:results.length,checks:results.reduce((n,r)=>n+r.tests.length,0),failed,results};
await mkdir(new URL('../../results/',import.meta.url),{recursive:true});
await writeFile(new URL('../../results/api-results.json',import.meta.url),JSON.stringify(report,null,2));
console.log(JSON.stringify({collectionRequests:collectionCount,collectionAssertions,requests:report.requests,checks:report.checks,failed},null,2));
process.exitCode=failed.length?1:0;
