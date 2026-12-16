import { Controller, Get, Module } from '@nestjs/common';
import { HumiditySensorsModule } from './humidity-sensors/humidity-sensors.module.js';
import { TemperatureSensorsModule } from './temperature-sensors/temperature-sensors.module.js';

@Controller()
class AppController {
  @Get()
  getStatus() {
    return { status: 'ok' };
  }
}

@Module({
  imports: [TemperatureSensorsModule, HumiditySensorsModule],
  controllers: [AppController],
})
export class AppModule {}
