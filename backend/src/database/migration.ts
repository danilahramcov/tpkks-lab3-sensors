import { MigrationInterface, QueryRunner } from 'typeorm';
export class InitialSensors1797465600000 implements MigrationInterface {
 async up(q:QueryRunner):Promise<void> {
 for(const table of ['temperature_sensors','humidity_sensors']) {
 await q.query(`CREATE TABLE "${table}" (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), "sensorName" varchar(200) NOT NULL, value double precision NOT NULL, unit varchar(20) NOT NULL, timestamp timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP, "createdAt" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "${table}_unit" CHECK (unit = '${table==='temperature_sensors'?'C':'%'}') ${table==='humidity_sensors'?', CHECK (value >= 0 AND value <= 100)':''})`);
 await q.query(`CREATE INDEX "${table}_recent" ON "${table}" ("createdAt" DESC, id DESC)`);
 }
 }
 async down():Promise<void> {throw new Error('Destructive rollback disabled; restore from a reviewed backup.');}
}
