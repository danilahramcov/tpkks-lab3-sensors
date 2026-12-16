import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { ReadingEntity } from './entities.js';
export class DatabaseStore<T extends ReadingEntity> {
 constructor(protected readonly repo:Repository<T>) {}
 async create(input:any) {return this.repo.save(this.repo.create({...input,timestamp:input.timestamp?new Date(input.timestamp):new Date()} as any) as unknown as T);}
 async findAll() {return this.repo.find({order:{createdAt:'DESC',id:'DESC'} as any,take:50});}
 async findOne(id:string) {const row=await this.repo.findOneBy({id} as any);if(!row)throw new NotFoundException(`Sensor ${id} not found`);return row;}
 async update(id:string,input:any) {const row=await this.findOne(id);return this.repo.save(Object.assign(row,{...input,...(input.timestamp?{timestamp:new Date(input.timestamp)}:{})}));}
 async remove(id:string):Promise<void> {const result=await this.repo.delete(id);if(!result.affected)throw new NotFoundException(`Sensor ${id} not found`);}
}
