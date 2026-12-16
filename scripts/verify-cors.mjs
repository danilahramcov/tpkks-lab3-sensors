import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {writeFile,mkdir} from 'node:fs/promises';
const base=process.env.BASE_URL??'http://127.0.0.1:3003';
const origin=process.env.FRONTEND_URL??'http://127.0.0.1:3004';
const checks=[];
async function verify(name,fn){try{const actual=await fn();checks.push({name,passed:true,actual});}catch(e){checks.push({name,passed:false,error:e.message});}}
await verify('GET дозволяє заданий Origin',async()=>{const r=await fetch(base+'/sensors',{headers:{Origin:origin}});assert.equal(r.status,200);assert.equal(r.headers.get('Access-Control-Allow-Origin'),origin);return {status:r.status,allowOrigin:r.headers.get('Access-Control-Allow-Origin')};});
await verify('OPTIONS POST JSON проходить preflight',async()=>{const r=await fetch(base+'/humidity-sensors',{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'}});assert.equal(r.status,204);assert.equal(r.headers.get('Access-Control-Allow-Origin'),origin);assert.match(r.headers.get('Access-Control-Allow-Methods'),/POST/);assert.match(r.headers.get('Access-Control-Allow-Headers'),/Content-Type/i);return {status:r.status,headers:Object.fromEntries(r.headers)};});
await verify('Сторонній Origin не отримує CORS-дозволу',async()=>{const r=await fetch(base+'/sensors',{headers:{Origin:'https://untrusted.example'}});assert.equal(r.headers.get('Access-Control-Allow-Origin'),null);return {status:r.status,allowOrigin:null};});
await verify('Production без FRONTEND_URL не запускається',async()=>{
 const env={...process.env,NODE_ENV:'production'};delete env.FRONTEND_URL;
 const child=spawn(process.execPath,['dist/main.js'],{cwd:new URL('../backend',import.meta.url),env,stdio:['ignore','pipe','pipe']});let stderr='';child.stderr.on('data',c=>stderr+=c);
 const code=await new Promise(r=>child.on('close',r));assert.notEqual(code,0);assert.match(stderr,/FRONTEND_URL is required/);return {exitCode:code,expectedMessage:true};
});
await mkdir(new URL('../results',import.meta.url),{recursive:true});await writeFile(new URL('../results/cors.json',import.meta.url),JSON.stringify(checks,null,2));console.log(JSON.stringify(checks,null,2));if(checks.some(c=>!c.passed))process.exitCode=1;
