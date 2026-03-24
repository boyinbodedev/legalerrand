import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TasksModule } from './tasks/tasks.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { LawyersModule } from './lawyers/lawyers.module';
import { ClientsModule } from './clients/clients.module';
import { MattersModule } from './matters/matters.module';
import { User } from './users/entities/user.entity';
import { Profile } from './users/entities/profile.entity';
import { Matter } from './matters/entities/matter.entity';
import { Message } from './matters/entities/message.entity';
import { Bid } from './matters/entities/bid.entity';
import { A2JApplication } from './users/entities/a2j-application.entity';
import { Consultation } from './lawyers/entities/consultation.entity';
import { CaseHistory } from './users/entities/case-history.entity';
import { FeeRange } from './users/entities/fee-range.entity';
import { PracticeArea } from './users/entities/practice-area.entity';
import { Certification } from './users/entities/certification.entity';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { Subscription } from './subscriptions/entities/subscription.entity';
import { AiModule } from './ai/ai.module';
import { Payment } from './payments/entities/payment.entity';
import { ChatModule } from './chat/chat.module';
import { Conversation } from './chat/entities/conversation.entity';
import { ChatMessage } from './chat/entities/chat-message.entity';
import { WorkspaceModule } from './workspace/workspace.module';
import { Document } from './workspace/entities/document.entity';
import { AiSession } from './workspace/entities/ai-session.entity';
import { Template } from './templates/entities/template.entity';
import { TemplatesModule } from './templates/templates.module';
import { Course } from './academy/entities/course.entity';
import { Assignment } from './academy/entities/assignment.entity';
import { Submission } from './academy/entities/submission.entity';
import { Exam } from './academy/entities/exam.entity';
import { Question } from './academy/entities/question.entity';
import { ExamAttempt } from './academy/entities/exam-attempt.entity';
import { ClinicLog } from './academy/entities/clinic-log.entity';
import { AcademyModule } from './academy/academy.module';
import { Firm } from './users/entities/firm.entity';
import { Review } from './users/entities/review.entity';
import { AnalyticsModule } from './analytics/analytics.module';
import { IntakeModule } from './intake/intake.module';
import { IntakeForm } from './intake/entities/intake-form.entity';
import { Task } from './tasks/entities/task.entity';
import { BillingModule } from './billing/billing.module';
import { TimeEntry } from './billing/entities/time-entry.entity';
import { TrustAccount } from './billing/entities/trust-account.entity';
import { TrustTransaction } from './billing/entities/trust-transaction.entity';
import { Invoice } from './payments/entities/invoice.entity';
import { CourtEvent } from './matters/entities/court-event.entity';

import { MarketingModule } from './marketing/marketing.module';
import { MarketingCampaign } from './marketing/entities/marketing-campaign.entity';
import { LawyerClient } from './clients/entities/lawyer-client.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 8889,
      username: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || 'root',
      database: process.env.DB_DATABASE || 'legal_errand',
      entities: [
        User, 
        Profile, 
        Matter, 
        Message,
        Bid,
        A2JApplication, 
        Consultation,
        CaseHistory,
        FeeRange,
        PracticeArea,
        Certification,
        Subscription,
        Payment,
        Conversation,
        ChatMessage,
        Document,
        AiSession,
        Template,
        Course,
        Assignment,
        Submission,
        Exam,
        Question,
        ExamAttempt,
        ClinicLog,
        Firm,
        Review,
        IntakeForm,
        Task,
        TimeEntry,
        TrustAccount,
        TrustTransaction,
        Invoice,
        CourtEvent,
        MarketingCampaign,
        LawyerClient
      ],
      synchronize: true,
    }),
    TasksModule, 
    AuthModule, 
    UsersModule,
    LawyersModule,
    ClientsModule,
    MattersModule,
    SubscriptionsModule,
    AiModule,
    ChatModule,
    WorkspaceModule,
    TemplatesModule,
    AcademyModule,
    AnalyticsModule,
    IntakeModule,
    BillingModule,
    MarketingModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
