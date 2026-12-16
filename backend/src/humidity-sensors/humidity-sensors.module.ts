import { TypeOrmModule } from '@nestjs/typeorm';
import { HumiditySensor } from '../database/entities.js';
import { Module } from '@nestjs/common';
import { HumiditySensorsController } from './humidity-sensors.controller.js';
import { HumiditySensorsService } from './humidity-sensors.service.js';

@Module({
  imports:[TypeOrmModule.forFeature([HumiditySensor])],
  controllers: [HumiditySensorsController],
  providers: [HumiditySensorsService],
})
export class HumiditySensorsModule {}
