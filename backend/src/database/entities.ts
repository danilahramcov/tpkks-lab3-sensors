import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
export abstract class ReadingEntity {
 @PrimaryGeneratedColumn('uuid') id!: string;
 @Column({type:'varchar',length:200}) sensorName!: string;
 @Column({type:'double precision'}) value!: number;
 @Column({type:'varchar',length:20}) unit!: string;
 @Column({type:'timestamptz',default:()=> 'CURRENT_TIMESTAMP'}) timestamp!: Date;
 @CreateDateColumn({type:'timestamptz'}) createdAt!: Date;
}
@Entity('temperature_sensors') export class TemperatureSensor extends ReadingEntity {}
@Entity('humidity_sensors') export class HumiditySensor extends ReadingEntity {}
