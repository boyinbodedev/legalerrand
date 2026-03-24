import { Entity, Column, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Assignment } from './assignment.entity';
import { User } from '../../users/entities/user.entity';

@Entity('submissions')
export class Submission extends BaseEntity {
  @ManyToOne(() => Assignment, (assignment) => assignment.submissions)
  assignment: Assignment;

  @ManyToOne(() => User)
  student: User;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'int', nullable: true })
  grade: number;

  @Column({ type: 'text', nullable: true })
  feedback: string;

  @Column({ default: false })
  isGraded: boolean;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  submittedAt: Date;
}
