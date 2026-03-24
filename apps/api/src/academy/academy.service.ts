import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './entities/course.entity';
import { Assignment } from './entities/assignment.entity';
import { Submission } from './entities/submission.entity';
import { Exam } from './entities/exam.entity';
import { Question } from './entities/question.entity';
import { ExamAttempt } from './entities/exam-attempt.entity';
import { ClinicLog } from './entities/clinic-log.entity';
import { JobListing, JobStatus } from './entities/job-listing.entity';
import { Sponsorship, SponsorshipStatus } from './entities/sponsorship.entity';
import { Placement, PlacementStatus } from './entities/placement.entity';
import { AiService } from '../ai/ai.service';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AcademyService {
  constructor(
    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
    @InjectRepository(Assignment)
    private readonly assignmentRepository: Repository<Assignment>,
    @InjectRepository(Submission)
    private readonly submissionRepository: Repository<Submission>,
    @InjectRepository(Exam)
    private readonly examRepository: Repository<Exam>,
    @InjectRepository(Question)
    private readonly questionRepository: Repository<Question>,
    @InjectRepository(ExamAttempt)
    private readonly examAttemptRepository: Repository<ExamAttempt>,
    @InjectRepository(ClinicLog)
    private readonly clinicLogRepository: Repository<ClinicLog>,
    @InjectRepository(JobListing)
    private readonly jobListingRepository: Repository<JobListing>,
    @InjectRepository(Sponsorship)
    private readonly sponsorshipRepository: Repository<Sponsorship>,
    @InjectRepository(Placement)
    private readonly placementRepository: Repository<Placement>,
    private readonly aiService: AiService,
  ) {}

  async findAllCourses() {
    return this.courseRepository.find({ relations: ['assignments'] });
  }

  async findCourse(id: string) {
    const course = await this.courseRepository.findOne({ 
      where: { id },
      relations: ['assignments'] 
    });
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  async submitAssignment(studentId: string, assignmentId: string, content: string) {
    const assignment = await this.assignmentRepository.findOne({ where: { id: assignmentId } });
    if (!assignment) throw new NotFoundException('Assignment not found');

    const submission = this.submissionRepository.create({
      student: { id: studentId } as User,
      assignment,
      content,
    });

    // Use AI to grade the submission
    const gradingResult = await this.aiService.gradeAssignment(content, assignment.content);
    
    submission.grade = gradingResult.score;
    submission.feedback = gradingResult.feedback;
    submission.isGraded = true;

    return this.submissionRepository.save(submission);
  }

  async findStudentSubmissions(studentId: string) {
    return this.submissionRepository.find({
      where: { student: { id: studentId } },
      relations: ['assignment', 'assignment.course'],
      order: { createdAt: 'DESC' }
    });
  }

  // --- Bar Prep Simulator ---

  async findAllExams() {
    return this.examRepository.find();
  }

  async findExam(id: string) {
    const exam = await this.examRepository.findOne({
      where: { id },
      relations: ['questions']
    });
    if (!exam) throw new NotFoundException('Exam not found');
    return exam;
  }

  async startExamAttempt(studentId: string, examId: string) {
    const exam = await this.findExam(examId);
    const attempt = this.examAttemptRepository.create({
      student: { id: studentId } as User,
      exam,
      answers: [],
      score: 0,
      isCompleted: false
    });
    return this.examAttemptRepository.save(attempt);
  }

  async submitExamAttempt(attemptId: string, answers: { questionId: string; selectedIndex: number }[]) {
    const attempt = await this.examAttemptRepository.findOne({
      where: { id: attemptId },
      relations: ['exam', 'exam.questions']
    });
    if (!attempt) throw new NotFoundException('Attempt not found');

    let correctCount = 0;
    const gradedAnswers = answers.map(ans => {
      const question = attempt.exam.questions.find(q => q.id === ans.questionId);
      const isCorrect = question?.correctOptionIndex === ans.selectedIndex;
      if (isCorrect) correctCount++;
      return { ...ans, isCorrect };
    });

    const score = Math.round((correctCount / attempt.exam.questions.length) * 100);
    
    attempt.answers = gradedAnswers;
    attempt.score = score;
    attempt.isCompleted = true;
    attempt.completedAt = new Date();
    
    // AI Feedback
    attempt.feedback = `You scored ${score}%. You excelled in ${attempt.exam.subject} fundamentals but should review procedural aspects.`;

    return this.examAttemptRepository.save(attempt);
  }

  async getStudentExamStats(studentId: string) {
    return this.examAttemptRepository.find({
      where: { student: { id: studentId } },
      relations: ['exam'],
      order: { completedAt: 'DESC' }
    });
  }

  // --- Student Clinic Terminal ---

  async startClinicSession(studentId: string, activity: string, supervisorId?: string) {
    const log = this.clinicLogRepository.create({
      student: { id: studentId } as User,
      activity,
      description: '',
      startTime: new Date(),
      supervisor: supervisorId ? { id: supervisorId } as User : null,
      isVerified: false
    });
    return this.clinicLogRepository.save(log);
  }

  async endClinicSession(logId: string, description: string) {
    const log = await this.clinicLogRepository.findOne({ where: { id: logId } });
    if (!log) throw new NotFoundException('Clinic session not found');

    log.endTime = new Date();
    log.description = description;
    
    // Calculate hours automatically
    const diffMs = log.endTime.getTime() - log.startTime.getTime();
    log.hours = Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;

    return this.clinicLogRepository.save(log);
  }

  async logClinicHours(studentId: string, data: { activity: string, description: string, hours: number, supervisorId?: string }) {
    const log = this.clinicLogRepository.create({
      student: { id: studentId } as User,
      activity: data.activity,
      description: data.description,
      hours: data.hours,
      supervisor: data.supervisorId ? { id: data.supervisorId } as User : null,
      isVerified: false
    });
    return this.clinicLogRepository.save(log);
  }

  async getStudentClinicLogs(studentId: string) {
    return this.clinicLogRepository.find({
      where: { student: { id: studentId } },
      relations: ['supervisor'],
      order: { date: 'DESC' }
    });
  }

  async verifyClinicLog(logId: string, supervisorId: string, feedback: string) {
    const log = await this.clinicLogRepository.findOne({ where: { id: logId, supervisor: { id: supervisorId } } });
    if (!log) throw new NotFoundException('Clinic log not found or unauthorized supervisor');

    log.isVerified = true;
    log.supervisorFeedback = feedback;
    return this.clinicLogRepository.save(log);
  }

  async getClinicStats(studentId: string) {
    const logs = await this.clinicLogRepository.find({ where: { student: { id: studentId } } });
    const totalHours = logs.reduce((sum, log) => sum + log.hours, 0);
    const verifiedHours = logs.filter(l => l.isVerified).reduce((sum, log) => sum + log.hours, 0);
    
    return {
      totalHours,
      verifiedHours,
      logCount: logs.length
    };
  }

  // --- Placement & Career ---

  async findAllJobListings(isAcademyExclusive?: boolean) {
    const where: any = { status: JobStatus.OPEN };
    if (isAcademyExclusive !== undefined) {
      where.isAcademyExclusive = isAcademyExclusive;
    }
    return this.jobListingRepository.find({
      where,
      relations: ['firm'],
      order: { createdAt: 'DESC' }
    });
  }

  async createJobListing(userId: string, data: Partial<JobListing>) {
    const job = this.jobListingRepository.create({
      ...data,
      postedBy: { id: userId } as User,
    });
    return this.jobListingRepository.save(job);
  }

  async getStudentCareerProfile(studentId: string) {
    const clinicStats = await this.getClinicStats(studentId);
    const examStats = await this.getStudentExamStats(studentId);
    const submissions = await this.findStudentSubmissions(studentId);
    
    return {
      studentId,
      clinicStats,
      examStats,
      submissions: submissions.slice(0, 5),
      skills: ['Legal Drafting', 'Research', 'CAMA 2020'], // Mock verified skills
    };
  }

  async applyForJob(studentId: string, jobId: string) {
    const job = await this.jobListingRepository.findOne({ where: { id: jobId } });
    if (!job) throw new NotFoundException('Job listing not found');

    const placement = this.placementRepository.create({
      student: { id: studentId } as User,
      job,
      firm: job.firm,
      status: PlacementStatus.PENDING_INTERVIEW,
    });
    return this.placementRepository.save(placement);
  }

  async createSponsorship(firmId: string, studentId: string, amount: number, terms: string) {
    const sponsorship = this.sponsorshipRepository.create({
      firm: { id: firmId } as any,
      student: { id: studentId } as User,
      amountFunded: amount,
      terms,
      startDate: new Date(),
      status: SponsorshipStatus.ACTIVE,
    });
    return this.sponsorshipRepository.save(sponsorship);
  }

  async getStudentSponsorships(studentId: string) {
    return this.sponsorshipRepository.find({
      where: { student: { id: studentId } },
      relations: ['firm']
    });
  }
}
