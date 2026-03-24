import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from '../common/database/base.repository';
import { FeeRange } from './entities/fee-range.entity';

@Injectable()
export class FeeRangesRepository extends BaseRepository<FeeRange> {
  constructor(
    @InjectRepository(FeeRange)
    repository: Repository<FeeRange>,
  ) {
    super(repository);
  }
}
