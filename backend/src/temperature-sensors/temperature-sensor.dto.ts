import { PartialType } from '@nestjs/mapped-types';
import { IsNumber, IsString, Matches } from 'class-validator';
import { SensorDetailsDto } from '../sensors/sensor.dto.js';

export class CreateTemperatureSensorDto extends SensorDetailsDto {
  @IsNumber()
  value!: number;

  @IsString()
  @Matches(/\S/, { message: 'unit must not be blank' })
  unit!: string;
}

export class UpdateTemperatureSensorDto extends PartialType(
  CreateTemperatureSensorDto,
  { skipNullProperties: false },
) {}
