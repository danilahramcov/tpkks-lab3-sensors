import { TypeOrmModule } from '@nestjs/typeorm';
import { TemperatureSensor } from '../database/entities.js';
import { Module } from '@nestjs/common';
import { TemperatureSensorsController } from './temperature-sensors.controller.js';
import { TemperatureSensorsService } from './temperature-sensors.service.js';

@Module({
  imports:[TypeOrmModule.forFeature([TemperatureSensor])],
  controllers: [TemperatureSensorsController],
  providers: [TemperatureSensorsService],
})
export class TemperatureSensorsModule {}
