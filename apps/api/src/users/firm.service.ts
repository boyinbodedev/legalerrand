import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Firm } from './entities/firm.entity';
import { User, UserRole } from './entities/user.entity';

@Injectable()
export class FirmService {
  constructor(
    @InjectRepository(Firm)
    private readonly firmRepository: Repository<Firm>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createFirm(adminId: string, data: { name: string, bio?: string, registrationNumber?: string }) {
    const admin = await this.userRepository.findOne({ where: { id: adminId } });
    if (!admin) throw new NotFoundException('Admin user not found');

    const firm = this.firmRepository.create({
      ...data,
      admin,
      associates: [admin],
      totalEscrowLiquidity: 0
    });

    const savedFirm = await this.firmRepository.save(firm);

    // Update admin's role and firm relationship
    admin.role = UserRole.FIRM;
    admin.firm = savedFirm;
    await this.userRepository.save(admin);

    return savedFirm;
  }

  async addAssociate(firmId: string, email: string) {
    const firm = await this.firmRepository.findOne({ where: { id: firmId }, relations: ['associates'] });
    if (!firm) throw new NotFoundException('Firm not found');

    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) throw new NotFoundException('User with this email not found');
    if (user.firm) throw new ConflictException('User is already associated with a firm');

    user.firm = firm;
    await this.userRepository.save(user);

    return { message: 'Associate added successfully', user };
  }

  async removeAssociate(firmId: string, associateId: string) {
    const firm = await this.firmRepository.findOne({ where: { id: firmId } });
    if (!firm) throw new NotFoundException('Firm not found');

    const user = await this.userRepository.findOne({ where: { id: associateId, firm: { id: firmId } } });
    if (!user) throw new NotFoundException('Associate not found in this firm');

    user.firm = null;
    await this.userRepository.save(user);

    return { message: 'Associate removed successfully' };
  }

  async updateAssociateRole(firmId: string, associateId: string, role: UserRole) {
    const user = await this.userRepository.findOne({ where: { id: associateId, firm: { id: firmId } } });
    if (!user) throw new NotFoundException('Associate not found in this firm');

    user.role = role;
    return this.userRepository.save(user);
  }

  async getFirmDetails(firmId: string) {
    const firm = await this.firmRepository.findOne({ 
      where: { id: firmId }, 
      relations: ['associates', 'associates.profile', 'admin', 'admin.profile'] 
    });
    if (!firm) throw new NotFoundException('Firm not found');
    return firm;
  }

  async getFirmByAdmin(adminId: string) {
    const firm = await this.firmRepository.findOne({ 
      where: { admin: { id: adminId } },
      relations: ['associates', 'associates.profile']
    });
    if (!firm) throw new NotFoundException('Firm not found for this admin');
    return firm;
  }
}
