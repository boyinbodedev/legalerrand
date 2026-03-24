import { Entity, Column, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Exam } from './exam.entity';
import { User } from '../../users/entities/user.entity';

@Entity('exam_attempts')
export class ExamAttempt extends BaseEntity {
  @ManyToOne(() => Exam)
  exam: Exam;

  @ManyToOne(() => User)
  student: User;

  @Column({ type: 'int', default: 0 })
  score: number;

  @Column({ type: 'json' })
  answers: { questionId: string; selectedIndex: number; isCorrect: boolean }[];

  @Column({ type: 'boolean', default: false })
  isCompleted: boolean;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ type: 'text', nullable: true })
  feedback: string;
}
