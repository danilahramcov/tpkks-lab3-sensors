import { AlertsService } from '../alerts/alerts.service.js';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TemperatureSensor } from '../database/entities.js';
import { DatabaseStore } from '../database/store.js';
@Injectable()
export class TemperatureSensorsService extends DatabaseStore<TemperatureSensor> {
 constructor(@InjectRepository(TemperatureSensor) repo:Repository<TemperatureSensor>,private readonly alerts:AlertsService) {super(repo);}
 async create(input:any) {const saved=await super.create(input);this.alerts.emitSaved('temperature',saved);return saved;}
}
