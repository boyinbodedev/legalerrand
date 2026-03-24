import { Entity, Column, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Exam } from './exam.entity';

@Entity('questions')
export class Question extends BaseEntity {
  @Column({ type: 'text' })
  text: string;

  @Column({ type: 'json' })
  options: string[];

  @Column()
  correctOptionIndex: number;

  @Column({ type: 'text', nullable: true })
  explanation: string;

  @ManyToOne(() => Exam, (exam) => exam.questions)
  exam: Exam;
}
