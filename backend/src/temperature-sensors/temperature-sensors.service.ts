import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TemperatureSensor } from '../database/entities.js';
import { DatabaseStore } from '../database/store.js';
@Injectable()
export class TemperatureSensorsService extends DatabaseStore<TemperatureSensor> {
 constructor(@InjectRepository(TemperatureSensor) repo:Repository<TemperatureSensor>) {super(repo);}
}
