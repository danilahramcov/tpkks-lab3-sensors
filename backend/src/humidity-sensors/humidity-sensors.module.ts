import { Module } from '@nestjs/common';
import { HumiditySensorsController } from './humidity-sensors.controller.js';
import { HumiditySensorsService } from './humidity-sensors.service.js';

@Module({
  controllers: [HumiditySensorsController],
  providers: [HumiditySensorsService],
})
export class HumiditySensorsModule {}
