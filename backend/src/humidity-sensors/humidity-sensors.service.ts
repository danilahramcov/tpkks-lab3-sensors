import { AlertsService } from '../alerts/alerts.service.js';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HumiditySensor } from '../database/entities.js';
import { DatabaseStore } from '../database/store.js';
@Injectable()
export class HumiditySensorsService extends DatabaseStore<HumiditySensor> {
 constructor(@InjectRepository(HumiditySensor) repo:Repository<HumiditySensor>,private readonly alerts:AlertsService) {super(repo);}
 async create(input:any) {const saved=await super.create(input);this.alerts.emitSaved('humidity',saved);return saved;}
}
