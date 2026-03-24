import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersRepository } from '../users/users.repository';
import { ProfilesRepository } from '../users/profiles.repository';
import { LawyerClient } from './entities/lawyer-client.entity';

@Injectable()
export class ClientsService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly profilesRepository: ProfilesRepository,
    @InjectRepository(LawyerClient)
    private readonly lawyerClientRepo: Repository<LawyerClient>,
  ) {}

  async findOne(id: string) {
    const client = await this.usersRepository.findOne({
      where: { id, role: 'client' } as any,
      relations: ['profile'],
    });
    if (!client) throw new NotFoundException('Client not found');
    return client;
  }

  async verifyKYC(id: string, bvn: string) {
    const client = await this.findOne(id);
    // Mock BVN Verification Logic
    const isValid = bvn.length === 11;
    
    if (isValid) {
      client.profile.isVerified = true;
      client.profile.bvn = bvn; 
      await this.profilesRepository.save(client.profile);
    }
    
    return { verified: isValid, client };
  }

  // CRM Features
  async createLawyerClient(lawyerId: string, data: Partial<LawyerClient>) {
    const client = this.lawyerClientRepo.create({
      ...data,
      lawyer: { id: lawyerId } as any,
    });
    return this.lawyerClientRepo.save(client);
  }

  async findAllByLawyer(lawyerId: string) {
    return this.lawyerClientRepo.find({
      where: { lawyer: { id: lawyerId } },
      order: { createdAt: 'DESC' },
    });
  }

  async findLawyerClientById(id: string) {
    const client = await this.lawyerClientRepo.findOne({ where: { id } });
    if (!client) throw new NotFoundException('Lawyer client record not found');
    return client;
  }

  async updateLawyerClient(id: string, data: Partial<LawyerClient>) {
    await this.findLawyerClientById(id);
    await this.lawyerClientRepo.update(id, data);
    return this.findLawyerClientById(id);
  }

  async deleteLawyerClient(id: string) {
    const client = await this.findLawyerClientById(id);
    return this.lawyerClientRepo.remove(client);
  }
}
