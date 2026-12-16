import {test} from 'node:test';
import assert from 'node:assert/strict';
import {apiBaseUrl,formatReadings,statistics,UPDATE_INTERVAL_MS} from '../lib/readings.ts';
const row=(n:number,value=22,unit='C')=>({id:`record-${n}`,sensorName:'Test',value,unit,timestamp:new Date(Date.UTC(2026,11,16,18,n)).toISOString()});
test('Порожній серверний масив залишається порожнім',()=>assert.deepEqual(formatReadings([],'temperature'),[]));
test('Початкової вигаданої статистики для порожнього масиву немає',()=>assert.equal(statistics([]),null));
test('Час API відображається за Києвом',()=>assert.equal(formatReadings([row(0)],'temperature')[0].time,'20:00:00'));
test('Обидва ресурси зберігають точні значення API',()=>{
  assert.equal(formatReadings([row(0,23.7)],'temperature')[0].value,23.7);
  assert.equal(formatReadings([row(0,58.5,'%')],'humidity')[0].value,58.5);
});
test('Масив сортується за часом, залишаються останні 12 записів',()=>{
  const source=Array.from({length:15},(_,i)=>row(i));const reversed=source.toReversed();const copy=structuredClone(reversed);
  const r=formatReadings(reversed,'temperature');assert.equal(r.length,12);assert.equal(r[0].id,'record-3');assert.equal(r.at(-1)?.id,'record-14');assert.deepEqual(reversed,copy);
});
test('Неправильний формат і тип числа відхиляються',()=>{
  for(const payload of [{},null,[{...row(0),value:'22'}],[{...row(0),value:NaN}],[{...row(0),timestamp:'wrong'}]])assert.throws(()=>formatReadings(payload,'temperature'));
});
test('Неправильна одиниця та вихід за межі вологості відхиляються',()=>{
  for(const payload of [[row(0,50,'C')],[row(0,-1,'%')],[row(0,101,'%')]])assert.throws(()=>formatReadings(payload,'humidity'));
});
test('Нуль і сто відсотків допустимі',()=>{
  assert.equal(formatReadings([row(0,0,'%')],'humidity')[0].value,0);assert.equal(formatReadings([row(0,100,'%')],'humidity')[0].value,100);
});
test('Повторені UUID відхиляються',()=>assert.throws(()=>formatReadings([row(1),row(1)],'temperature')));
test('Статистика обчислюється з отриманих значень',()=>assert.deepEqual(statistics(formatReadings([row(0,21),row(1,25),row(2,23)],'temperature')),{current:23,min:21,max:25}));
test('Base URL очищає кінцевий слеш, зберігає https',()=>assert.equal(apiBaseUrl('https://example.onrender.com/'),'https://example.onrender.com'));
test('Відсутній чи небезпечний base URL відхиляється',()=>{for(const s of [undefined,'','file:///tmp/api','https://u:p@example.com','https://example.com?token=x'])assert.throws(()=>apiBaseUrl(s));});
test('Інтервал опитування API — 10 секунд',()=>assert.equal(UPDATE_INTERVAL_MS,10000));
