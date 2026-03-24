import { Entity, Column, OneToMany, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Question } from './question.entity';
import { User } from '../../users/entities/user.entity';

export enum ExamType {
  PRACTICE = 'PRACTICE',
  SIMULATED_BAR = 'SIMULATED_BAR',
}

@Entity('exams')
export class Exam extends BaseEntity {
  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: ExamType, default: ExamType.PRACTICE })
  type: ExamType;

  @Column()
  subject: string;

  @Column({ type: 'int', default: 60 })
  timeLimitMinutes: number;

  @OneToMany(() => Question, (question) => question.exam, { cascade: true })
  questions: Question[];

  @ManyToOne(() => User, (user) => user.id)
  creator: User;
}
