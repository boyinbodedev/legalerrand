import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from '../common/database/base.repository';
import { CaseHistory } from './entities/case-history.entity';

@Injectable()
export class CaseHistoriesRepository extends BaseRepository<CaseHistory> {
  constructor(
    @InjectRepository(CaseHistory)
    repository: Repository<CaseHistory>,
  ) {
    super(repository);
  }
}
