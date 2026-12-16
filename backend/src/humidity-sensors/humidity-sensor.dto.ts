import { PartialType } from '@nestjs/mapped-types';
import { Equals, IsNumber, Max, Min } from 'class-validator';
import { SensorDetailsDto } from '../sensors/sensor.dto.js';

export class CreateHumiditySensorDto extends SensorDetailsDto {
  @IsNumber()
  @Min(0)
  @Max(100)
  value!: number;

  @Equals('%')
  unit!: '%';
}

export class UpdateHumiditySensorDto extends PartialType(
  CreateHumiditySensorDto,
  { skipNullProperties: false },
) {}
