import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from '../../users/entities/user.entity';

export enum AiSessionType {
  DRAFTING = 'drafting',
  REVIEW = 'review',
  RESEARCH = 'research',
  TRIAGE = 'triage',
}

@Entity('ai_sessions')
export class AiSession extends BaseEntity {
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({
    type: 'enum',
    enum: AiSessionType,
  })
  sessionType: AiSessionType;

  @Column({ nullable: true })
  modelUsed: string;

  @Column({ length: 2, default: 'NG' })
  jurisdiction: string;

  @Column({ type: 'int', default: 0 })
  tokensIn: number;

  @Column({ type: 'int', default: 0 })
  tokensOut: number;

  @Column({ type: 'smallint', nullable: true })
  lawyerRating: number;

  @Column({ type: 'json', nullable: true })
  metadata: any;
}
