import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersRepository } from '../users/users.repository';
import { ProfilesRepository } from '../users/profiles.repository';
import { Consultation, ConsultationStatus } from './entities/consultation.entity';
import { Matter, MatterStatus } from '../matters/entities/matter.entity';
import { Payment, PaymentStatus, PaymentDirection } from '../payments/entities/payment.entity';
import { Logger } from '@nestjs/common';

@Injectable()
export class LawyersService {
  private readonly logger = new Logger(LawyersService.name);
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly profilesRepository: ProfilesRepository,
    @InjectRepository(Consultation)
    private readonly consultationsRepository: Repository<Consultation>,
    @InjectRepository(Matter)
    private readonly matterRepo: Repository<Matter>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
  ) {}

  async getAnalytics(lawyerId: string) {
    // ... existing code
  }

  async getMyConsultations(userId: string) {
    return this.consultationsRepository.find({
      where: [
        { lawyerId: userId },
        { clientId: userId }
      ],
      relations: ['lawyer', 'lawyer.profile', 'client', 'client.profile'],
      order: { scheduledAt: 'DESC' }
    });
  }

  async findAll(params: {
    specialty?: string;
    city?: string;
    state?: string;
    language?: string;
    minRating?: number;
    minYears?: number;
    maxFee?: number;
    isVerified?: boolean;
    isProBono?: boolean;
    availability?: string;
    triageContext?: string;
    page?: number;
    limit?: number;
    search?: string;
  }) {
    const query = this.usersRepository.createQueryBuilder('user')
      .leftJoinAndSelect('user.profile', 'profile')
      .leftJoinAndSelect('profile.practiceAreas', 'practiceAreas')
      .leftJoinAndSelect('profile.feeRange', 'feeRange')
      .leftJoinAndSelect('profile.certifications', 'certifications')
      .leftJoinAndSelect('profile.caseHistories', 'caseHistories')
      .where('user.role = :role', { role: 'lawyer' });

    if (params.search) {
      query.andWhere(
        '(profile.fullName LIKE :search OR profile.specialty LIKE :search OR profile.bio LIKE :search)',
        { search: `%${params.search}%` },
      );
    }

    if (params.isVerified !== undefined) {
      query.andWhere('profile.isVerified = :isVerified', { isVerified: params.isVerified });
    }

    if (params.specialty) {
      query.andWhere('(profile.specialty LIKE :specialty OR :specialty IN (profile.practiceAreas))', { specialty: `%${params.specialty}%` });
    }

    if (params.city) {
      query.andWhere('profile.city = :city', { city: params.city });
    }

    if (params.state) {
      query.andWhere('profile.state = :state', { state: params.state });
    }

    if (params.minRating) {
      query.andWhere('profile.rating >= :minRating', { minRating: params.minRating });
    }

    if (params.minYears) {
      query.andWhere('profile.yearsOfExperience >= :minYears', { minYears: params.minYears });
    }

    if (params.isProBono !== undefined) {
      query.andWhere('profile.isProBono = :isProBono', { isProBono: params.isProBono });
    }

    if (params.availability) {
      query.andWhere('profile.availabilityStatus = :availability', { availability: params.availability });
    }

    // Best Match logic: Sort by relevance to triageContext if provided
    if (params.triageContext) {
      query.addSelect(`(CASE WHEN profile.specialty LIKE :triage THEN 1 ELSE 2 END)`, 'relevance')
        .setParameter('triage', `%${params.triageContext}%`)
        .addOrderBy('relevance', 'ASC');
    } else {
      query.addOrderBy('profile.rating', 'DESC');
    }

    const page = params.page || 1;
    const limit = Math.min(params.limit || 10, 50);
    const skip = (page - 1) * limit;

    this.logger.log(`Executing lawyer findAll with params: ${JSON.stringify(params)}`);

    const [data, total] = await query
      .take(limit)
      .skip(skip)
      .getManyAndCount();

    this.logger.log(`Found ${total} lawyers total, returning ${data.length}`);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const lawyer = await this.usersRepository.findOne({
      where: { id, role: 'lawyer' } as any,
      relations: ['profile', 'profile.practiceAreas', 'profile.feeRange', 'profile.certifications', 'profile.caseHistories'],
    });
    if (!lawyer) throw new NotFoundException('Lawyer not found');
    return lawyer;
  }

  async findBySlug(slug: string) {
    const lawyer = await this.usersRepository.createQueryBuilder('user')
      .leftJoinAndSelect('user.profile', 'profile')
      .leftJoinAndSelect('profile.practiceAreas', 'practiceAreas')
      .leftJoinAndSelect('profile.feeRange', 'feeRange')
      .leftJoinAndSelect('profile.certifications', 'certifications')
      .leftJoinAndSelect('profile.caseHistories', 'caseHistories')
      .where('user.role = :role', { role: 'lawyer' })
      .andWhere('profile.slug = :slug', { slug })
      .getOne();
    
    if (!lawyer) throw new NotFoundException('Lawyer profile not found');
    return lawyer;
  }

  async verifyBar(id: string, barNumber: string) {
    const lawyer = await this.findOne(id);
    const isValid = barNumber.startsWith('SCN');
    
    if (isValid) {
      const profile = lawyer.profile;
      profile.isVerified = true;
      profile.barNumber = barNumber;
      await this.profilesRepository.save(profile);
    }
    
    return { verified: isValid, lawyer };
  }

  async getAvailability(lawyerId: string) {
    const lawyer = await this.findOne(lawyerId);
    
    // Return standard availability logic along with booked slots
    const defaultRules = {
      monday: ["09:00-17:00"], tuesday: ["09:00-17:00"], 
      wednesday: ["09:00-17:00"], thursday: ["09:00-17:00"], 
      friday: ["09:00-17:00"]
    };

    const bookedSlots = await this.consultationsRepository.find({
      where: { lawyerId, status: ConsultationStatus.SCHEDULED }
    });

    return {
      rules: lawyer.profile?.availabilityRules || defaultRules,
      bookedSlots: bookedSlots.map(b => ({
        id: b.id,
        scheduledAt: b.scheduledAt,
        duration: b.duration
      }))
    };
  }

  async bookConsultation(lawyerId: string, clientId: string, scheduledAt: Date, durationHours: number = 1, agenda?: string) {
    const lawyer = await this.findOne(lawyerId); // Ensure lawyer exists
    
    const hourlyRate = lawyer.profile?.baseHourlyRate || 25000;
    const fee = hourlyRate * durationHours;
    const durationMins = Math.round(durationHours * 60);

    const consultation = this.consultationsRepository.create({
      lawyerId,
      clientId,
      scheduledAt,
      duration: durationMins,
      agenda,
      status: ConsultationStatus.SCHEDULED,
      meetingLink: `https://meet.legalerrand.com/lawyer-${Math.random().toString(36).substring(7)}`,
      fee,
    });

    return this.consultationsRepository.save(consultation);
  }

  async startConsultation(id: string, lawyerId: string) {
    const consultation = await this.consultationsRepository.findOne({ where: { id, lawyerId } });
    if (!consultation) throw new NotFoundException('Consultation not found');
    
    consultation.status = ConsultationStatus.ACTIVE;
    return this.consultationsRepository.save(consultation);
  }

  async endConsultation(id: string, lawyerId: string, notes: string) {
    const consultation = await this.consultationsRepository.findOne({ where: { id, lawyerId } });
    if (!consultation) throw new NotFoundException('Consultation not found');
    
    consultation.status = ConsultationStatus.COMPLETED;
    consultation.notes = notes;
    return this.consultationsRepository.save(consultation);
  }

  async syncNotesToMatter(consultationId: string, lawyerId: string, matterId: string) {
    const consultation = await this.consultationsRepository.findOne({ where: { id: consultationId, lawyerId } });
    const matter = await this.matterRepo.findOne({ where: { id: matterId, lawyer: { id: lawyerId } } });
    
    if (!consultation || !matter) throw new NotFoundException('Consultation or Matter not found');
    
    matter.description += `\n\n--- Consultation Notes (${new Date().toLocaleDateString()}) ---\n${consultation.notes}`;
    return this.matterRepo.save(matter);
  }
}
