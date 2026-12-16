import { IsISO8601, IsString, Matches, ValidateIf } from 'class-validator';

export class SensorDetailsDto {
  @IsString()
  @Matches(/\S/, { message: 'sensorName must not be blank' })
  sensorName!: string;

  @ValidateIf((_dto, timestamp) => timestamp !== undefined)
  @IsISO8601({ strict: true })
  timestamp?: string;
}
