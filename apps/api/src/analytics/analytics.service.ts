import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Firm } from '../users/entities/firm.entity';
import { Matter, MatterStatus } from '../matters/entities/matter.entity';
import { Payment, PaymentStatus } from '../payments/entities/payment.entity';
import { Review } from '../users/entities/review.entity';
import { Task, TaskStatus } from '../tasks/entities/task.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Matter)
    private readonly matterRepository: Repository<Matter>,
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
  ) {}

  async getFirmCapacityDashboard(adminId: string) {
    const admin = await this.userRepository.findOne({
      where: { id: adminId },
      relations: ['firm', 'firm.associates', 'firm.associates.profile'],
    });

    if (!admin || !admin.firm) {
      throw new Error('Firm not found for this admin');
    }

    const capacityData = await Promise.all(
      admin.firm.associates.map(async (associate) => {
        const activeMatters = await this.matterRepository.count({
          where: { 
            lawyer: { id: associate.id },
            status: In([MatterStatus.IN_PROGRESS, MatterStatus.OPEN])
          }
        });

        const activeTasks = await this.taskRepository.count({
          where: {
            assignedTo: { id: associate.id },
            status: In([TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.REVIEW])
          }
        });

        // Capacity percentage: assume 20 tasks/matters is 100% capacity
        const loadScore = (activeMatters * 2) + activeTasks;
        const capacityPercentage = Math.min((loadScore / 20) * 100, 100);

        return {
          lawyerId: associate.id,
          lawyerName: associate.profile?.fullName || associate.email,
          activeMatters,
          activeTasks,
          capacityPercentage: Math.round(capacityPercentage),
          status: capacityPercentage > 85 ? 'Overloaded' : capacityPercentage > 60 ? 'Busy' : 'Available'
        };
      })
    );

    return {
      firmName: admin.firm.name,
      associates: capacityData,
      totalActiveMatters: capacityData.reduce((sum, a) => sum + a.activeMatters, 0),
      totalActiveTasks: capacityData.reduce((sum, a) => sum + a.activeTasks, 0),
      averageFirmCapacity: Math.round(capacityData.reduce((sum, a) => sum + a.capacityPercentage, 0) / capacityData.length)
    };
  }

  async getFirmAnalytics(adminId: string) {
    const admin = await this.userRepository.findOne({
      where: { id: adminId },
      relations: ['firm', 'firm.associates'],
    });

    if (!admin || !admin.firm) {
      throw new Error('Firm not found for this admin');
    }

    const associateIds = admin.firm.associates.map((a) => a.id);
    if (associateIds.length === 0) {
      return {
        totalRevenue: 0,
        activeMatters: 0,
        completedMatters: 0,
        associateCount: 0,
        revenueHistory: [],
      };
    }

    const matters = await this.matterRepository.find({
      where: { lawyer: { id: In(associateIds) } },
    });

    const payments = await this.paymentRepository.find({
      where: { receiver: { id: In(associateIds) }, status: PaymentStatus.SUCCESS },
    });

    const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const activeMatters = matters.filter((m) => m.status === MatterStatus.IN_PROGRESS).length;
    const completedMatters = matters.filter((m) => m.status === MatterStatus.COMPLETED).length;

    const revenueHistory = this.calculateMonthlyRevenue(payments);

    return {
      totalRevenue,
      activeMatters,
      completedMatters,
      associateCount: associateIds.length,
      revenueHistory,
      firmName: admin.firm.name,
    };
  }

  async getLawyerAnalytics(lawyerId: string) {
    const matters = await this.matterRepository.find({ where: { lawyer: { id: lawyerId } } });
    const payments = await this.paymentRepository.find({ where: { receiver: { id: lawyerId }, status: PaymentStatus.SUCCESS } });
    const reviews = await this.reviewRepository.find({ where: { lawyer: { id: lawyerId } } });

    const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const pendingRevenue = (await this.paymentRepository.find({ where: { receiver: { id: lawyerId }, status: PaymentStatus.PENDING } }))
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const activeMatters = matters.filter(m => m.status === MatterStatus.IN_PROGRESS).length;
    const completedMatters = matters.filter(m => m.status === MatterStatus.COMPLETED).length;
    const conversionRate = matters.length > 0 ? (completedMatters / matters.length) * 100 : 0;

    const avgRating = reviews.length > 0 
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
      : 0;

    // Revenue by month (last 6 months)
    const revenueHistory = this.calculateMonthlyRevenue(payments);

    return {
      totalRevenue,
      pendingRevenue,
      activeMatters,
      completedMatters,
      conversionRate: Math.round(conversionRate),
      reputationScore: Number(avgRating.toFixed(1)),
      totalReviews: reviews.length,
      revenueHistory,
    };
  }

  private calculateMonthlyRevenue(payments: Payment[]) {
    const history = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthLabel = d.toLocaleString('default', { month: 'short' });
      const monthlyTotal = payments
        .filter(p => {
          const pd = new Date(p.createdAt);
          return pd.getMonth() === d.getMonth() && pd.getFullYear() === d.getFullYear();
        })
        .reduce((sum, p) => sum + Number(p.amount), 0);
      
      history.push({ month: monthLabel, amount: monthlyTotal });
    }
    return history;
  }
}
