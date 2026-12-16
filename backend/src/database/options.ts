import { DataSourceOptions } from 'typeorm';
import { TemperatureSensor, HumiditySensor } from './entities.js';
import { InitialSensors1797465600000 } from './migration.js';
export function databaseOptions():DataSourceOptions {
 const url=process.env.DATABASE_URL;
 if(!url && !process.env.DB_HOST) throw new Error('DATABASE_URL or DB_HOST is required');
 const ssl=process.env.DB_SSL==='false'?false:{rejectUnauthorized:true};
 return {type:'postgres',...(url?{url}:{host:process.env.DB_HOST,port:Number(process.env.DB_PORT??5432),username:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,database:process.env.DB_NAME}),ssl,entities:[TemperatureSensor,HumiditySensor],migrations:[InitialSensors1797465600000],synchronize:false,migrationsRun:true,logging:false,extra:{max:5,connectionTimeoutMillis:10000}};
}
