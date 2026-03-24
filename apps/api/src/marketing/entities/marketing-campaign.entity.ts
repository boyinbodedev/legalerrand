import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from '../../users/entities/user.entity';

export enum CampaignStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  SCHEDULED = 'scheduled',
}

@Entity('marketing_campaigns')
export class MarketingCampaign extends BaseEntity {
  @ManyToOne(() => User)
  @JoinColumn({ name: 'lawyer_id' })
  lawyer: User;

  @Column({ name: 'lawyer_id' })
  lawyerId: string;

  @Column()
  title: string;

  @Column()
  subject: string;

  @Column({ type: 'text' })
  content: string;

  @Column({
    type: 'enum',
    enum: CampaignStatus,
    default: CampaignStatus.DRAFT,
  })
  status: CampaignStatus;

  @Column({ type: 'timestamp', nullable: true })
  sentAt: Date;

  @Column({ type: 'json', nullable: true })
  recipientEmails: string[];
}
