import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LawyersService } from './lawyers.service';
import { LawyersController } from './lawyers.controller';
import { User } from '../users/entities/user.entity';
import { Profile } from '../users/entities/profile.entity';

import { UsersModule } from '../users/users.module';

import { Consultation } from './entities/consultation.entity';
import { Matter } from '../matters/entities/matter.entity';
import { Payment } from '../payments/entities/payment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Profile, Consultation, Matter, Payment]),
    UsersModule,
  ],
  providers: [LawyersService],
  controllers: [LawyersController],
  exports: [LawyersService],
})
export class LawyersModule {}
