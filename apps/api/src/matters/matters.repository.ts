import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from '../common/database/base.repository';
import { Matter } from './entities/matter.entity';

@Injectable()
export class MattersRepository extends BaseRepository<Matter> {
  constructor(
    @InjectRepository(Matter)
    repository: Repository<Matter>,
  ) {
    super(repository);
  }

  async findUserMatters(userId: string) {
    return this.repository.find({
      where: [
        { client: { id: userId } },
        { lawyer: { id: userId } },
      ],
      relations: ['client', 'lawyer', 'client.profile', 'lawyer.profile'],
      order: { updatedAt: 'DESC' }
    });
  }
}
