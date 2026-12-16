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
  CreateTemperatureSensorDto,
  UpdateTemperatureSensorDto,
} from './temperature-sensor.dto.js';
import { TemperatureSensorsService } from './temperature-sensors.service.js';

@Controller('sensors')
export class TemperatureSensorsController {
  constructor(private readonly sensors: TemperatureSensorsService) {}

  @Post()
  create(@Body() dto: CreateTemperatureSensorDto) {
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
    @Body() dto: UpdateTemperatureSensorDto,
  ) {
    return this.sensors.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.sensors.remove(id);
  }
}
