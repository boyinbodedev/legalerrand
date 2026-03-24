import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from '../common/database/base.repository';
import { PracticeArea } from './entities/practice-area.entity';

@Injectable()
export class PracticeAreasRepository extends BaseRepository<PracticeArea> {
  constructor(
    @InjectRepository(PracticeArea)
    repository: Repository<PracticeArea>,
  ) {
    super(repository);
  }
}
