import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from '../common/database/base.repository';
import { Certification } from './entities/certification.entity';

@Injectable()
export class CertificationsRepository extends BaseRepository<Certification> {
  constructor(
    @InjectRepository(Certification)
    repository: Repository<Certification>,
  ) {
    super(repository);
  }
}
