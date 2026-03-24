import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { IntakeForm, IntakeStatus } from './entities/intake-form.entity';
import { IntakeRepository } from './intake.repository';
import { UsersService } from '../users/users.service';
import { MattersService } from '../matters/matters.service';
import { UserRole } from '../users/entities/user.entity';
import { MatterStatus } from '../matters/entities/matter.entity';

@Injectable()
export class IntakeService {
  constructor(
    private readonly intakeRepository: IntakeRepository,
    private readonly usersService: UsersService,
    private readonly mattersService: MattersService,
  ) {}

  async create(data: Partial<IntakeForm>) {
    return this.intakeRepository.create({
      ...data,
      status: IntakeStatus.PENDING,
    });
  }

  async findByFirm(firmId: string) {
    return this.intakeRepository.findAll({
      where: { firm: { id: firmId } } as any,
      relations: ['assignedLawyer', 'assignedLawyer.profile'],
      order: { createdAt: 'DESC' }
    });
  }

  async updateStatus(id: string, status: IntakeStatus, notes?: string) {
    const intake = await this.intakeRepository.findById(id);
    intake.status = status;
    if (notes) intake.conflictCheckNotes = notes;
    return this.intakeRepository.save(intake);
  }

  async convertToMatter(id: string, responsiblePartnerId: string, supervisingAssociateId?: string) {
    const intake = await this.intakeRepository.findOne({
      where: { id },
      relations: ['firm', 'assignedLawyer']
    });

    if (!intake) throw new NotFoundException('Intake form not found');
    if (intake.status === IntakeStatus.CONVERTED) {
      throw new ConflictException('Intake form already converted to matter');
    }

    // 1. Find or create client
    let client = await this.usersService.findByEmail(intake.clientEmail);
    if (!client) {
      // Generate random password for now
      const password = Math.random().toString(36).slice(-10);
      client = await this.usersService.create(
        { 
          email: intake.clientEmail, 
          password, 
          role: UserRole.CLIENT,
          isActive: true
        },
        { 
          fullName: intake.clientName,
          city: intake.practiceArea || 'Lagos' // Default city if not provided
        }
      );
    }

    // 2. Create matter
    const matter = await this.mattersService.createFirmMatter(intake.firm.id, {
      title: intake.matterTitle,
      description: intake.matterDescription,
      matterType: intake.matterType,
      practiceArea: intake.practiceArea,
      clientId: client.id,
      responsiblePartnerId,
      supervisingAssociateId,
    });

    // 3. Update intake status
    intake.status = IntakeStatus.CONVERTED;
    await this.intakeRepository.save(intake);

    return { matter, client };
  }
}
