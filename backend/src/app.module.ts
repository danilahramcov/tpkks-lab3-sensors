import { AlertsModule } from './alerts/alerts.module.js';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseOptions } from './database/options.js';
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
  imports: [AlertsModule,ConfigModule.forRoot({isGlobal:true}),TypeOrmModule.forRootAsync({useFactory:databaseOptions}),TemperatureSensorsModule, HumiditySensorsModule],
  controllers: [AppController],
})
export class AppModule {}
