import { Injectable, OnModuleDestroy, MessageEvent } from '@nestjs/common';
import { Subject, filter, map, merge, interval, of, Observable } from 'rxjs';
export type SensorKind='temperature'|'humidity';
export interface SensorAlert { id:string; kind:SensorKind; message:string; temperature?:number; humidity?:number; value:number; unit:string; sensorName:string; timestamp:string; severity:'critical'; }
@Injectable()
export class AlertsService implements OnModuleDestroy {
 private readonly events=new Subject<SensorAlert>();
 getAlertStream(kind:SensorKind):Observable<MessageEvent> {
  return merge(of({type:'ready',data:{kind,connected:true},retry:3000}),this.events.pipe(filter(a=>a.kind===kind),map(a=>({id:a.id,data:a}))),interval(15000).pipe(map(()=>({type:'heartbeat',data:{time:new Date().toISOString()}}))));
 }
 emitSaved(kind:SensorKind,row:{id:string;value:number;unit:string;sensorName:string;timestamp:Date}) {
  const critical=kind==='temperature'?row.value<=-10:row.value<=20||row.value>=80;
  if(!critical)return;
  this.events.next({id:row.id,kind,message:kind==='temperature'?`Критична температура: ${row.value} °C`:`Критична вологість: ${row.value}%`,value:row.value,unit:row.unit,sensorName:row.sensorName,timestamp:row.timestamp.toISOString(),severity:'critical',...(kind==='temperature'?{temperature:row.value}:{humidity:row.value})});
 }
 onModuleDestroy(){this.events.complete();}
}
