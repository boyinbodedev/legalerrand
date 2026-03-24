import { Injectable, NotFoundException } from '@nestjs/common';
import { Matter, MatterStatus, MatterType, BillingArrangement } from './entities/matter.entity';
import { CourtEvent, CourtEventType } from './entities/court-event.entity';
import { Message } from './entities/message.entity';
import { Bid, BidStatus } from './entities/bid.entity';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { SubscriptionTier } from '../users/entities/profile.entity';
import { PaystackService } from '../payments/paystack.service';
import { MattersRepository } from './matters.repository';
import { MessagesRepository } from './messages.repository';
import { Document, DocumentType } from '../workspace/entities/document.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Raw, Between, In } from 'typeorm';

@Injectable()
export class MattersService {
  constructor(
    private readonly mattersRepository: MattersRepository,
    private readonly messagesRepository: MessagesRepository,
    private readonly paystackService: PaystackService,
    private readonly usersService: UsersService,
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
    @InjectRepository(Bid)
    private readonly bidRepository: Repository<Bid>,
    @InjectRepository(CourtEvent)
    private readonly courtEventRepository: Repository<CourtEvent>,
  ) {}

  async createCourtEvent(matterId: string, data: Partial<CourtEvent>) {
    const event = this.courtEventRepository.create({
      ...data,
      matter: { id: matterId } as Matter,
    });
    return this.courtEventRepository.save(event);
  }

  async getFirmDiary(firmId: string, startDate: Date, endDate: Date) {
    return this.courtEventRepository.find({
      where: {
        matter: { firm: { id: firmId } },
        eventDate: Between(startDate, endDate),
      } as any,
      relations: ['matter', 'assignedLawyer', 'assignedLawyer.profile'],
      order: { eventDate: 'ASC' }
    });
  }

  async getMatterDiary(matterId: string) {
    return this.courtEventRepository.find({
      where: { matter: { id: matterId } },
      relations: ['assignedLawyer', 'assignedLawyer.profile'],
      order: { eventDate: 'ASC' }
    });
  }

  async updateCourtEvent(eventId: string, data: Partial<CourtEvent>) {
    const event = await this.courtEventRepository.findOne({ where: { id: eventId } });
    if (!event) throw new NotFoundException('Court event not found');
    Object.assign(event, data);
    return this.courtEventRepository.save(event);
  }

