import { Repository, FindOneOptions, DeepPartial, FindManyOptions } from 'typeorm';
import { BaseEntity } from './base.entity';
import { NotFoundException } from '@nestjs/common';

export abstract class BaseRepository<T extends BaseEntity> {
  constructor(protected readonly repository: Repository<T>) {}

  async create(data: DeepPartial<T>): Promise<T> {
    const entity = this.repository.create(data);
    return await this.repository.save(entity);
  }

  async save(entity: T): Promise<T> {
    return await this.repository.save(entity);
  }

  async findAll(options?: FindManyOptions<T>): Promise<T[]> {
    return await this.repository.find(options);
  }

  async count(options?: FindManyOptions<T>): Promise<number> {
    return await this.repository.count(options);
  }

  async findOne(options: FindOneOptions<T>): Promise<T | null> {
    return await this.repository.findOne(options);
  }

  async findById(id: any): Promise<T> {
    const entity = await this.repository.findOne({ where: { id } as any });
    if (!entity) {
      throw new NotFoundException(`Entity with id ${id} not found`);
    }
    return entity;
  }

  async update(id: any, data: DeepPartial<T>): Promise<T> {
    const entity = await this.findById(id);
    Object.assign(entity, data);
    return await this.repository.save(entity);
  }

  async delete(id: any): Promise<void> {
    const entity = await this.findById(id);
    await this.repository.remove(entity);
  }

  createQueryBuilder(alias: string) {
    return this.repository.createQueryBuilder(alias);
  }

  async findPaginated(
    options: FindManyOptions<T> = {},
    page: number = 1,
    limit: number = 10,
    search?: string,
    searchableFields: (keyof T)[] = [],
  ): Promise<{ data: T[]; total: number; totalPages: number }> {
    const skippedItems = (page - 1) * limit;
    
    // Apply search if provided
    if (search && searchableFields.length > 0) {
      const { ILike } = require('typeorm');
      const searchConditions: any[] = searchableFields.map((field) => ({
        [field]: ILike(`%${search}%`),
      }));
      
      if (options.where) {
        const existingWhere = Array.isArray(options.where) ? options.where : [options.where];
        const combinedConditions: any[] = [];
        
        for (const condition of existingWhere) {
          for (const searchCond of searchConditions) {
            combinedConditions.push({ ...condition, ...searchCond });
          }
        }
        options.where = combinedConditions;
      } else {
        options.where = searchConditions;
      }
    }

    const [data, total] = await this.repository.findAndCount({
      ...options,
      take: limit,
      skip: skippedItems,
    });

    return {
      data,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }
}
