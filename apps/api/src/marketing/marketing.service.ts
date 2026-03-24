import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MarketingCampaign, CampaignStatus } from './entities/marketing-campaign.entity';
import { MailService } from '../common/mail/mail.service';

@Injectable()
export class MarketingService {
  constructor(
    @InjectRepository(MarketingCampaign)
    private readonly campaignRepo: Repository<MarketingCampaign>,
    private readonly mailService: MailService,
  ) {}

  async createCampaign(lawyerId: string, data: Partial<MarketingCampaign>) {
    const campaign = this.campaignRepo.create({
      ...data,
      lawyer: { id: lawyerId } as any,
    });
    return this.campaignRepo.save(campaign);
  }

  async findAllByLawyer(lawyerId: string) {
    return this.campaignRepo.find({
      where: { lawyer: { id: lawyerId } },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const campaign = await this.campaignRepo.findOne({ where: { id } });
    if (!campaign) throw new NotFoundException('Campaign not found');
    return campaign;
  }

  async sendCampaign(id: string) {
    const campaign = await this.findOne(id);
    if (campaign.status === CampaignStatus.SENT) {
      throw new Error('Campaign already sent');
    }

    if (!campaign.recipientEmails || campaign.recipientEmails.length === 0) {
      throw new Error('No recipients defined for this campaign');
    }

    await this.mailService.sendMail(
      campaign.recipientEmails,
      campaign.subject,
      campaign.content
    );

    campaign.status = CampaignStatus.SENT;
    campaign.sentAt = new Date();
    return this.campaignRepo.save(campaign);
  }

  async updateCampaign(id: string, data: Partial<MarketingCampaign>) {
    await this.findOne(id);
    await this.campaignRepo.update(id, data);
    return this.findOne(id);
  }

  async deleteCampaign(id: string) {
    const campaign = await this.findOne(id);
    return this.campaignRepo.remove(campaign);
  }
}
