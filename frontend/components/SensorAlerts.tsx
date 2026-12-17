'use client';
import { useEffect,useState } from 'react';
import { SENSOR_CONFIG,type SensorKind } from '@/lib/readings';
interface Alert {id:string;kind:SensorKind;message:string;value:number;unit:string;sensorName:string;timestamp:string;severity:'critical'}
export default function SensorAlerts({kind}:{kind:SensorKind}) {
 const [alerts,setAlerts]=useState<Alert[]>([]);
 const [status,setStatus]=useState(process.env.NEXT_PUBLIC_API_URL?'Підключення…':'Адресу API не налаштовано');
 useEffect(()=>{
  const base=process.env.NEXT_PUBLIC_API_URL;
  if(!base)return;
  const stream=new EventSource(`${base.replace(/\/$/,'')}${SENSOR_CONFIG[kind].route}/alerts`);
  stream.onopen=()=>setStatus('Підключено');
  stream.onerror=()=>setStatus('З’єднання втрачено. Перепідключення…');
  stream.onmessage=event=>{
   try {const a=JSON.parse(event.data) as Alert;
    if(a.kind!==kind||a.severity!=='critical'||typeof a.id!=='string'||typeof a.value!=='number'||!Number.isFinite(a.value)||typeof a.message!=='string'||!Number.isFinite(Date.parse(a.timestamp)))return;
    setAlerts(old=>[a,...old.filter(x=>x.id!==a.id)].slice(0,5));
   }catch{setStatus('Отримано некоректне повідомлення');}
  };
  return ()=>stream.close();
 },[kind]);
 return <section aria-label="Сповіщення SSE" className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
  <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Сповіщення про критичні значення</h2><span data-testid="sse-status" className="text-xs text-slate-600">SSE: {status}</span></div>
  <p className="mt-2 text-sm text-slate-600">{kind==='temperature'?'Критичний поріг: −10 °C і нижче.':'Критичні межі: 20% і нижче або 80% і вище.'} Нові події надходять одразу після збереження показника.</p>
  {alerts.length===0&&<p className="mt-3 text-sm text-slate-500">Критичних подій після відкриття сторінки ще не було.</p>}
  <div className="mt-3 space-y-2">{alerts.map(a=><div key={a.id} role="alert" className="rounded border-l-4 border-red-500 bg-red-100 p-4 text-red-800"><p className="font-bold">{a.message}</p><p className="mt-1 text-sm">Давач: {a.sensorName} · {new Date(a.timestamp).toLocaleTimeString('uk-UA',{timeZone:'Europe/Kyiv'})}</p><p className="mt-1 break-all text-xs">Запис: {a.id}</p></div>)}</div>
 </section>;
}
