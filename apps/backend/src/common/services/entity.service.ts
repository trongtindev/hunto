import { Injectable } from '@nestjs/common';
import { DeepPartial, Repository, SelectQueryBuilder } from 'typeorm';
import { BaseEntity } from '../entities/base.entity';

@Injectable()
export abstract class BaseEntityService<TEntity extends BaseEntity> {
  protected abstract readonly repository: Repository<TEntity>;
  protected readonly entityName: string;

  constructor(entityName: string) {
    this.entityName = entityName;
  }

  createBuilder(
    cb?: (qb: SelectQueryBuilder<TEntity>) => void,
  ): SelectQueryBuilder<TEntity> {
    const qb = this.repository.createQueryBuilder(this.entityName);
    if (cb) cb(qb);
    return qb;
  }

  getOne(id: string): Promise<TEntity> {
    return this.createBuilder((qb) => {
      qb.where(`${this.entityName}.id = :id`, { id });
    }).getOne();
  }

  getOneOrFail(id: string): Promise<TEntity> {
    return this.createBuilder((qb) => {
      qb.where(`${this.entityName}.id =:id`, { id });
    }).getOneOrFail();
  }

  async create(entityLike: DeepPartial<TEntity>): Promise<TEntity> {
    const entity = await this.repository.save(entityLike);
    return await this.getOneOrFail(entity.id);
  }
}
