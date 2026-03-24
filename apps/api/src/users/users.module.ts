import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { FirmController } from './firm.controller';
import { FirmService } from './firm.service';
import { User } from './entities/user.entity';
import { Profile } from './entities/profile.entity';
import { Review } from './entities/review.entity';
import { CaseHistory } from './entities/case-history.entity';
import { FeeRange } from './entities/fee-range.entity';
import { PracticeArea } from './entities/practice-area.entity';
import { Certification } from './entities/certification.entity';
import { Firm } from './entities/firm.entity';
import { UsersRepository } from './users.repository';
import { ProfilesRepository } from './profiles.repository';
import { ReviewsRepository } from './reviews.repository';
import { CaseHistoriesRepository } from './case-histories.repository';
import { FeeRangesRepository } from './fee-ranges.repository';
import { PracticeAreasRepository } from './practice-areas.repository';
import { CertificationsRepository } from './certifications.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User, 
      Profile, 
      Review, 
      CaseHistory, 
      FeeRange, 
      PracticeArea, 
      Certification,
      Firm
    ])
  ],
  controllers: [UsersController, FirmController],
  providers: [
    UsersService, 
    FirmService,
    UsersRepository, 
    ProfilesRepository, 
    ReviewsRepository,
    CaseHistoriesRepository,
    FeeRangesRepository,
    PracticeAreasRepository,
    CertificationsRepository
  ],
  exports: [
    UsersService, 
    FirmService,
    UsersRepository, 
    ProfilesRepository, 
    ReviewsRepository,
    CaseHistoriesRepository,
    FeeRangesRepository,
    PracticeAreasRepository,
    CertificationsRepository
  ],
})
export class UsersModule {}
