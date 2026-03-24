import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course } from './entities/course.entity';
import { Assignment } from './entities/assignment.entity';
import { Submission } from './entities/submission.entity';
import { Exam } from './entities/exam.entity';
import { Question } from './entities/question.entity';
import { ExamAttempt } from './entities/exam-attempt.entity';
import { ClinicLog } from './entities/clinic-log.entity';
import { JobListing } from './entities/job-listing.entity';
import { Sponsorship } from './entities/sponsorship.entity';
import { Placement } from './entities/placement.entity';
import { AcademyService } from './academy.service';
import { AcademyController } from './academy.controller';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Course, 
      Assignment, 
      Submission,
      Exam,
      Question,
      ExamAttempt,
      ClinicLog,
      JobListing,
      Sponsorship,
      Placement
    ]),
    AiModule,
  ],
  controllers: [AcademyController],
  providers: [AcademyService],
  exports: [AcademyService],
})
export class AcademyModule {}
