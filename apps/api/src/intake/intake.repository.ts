import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from '../common/database/base.repository';
import { IntakeForm } from './entities/intake-form.entity';

@Injectable()
export class IntakeRepository extends BaseRepository<IntakeForm> {
  constructor(
    @InjectRepository(IntakeForm)
    repository: Repository<IntakeForm>,
  ) {
    super(repository);
  }
}
