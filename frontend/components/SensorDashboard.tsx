'use client';
import SensorAlerts from './SensorAlerts';
import { useCallback, useEffect, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fetchReadings, SENSOR_CONFIG, statistics, UPDATE_INTERVAL_MS, type Reading, type SensorKind } from '@/lib/readings';

export default function SensorDashboard({kind}: {kind:SensorKind}) {
  const config=SENSOR_CONFIG[kind];
  const base=process.env.NEXT_PUBLIC_API_URL;
  const [readings,setReadings]=useState<Reading[]>([]);
  const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
  const [error,setError]=useState('');
  const [running,setRunning]=useState(true);
  const [loadedAt,setLoadedAt]=useState('');
  const load=useCallback(async (signal:AbortSignal)=>{
    try {
      const rows=await fetchReadings(base,kind,signal);
      if(signal.aborted)return;
      setReadings(rows);setStatus('ready');setError('');
      setLoadedAt(new Date().toLocaleTimeString('uk-UA',{hour12:false,timeZone:'Europe/Kyiv'}));
    } catch(e) {
      if(signal.aborted)return;
      setError(e instanceof Error?e.message:'Не вдалося отримати дані');setStatus('error');
    }
  },[base,kind]);
  useEffect(()=>{
    const controller=new AbortController();
    let pending=false;
    const refresh=async()=>{if(pending)return;pending=true;try{await load(controller.signal);}finally{pending=false;}};
    void refresh();
    const timer=running?setInterval(()=>void refresh(),UPDATE_INTERVAL_MS):undefined;
    return ()=>{controller.abort();clearInterval(timer);};
  },[load,running]);
  const stats=statistics(readings);
  return <div>
    <SensorAlerts kind={kind}/>
    <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
      <div><p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal-700">Моніторинг через API</p><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{config.title}</h1><p className="mt-3 text-sm leading-6 text-slate-600">{config.description}</p></div>
      <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800">Дані сервера</span>
    </div>
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <button onClick={()=>void load(AbortSignal.timeout(45000))} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">Оновити дані</button>
      <button onClick={()=>setRunning(!running)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold">{running?'Призупинити':'Продовжити'}</button>
      <span className="text-xs text-slate-500">{running?'Запит до API кожні 10 с':'Автооновлення призупинено'}</span>
    </div>
    {status==='loading'&&<p role="status" className="rounded-xl border border-slate-200 bg-white p-6">Завантаження даних… Перший запит до хмарного API може тривати довше.</p>}
    {status==='error'&&<div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800"><p className="font-semibold">Не вдалося оновити дані</p><p className="mt-1">{error}</p><p className="mt-2">Перевірте доступність API та адресу клієнта в CORS. Натисніть «Оновити дані», щоб повторити запит.</p>{readings.length>0&&<p className="mt-2">Нижче залишено останні отримані показники; вони можуть бути застарілими.</p>}</div>}
    {status==='ready'&&readings.length===0&&<section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><h2 className="text-xl font-semibold">Показників ще немає</h2><p className="mt-3 text-sm text-slate-600">Надішліть POST {config.route} через Postman, а потім оновіть дані. Серверне сховище очищується після перезапуску.</p></section>}
    {stats&&<>
      <section aria-label="Статистика показників" className="mb-6 grid gap-4 sm:grid-cols-3">
        {[['Останнє значення',stats.current],['Мінімум за вікно',stats.min],['Максимум за вікно',stats.max]].map(([label,value])=><div key={label} className="rounded-2xl border border-slate-200 bg-white px-6 py-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold tabular-nums">{Number(value).toFixed(1)} <span className="text-lg font-normal text-slate-500">{config.unit}</span></p></div>)}
      </section>
      <section aria-label={`Графік: ${config.title}`} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <h2 className="font-semibold">{config.sensor}</h2><p className="mt-1 text-xs text-slate-500">Останні {readings.length} показників · час за Києвом</p>
        <div className="mt-6 h-72 w-full sm:h-80" role="img" aria-label={`${config.title}: ${readings.length} точок, останнє значення ${stats.current} ${config.unit}`}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{width:800,height:320}}><LineChart data={readings} margin={{top:10,right:15,bottom:10,left:-10}} accessibilityLayer>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/><XAxis dataKey="time" tick={{fontSize:12}} minTickGap={25}/>
            <YAxis domain={kind==='humidity'?[0,100]:['auto','auto']} unit={config.unit} tick={{fontSize:12}}/>
            <Tooltip formatter={value=>[`${value} ${config.unit}`,config.title]}/><Line type="monotone" dataKey="value" stroke={config.color} strokeWidth={2.5} dot={{r:3}} isAnimationActive={false}/>
          </LineChart></ResponsiveContainer>
        </div>
      </section>
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-semibold">Останні вимірювання</h2><ul className="mt-3 divide-y divide-slate-100">{readings.slice(-5).toReversed().map(r=><li key={r.id} className="flex justify-between gap-3 py-3 text-sm"><time dateTime={r.timestamp}>{r.time}</time><span className="font-semibold tabular-nums">{r.value.toFixed(1)} {config.unit}</span></li>)}</ul></section>
    </>}
    <p className="mt-5 break-all text-xs leading-6 text-slate-500">Джерело: {base??'не налаштовано'}{config.route}</p>
    <p data-testid="api-status" aria-live="polite" className="text-xs leading-6 text-slate-500">Стан: {status} · {readings.length} точок{loadedAt?` · отримано о ${loadedAt}`:''}</p>
  </div>;
}
