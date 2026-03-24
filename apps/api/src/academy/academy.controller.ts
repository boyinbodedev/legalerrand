import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AcademyService } from './academy.service';

@Controller('v1/academy')
export class AcademyController {
  constructor(private readonly academyService: AcademyService) {}

  @Get('courses')
  async getCourses() {
    return this.academyService.findAllCourses();
  }

  @Get('courses/:id')
  async getCourse(@Param('id') id: string) {
    return this.academyService.findCourse(id);
  }

  @Post('assignments/:id/submit')
  @UseGuards(JwtAuthGuard)
  async submitAssignment(@Param('id') id: string, @Body() body: { content: string }, @Request() req) {
    return this.academyService.submitAssignment(req.user.userId, id, body.content);
  }

  @Get('submissions/me')
  @UseGuards(JwtAuthGuard)
  async getMySubmissions(@Request() req) {
    return this.academyService.findStudentSubmissions(req.user.userId);
  }

  // --- Bar Prep Simulator ---

  @Get('exams')
  async getExams() {
    return this.academyService.findAllExams();
  }

  @Get('exams/:id')
  async getExam(@Param('id') id: string) {
    return this.academyService.findExam(id);
  }

  @Post('exams/:id/start')
  @UseGuards(JwtAuthGuard)
  async startExam(@Param('id') id: string, @Request() req) {
    return this.academyService.startExamAttempt(req.user.userId, id);
  }

  @Post('attempts/:id/submit')
  @UseGuards(JwtAuthGuard)
  async submitExam(@Param('id') id: string, @Body() body: { answers: { questionId: string; selectedIndex: number }[] }) {
    return this.academyService.submitExamAttempt(id, body.answers);
  }

  @Get('attempts/me')
  @UseGuards(JwtAuthGuard)
  async getMyExamStats(@Request() req) {
    return this.academyService.getStudentExamStats(req.user.userId);
  }

  // --- Student Clinic Terminal ---

  @Post('clinic/sessions/start')
  @UseGuards(JwtAuthGuard)
  async startClinicSession(@Body() body: { activity: string, supervisorId?: string }, @Request() req) {
    return this.academyService.startClinicSession(req.user.userId, body.activity, body.supervisorId);
  }

  @Post('clinic/sessions/:id/end')
  @UseGuards(JwtAuthGuard)
  async endClinicSession(@Param('id') id: string, @Body() body: { description: string }) {
    return this.academyService.endClinicSession(id, body.description);
  }

  @Post('clinic/logs')
  @UseGuards(JwtAuthGuard)
  async logClinicHours(@Body() body: { activity: string, description: string, hours: number, supervisorId?: string }, @Request() req) {
    return this.academyService.logClinicHours(req.user.userId, body);
  }

  @Get('clinic/logs/me')
  @UseGuards(JwtAuthGuard)
  async getMyClinicLogs(@Request() req) {
    return this.academyService.getStudentClinicLogs(req.user.userId);
  }

  @Get('clinic/stats/me')
  @UseGuards(JwtAuthGuard)
  async getMyClinicStats(@Request() req) {
    return this.academyService.getClinicStats(req.user.userId);
  }

  @Post('clinic/logs/:id/verify')
  @UseGuards(JwtAuthGuard)
  async verifyLog(@Param('id') id: string, @Body() body: { feedback: string }, @Request() req) {
    return this.academyService.verifyClinicLog(id, req.user.userId, body.feedback);
  }

  // --- Placement & Career ---

  @Get('jobs')
  async getJobListings() {
    return this.academyService.findAllJobListings();
  }

  @Post('jobs')
  @UseGuards(JwtAuthGuard)
  async createJobListing(@Body() body: any, @Request() req) {
    return this.academyService.createJobListing(req.user.userId, body);
  }

  @Get('career-profile/me')
  @UseGuards(JwtAuthGuard)
  async getMyCareerProfile(@Request() req) {
    return this.academyService.getStudentCareerProfile(req.user.userId);
  }

  @Post('jobs/:id/apply')
  @UseGuards(JwtAuthGuard)
  async applyForJob(@Param('id') id: string, @Request() req) {
    return this.academyService.applyForJob(req.user.userId, id);
  }

  @Post('sponsorships')
  @UseGuards(JwtAuthGuard)
  async createSponsorship(@Body() body: { studentId: string, amount: number, terms: string }, @Request() req) {
    // In a real app, check if user is a FIRM or ADMIN
    return this.academyService.createSponsorship(req.user.userId, body.studentId, body.amount, body.terms);
  }

  @Get('sponsorships/me')
  @UseGuards(JwtAuthGuard)
  async getMySponsorships(@Request() req) {
    return this.academyService.getStudentSponsorships(req.user.userId);
  }
}
