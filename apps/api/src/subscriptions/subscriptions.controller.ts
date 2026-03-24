import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SubscriptionTier } from '../users/entities/profile.entity';

@Controller('v1/subscriptions')
@UseGuards(JwtAuthGuard)
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post('upgrade')
  async upgradeSubscription(
    @Request() req,
    @Body() body: { tier: SubscriptionTier; amount: number; reference: string }
  ) {
    return this.subscriptionsService.createSubscription(
      req.user.userId,
      body.tier,
      body.amount,
      body.reference
    );
  }

  @Get('current')
  async getCurrent(@Request() req) {
    return this.subscriptionsService.getCurrentSubscription(req.user.userId);
  }
}
