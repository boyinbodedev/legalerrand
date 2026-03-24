import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Firm } from '../../users/entities/firm.entity';
import { User } from '../../users/entities/user.entity';
import { MatterType } from '../../matters/entities/matter.entity';

export enum IntakeStatus {
  PENDING = 'pending',
  REVIEWED = 'reviewed',
  CONFLICT_CHECK_IN_PROGRESS = 'conflict_check_in_progress',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CONVERTED = 'converted',
}

@Entity('intake_forms')
export class IntakeForm extends BaseEntity {
  @Column()
  clientName: string;

  @Column()
  clientEmail: string;

  @Column({ nullable: true })
  clientPhone: string;

  @Column()
  matterTitle: string;

  @Column({ type: 'text' })
  matterDescription: string;

  @Column({
    type: 'enum',
    enum: MatterType,
  })
  matterType: MatterType;

  @Column({ nullable: true })
  practiceArea: string;

  @Column({
    type: 'enum',
    enum: IntakeStatus,
    default: IntakeStatus.PENDING,
  })
  status: IntakeStatus;

  @Column({ type: 'text', nullable: true })
  conflictCheckNotes: string;

  @ManyToOne(() => Firm)
  @JoinColumn({ name: 'firm_id' })
  firm: Firm;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'assigned_lawyer_id' })
  assignedLawyer: User;
}
