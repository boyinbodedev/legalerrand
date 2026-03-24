import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { CourtEvent, CourtEventType } from './entities/court-event.entity';
import { Matter } from './entities/matter.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class CourtDiaryService {
  constructor(
    @InjectRepository(CourtEvent)
    private readonly courtEventRepo: Repository<CourtEvent>,
  ) {}

  async create(data: Partial<CourtEvent> & { matterId: string; lawyerId?: string }) {
    const event = this.courtEventRepo.create({
      ...data,
      matter: { id: data.matterId } as Matter,
      assignedLawyer: data.lawyerId ? { id: data.lawyerId } as User : undefined,
    });
    return this.courtEventRepo.save(event);
  }

  async findByFirm(firmId: string, startDate?: Date, endDate?: Date) {
    const where: any = { matter: { firm: { id: firmId } } };
    
    if (startDate && endDate) {
      where.eventDate = Between(startDate, endDate);
    } else if (startDate) {
      where.eventDate = MoreThanOrEqual(startDate);
    }

    return this.courtEventRepo.find({
      where,
      relations: ['matter', 'assignedLawyer', 'assignedLawyer.profile'],
      order: { eventDate: 'ASC' },
    });
  }

  async findByMatter(matterId: string) {
    return this.courtEventRepo.find({
      where: { matter: { id: matterId } },
      relations: ['assignedLawyer'],
      order: { eventDate: 'ASC' },
    });
  }

  async findByLawyer(lawyerId: string, startDate?: Date, endDate?: Date) {
    const where: any = { assignedLawyer: { id: lawyerId } };
    
    if (startDate && endDate) {
      where.eventDate = Between(startDate, endDate);
    }

    return this.courtEventRepo.find({
      where,
      relations: ['matter'],
      order: { eventDate: 'ASC' },
    });
  }

  async update(id: string, data: Partial<CourtEvent>) {
    const event = await this.courtEventRepo.findOne({ where: { id } });
    if (!event) throw new NotFoundException('Court event not found');
    
    Object.assign(event, data);
    return this.courtEventRepo.save(event);
  }

  async getUpcomingDeadlines(firmId: string, days: number = 7) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return this.courtEventRepo.find({
      where: {
        matter: { firm: { id: firmId } },
        eventDate: Between(new Date(), futureDate),
        isCompleted: false,
      },
      relations: ['matter', 'assignedLawyer'],
      order: { eventDate: 'ASC' },
    });
  }
}
