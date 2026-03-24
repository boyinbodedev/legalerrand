import { Injectable, NotFoundException } from '@nestjs/common';
import { BillingRepository } from './billing.repository';
import { TimeEntry } from './entities/time-entry.entity';
import { User } from '../users/entities/user.entity';
import { Matter } from '../matters/entities/matter.entity';
import { Firm } from '../users/entities/firm.entity';
import { In, Between } from 'typeorm';

@Injectable()
export class BillingService {
  constructor(
    private readonly billingRepository: BillingRepository,
  ) {}

  async recordTime(data: Partial<TimeEntry> & { lawyerId: string; matterId?: string; firmId: string }) {
    return this.billingRepository.create({
      ...data,
      lawyer: { id: data.lawyerId } as User,
      matter: data.matterId ? { id: data.matterId } as Matter : undefined,
      firm: { id: data.firmId } as Firm,
      date: data.date || new Date(),
    });
  }

  async findByFirm(firmId: string, startDate?: Date, endDate?: Date) {
    const where: any = { firm: { id: firmId } };
    if (startDate && endDate) {
      where.date = Between(startDate, endDate);
    }
    return this.billingRepository.findAll({
      where,
      relations: ['lawyer', 'lawyer.profile', 'matter'],
      order: { date: 'DESC' }
    });
  }

  async findByLawyer(lawyerId: string, startDate?: Date, endDate?: Date) {
    const where: any = { lawyer: { id: lawyerId } };
    if (startDate && endDate) {
      where.date = Between(startDate, endDate);
    }
    return this.billingRepository.findAll({
      where,
      relations: ['matter'],
      order: { date: 'DESC' }
    });
  }

  async getFirmTimeReport(firmId: string, startDate: Date, endDate: Date) {
    const entries = await this.findByFirm(firmId, startDate, endDate);
    
    const billableHours = entries.filter(e => e.isBillable).reduce((sum, e) => sum + Number(e.hours), 0);
    const nonBillableHours = entries.filter(e => !e.isBillable).reduce((sum, e) => sum + Number(e.hours), 0);
    const totalPotentialRevenue = entries
      .filter(e => e.isBillable && e.hourlyRate)
      .reduce((sum, e) => sum + (Number(e.hours) * Number(e.hourlyRate)), 0);

    return {
      billableHours,
      nonBillableHours,
      totalHours: billableHours + nonBillableHours,
      utilizationRate: (billableHours / (billableHours + nonBillableHours)) * 100 || 0,
      totalPotentialRevenue,
      entryCount: entries.length,
    };
  }

  async getLawyerPerformanceReport(lawyerId: string, startDate: Date, endDate: Date) {
    const entries = await this.findByLawyer(lawyerId, startDate, endDate);
    
    const billableHours = entries.filter(e => e.isBillable).reduce((sum, e) => sum + Number(e.hours), 0);
    const nonBillableHours = entries.filter(e => !e.isBillable).reduce((sum, e) => sum + Number(e.hours), 0);

    return {
      billableHours,
      nonBillableHours,
      totalHours: billableHours + nonBillableHours,
      utilizationRate: (billableHours / (billableHours + nonBillableHours)) * 100 || 0,
    };
  }
}
