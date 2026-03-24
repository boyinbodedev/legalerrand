import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription, SubscriptionStatus } from './entities/subscription.entity';
import { UsersService } from '../users/users.service';
import { SubscriptionTier } from '../users/entities/profile.entity';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription)
    private subscriptionRepository: Repository<Subscription>,
    private usersService: UsersService,
  ) {}

  async createSubscription(userId: string, tier: SubscriptionTier, amount: number, reference: string) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1); // Default to 1 month for now

    const subscription = this.subscriptionRepository.create({
      user,
      tier,
      amount,
      paystackReference: reference,
      startDate,
      endDate,
      status: SubscriptionStatus.ACTIVE, // Assuming payment is confirmed for now
    });

    const savedSubscription = await this.subscriptionRepository.save(subscription);
    
    // Update user's profile tier
    if (user.profile) {
      user.profile.subscriptionTier = tier;
      await this.usersService.updateProfile(user.id, user.profile);
    }

    return savedSubscription;
  }

  async getCurrentSubscription(userId: string) {
    return this.subscriptionRepository.findOne({
      where: { user: { id: userId }, status: SubscriptionStatus.ACTIVE },
      order: { createdAt: 'DESC' },
    });
  }
}
