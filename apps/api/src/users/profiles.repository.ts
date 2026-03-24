import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from '../common/database/base.repository';
import { Profile } from './entities/profile.entity';

@Injectable()
export class ProfilesRepository extends BaseRepository<Profile> {
  constructor(
    @InjectRepository(Profile)
    repository: Repository<Profile>,
  ) {
    super(repository);
  }
}
