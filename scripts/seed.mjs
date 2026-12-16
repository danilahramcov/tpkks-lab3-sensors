import {writeFile,mkdir} from 'node:fs/promises';
const base=(process.env.BASE_URL??'http://127.0.0.1:3003').replace(/\/$/,'');
const values={temperature:[21.4,21.8,22.1,22.4,22,21.7,22.6,23.1,22.9,23.4,23.8,23.2],humidity:[51,52,53.5,54,55,54.5,56,57.2,58,59,58.5,60.2]};
const results=[];
for(const [kind,readings] of Object.entries(values)){
 const route=kind==='temperature'?'/sensors':'/humidity-sensors';
 for(const [i,value] of readings.entries()){
  const input={sensorName:kind==='temperature'?'Temp':'Humidity',value,unit:kind==='temperature'?'C':'%',timestamp:new Date(Date.UTC(2026,11,16,18,i)).toISOString()};
  const response=await fetch(base+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});
  const body=await response.json();if(response.status!==201)throw Error(JSON.stringify(body));results.push({route,input,status:response.status,body});
 }
}
await mkdir(new URL('../results',import.meta.url),{recursive:true});await writeFile(new URL('../results/seed.json',import.meta.url),JSON.stringify({base,requests:results.length,results},null,2));
console.log(`Created ${results.length} readings at ${base}`);
