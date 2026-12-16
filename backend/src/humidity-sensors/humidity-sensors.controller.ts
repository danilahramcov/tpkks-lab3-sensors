import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  CreateHumiditySensorDto,
  UpdateHumiditySensorDto,
} from './humidity-sensor.dto.js';
import { HumiditySensorsService } from './humidity-sensors.service.js';

@Controller('humidity-sensors')
export class HumiditySensorsController {
  constructor(private readonly sensors: HumiditySensorsService) {}

  @Post()
  create(@Body() dto: CreateHumiditySensorDto) {
    return this.sensors.create(dto);
  }

  @Get()
  findAll() {
    return this.sensors.findAll();
  }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.sensors.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateHumiditySensorDto,
  ) {
    return this.sensors.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.sensors.remove(id);
  }
}
