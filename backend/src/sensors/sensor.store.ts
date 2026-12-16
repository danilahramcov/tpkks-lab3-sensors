import { NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

interface SensorInput<Unit extends string> {
  sensorName: string;
  value: number;
  unit: Unit;
  timestamp?: string;
}

export interface Sensor<Unit extends string = string> {
  id: string;
  sensorName: string;
  value: number;
  unit: Unit;
  timestamp: Date;
}

// Кожен сервіс створює власне сховище в пам’яті.
export class SensorStore<Unit extends string = string> {
  private readonly records = new Map<string, Sensor<Unit>>();

  create(input: SensorInput<Unit>): Sensor<Unit> {
    const sensor = {
      id: randomUUID(),
      sensorName: input.sensorName,
      value: input.value,
      unit: input.unit,
      timestamp: input.timestamp ? new Date(input.timestamp) : new Date(),
    };
    this.records.set(sensor.id, sensor);
    return sensor;
  }

  findAll(): Sensor<Unit>[] {
    return [...this.records.values()];
  }

  findOne(id: string): Sensor<Unit> {
    const sensor = this.records.get(id);
    if (!sensor) {
      throw new NotFoundException(`Sensor ${id} not found`);
    }
    return sensor;
  }

  update(id: string, input: Partial<SensorInput<Unit>>): Sensor<Unit> {
    const previous = this.findOne(id);
    const updated = {
      id: previous.id,
      sensorName: input.sensorName ?? previous.sensorName,
      value: input.value ?? previous.value,
      unit: input.unit ?? previous.unit,
      timestamp: input.timestamp ? new Date(input.timestamp) : previous.timestamp,
    };
    this.records.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    if (!this.records.delete(id)) {
      throw new NotFoundException(`Sensor ${id} not found`);
    }
  }
}