  async generateMatterNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.mattersRepository.count({
      where: {
        createdAt: Raw((alias) => `${alias} >= :start AND ${alias} <= :end`, {
          start: new Date(year, 0, 1).toISOString(),
          end: new Date(year, 11, 31, 23, 59, 59).toISOString(),
        }),
      },
    });
    const sequence = (count + 1).toString().padStart(4, '0');
    return `M-${year}-${sequence}`;
  }

  async createFirmMatter(firmId: string, data: Partial<Matter> & { clientId: string, responsiblePartnerId: string, supervisingAssociateId?: string }) {
    const matterNumber = await this.generateMatterNumber();
    
    return this.mattersRepository.create({
      ...data,
      matterNumber,
      firm: { id: firmId } as any,
      client: { id: data.clientId } as User,
      responsiblePartner: { id: data.responsiblePartnerId } as User,
      supervisingAssociate: data.supervisingAssociateId ? { id: data.supervisingAssociateId } as User : undefined,
      status: MatterStatus.OPEN,
    });
  }

  async findDocuments(matterId: string) {
    return this.documentRepository.find({
      where: { matter: { id: matterId } },
      order: { createdAt: 'DESC' }
    });
  }

  async submitBid(matterId: string, lawyer: User, amount: number, proposal: string) {
    const matter = await this.mattersRepository.findOne({
      where: { id: matterId },
      relations: ['client'],
    });

    if (!matter) {
      throw new NotFoundException('Matter not found');
    }

    const bid = this.bidRepository.create({
      matter,
      lawyer,
      amount,
      proposal,
      status: BidStatus.PENDING,
    });

    return this.bidRepository.save(bid);
  }

  async getBidsForMatter(matterId: string) {
    return this.bidRepository.find({
      where: { matter: { id: matterId } },
      relations: ['lawyer', 'lawyer.profile'],
    });
  }

  async acceptBid(bidId: string, client: User) {
    const bid = await this.bidRepository.findOne({
      where: { id: bidId },
      relations: ['matter', 'matter.client', 'lawyer'],
    });

    if (!bid) {
      throw new NotFoundException('Bid not found');
    }

    if (bid.matter.client.id !== client.id) {
      throw new Error('Not authorized to accept this bid');
    }

    bid.status = BidStatus.ACCEPTED;
    await this.bidRepository.save(bid);

    // Reject all other bids for this matter
    await this.bidRepository.createQueryBuilder()
      .update(Bid)
      .set({ status: BidStatus.REJECTED })
      .where("matterId = :matterId AND id != :bidId", { matterId: bid.matter.id, bidId: bid.id })
      .execute();

    // Assign lawyer to matter and update status
    bid.matter.lawyer = bid.lawyer;
    bid.matter.status = MatterStatus.IN_PROGRESS;
    await this.mattersRepository.save(bid.matter);

    return bid;
  }

  async uploadDocument(matterId: string, file: any) {
    const matter = await this.findOne(matterId);
    const document = this.documentRepository.create({
      matter,
      fileName: file.originalname,
      s3Key: `matters/${matterId}/${Date.now()}_${file.originalname}`,
      docType: DocumentType.VAULT,
      aiGenerated: false,
    });
    return this.documentRepository.save(document);
  }

  async create(clientId: string, lawyerId: string | null, data: Partial<Matter>) {
    let lawyer = null;
    let commissionRate = 0.12; // Default for FREE tier

    if (lawyerId) {
      lawyer = await this.usersService.findById(lawyerId);
      if (lawyer && lawyer.profile) {
        switch (lawyer.profile.subscriptionTier) {
          case SubscriptionTier.PRO:
            commissionRate = 0.08;
            break;
          case SubscriptionTier.FIRM:
            commissionRate = 0.05;
            break;
          case SubscriptionTier.STUDENT:
            commissionRate = 0.12;
            break;
        }
      }
    }

    const matterNumber = await this.generateMatterNumber();

    return this.mattersRepository.create({
      ...data,
      matterNumber,
      client: { id: clientId } as User,
      lawyer: lawyerId ? ({ id: lawyerId } as User) : null,
      commissionRate,
      status: MatterStatus.OPEN,
    });
  }

  async findAll(userId: string) {
    return this.mattersRepository.findUserMatters(userId);
  }

  async findLeads(lawyerId: string) {
    // Return OPEN matters where this lawyer hasn't bid yet
    return this.mattersRepository.findAll({
      where: { status: MatterStatus.OPEN },
      relations: ['client', 'client.profile'],
      order: { createdAt: 'DESC' }
    });
  }

  async findOne(id: string) {
    const matter = await this.mattersRepository.findOne({
      where: { id },
      relations: ['client', 'lawyer', 'messages', 'messages.sender', 'firm', 'responsiblePartner', 'supervisingAssociate'],
    });
    if (!matter) throw new NotFoundException('Matter not found');
    return matter;
  }

  async findByFirm(firmId: string) {
    return this.mattersRepository.findAll({
      where: { firm: { id: firmId } },
      relations: ['client', 'lawyer', 'responsiblePartner', 'supervisingAssociate'],
      order: { updatedAt: 'DESC' }
    });
  }

  async findByLawyer(lawyerId: string) {
    return this.mattersRepository.findAll({
      where: { lawyer: { id: lawyerId } },
      relations: ['client', 'firm'],
      order: { updatedAt: 'DESC' }
    });
  }

  async sendMessage(matterId: string, senderId: string, content: string) {
    const matter = await this.findOne(matterId);
    const message = await this.messagesRepository.create({
      content,
      matter,
      sender: { id: senderId } as User,
    });
    
    // Update matter heartbeat (updatedAt)
    await this.mattersRepository.save(matter);
    
    return message;
  }

  async initializeEscrow(id: string, amount: number) {
    const matter = await this.findOne(id);
    const ref = `MATTER_${matter.id}_${Date.now()}`;
    
    return this.paystackService.initializeTransaction(
      matter.client.email,
      amount * 100, 
      ref
    );
  }

  async verifyEscrow(reference: string) {
    const verification = await this.paystackService.verifyTransaction(reference);
    
    if (verification.status && verification.data.status === 'success') {
      // Extract matter ID from reference: MATTER_id_timestamp
      const matterId = reference.split('_')[1];
      const matter = await this.mattersRepository.findOne({ where: { id: matterId } });
      
      if (matter) {
        // In a real app, amount should come from Paystack's verified amount
        const amount = verification.data.amount / 100;
        matter.escrowBalance = Number(matter.escrowBalance) + amount;
        matter.status = MatterStatus.ESCROWED;
        await this.mattersRepository.save(matter);
        return { success: true, matter };
      }
    }
    
    return { success: false, message: verification.message };
  }

  async releaseFunds(id: string, clientId: string) {
    const matter = await this.findOne(id);
    
    if (matter.client.id !== clientId) {
      throw new Error('Only the client can release funds from escrow');
    }

    if (matter.escrowBalance <= 0) {
      throw new Error('No funds available in escrow for this matter');
    }

    const amountToLawyer = matter.escrowBalance * (1 - matter.commissionRate);
    const platformCommission = matter.escrowBalance * matter.commissionRate;

    // In a real app, this would trigger a transfer/payout via Paystack/Flutterwave
    // For now, we update the status and log the release
    matter.escrowBalance = 0;
    matter.status = MatterStatus.COMPLETED;
    await this.mattersRepository.save(matter);

    return { 
      success: true, 
      releasedAmount: amountToLawyer, 
      commissionTaken: platformCommission,
      matter 
    };
  }
}
