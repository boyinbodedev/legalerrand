import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Matter } from './matter.entity';
import { User } from '../../users/entities/user.entity';

export enum CourtEventType {
  HEARING = 'hearing',
  FILING_DEADLINE = 'filing_deadline',
  TRIAL = 'trial',
  JUDGMENT = 'judgment',
  CONFERENCE = 'conference',
  ADJOURNMENT = 'adjournment',
}

@Entity('court_events')
export class CourtEvent extends BaseEntity {
  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: CourtEventType,
  })
  eventType: CourtEventType;

  @Column({ type: 'timestamp' })
  eventDate: Date;

  @Column({ nullable: true })
  courtName: string;

  @Column({ nullable: true })
  judgeName: string;

  @Column({ nullable: true })
  caseNumber: string;

  @ManyToOne(() => Matter)
  @JoinColumn({ name: 'matter_id' })
  matter: Matter;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'assigned_lawyer_id' })
  assignedLawyer: User;

  @Column({ default: false })
  isCompleted: boolean;

  @Column({ type: 'text', nullable: true })
  outcome: string; // e.g., "Adjourned to Oct 12"
}
