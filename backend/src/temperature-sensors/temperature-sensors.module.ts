import { Module } from '@nestjs/common';
import { TemperatureSensorsController } from './temperature-sensors.controller.js';
import { TemperatureSensorsService } from './temperature-sensors.service.js';

@Module({
  controllers: [TemperatureSensorsController],
  providers: [TemperatureSensorsService],
})
export class TemperatureSensorsModule {}
