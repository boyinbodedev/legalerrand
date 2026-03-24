import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from '../common/database/base.repository';
import { TimeEntry } from './entities/time-entry.entity';

@Injectable()
export class BillingRepository extends BaseRepository<TimeEntry> {
  constructor(
    @InjectRepository(TimeEntry)
    repository: Repository<TimeEntry>,
  ) {
    super(repository);
  }
}
