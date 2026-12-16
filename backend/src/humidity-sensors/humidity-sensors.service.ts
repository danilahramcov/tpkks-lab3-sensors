import { Injectable } from '@nestjs/common';
import { SensorStore } from '../sensors/sensor.store.js';

@Injectable()
export class HumiditySensorsService extends SensorStore<'%'> {}
