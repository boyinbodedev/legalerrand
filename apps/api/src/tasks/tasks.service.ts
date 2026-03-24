import { Injectable, NotFoundException } from '@nestjs/common';
import { TasksRepository } from './tasks.repository';
import { Task, TaskStatus } from './entities/task.entity';
import { User } from '../users/entities/user.entity';
import { Matter } from '../matters/entities/matter.entity';
import { Between, In, LessThanOrEqual } from 'typeorm';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TasksRepository) {}

  async createTask(data: Partial<Task> & { matterId: string; assignedToId: string }) {
    return this.tasksRepository.create({
      ...data,
      matter: { id: data.matterId } as Matter,
      assignedTo: { id: data.assignedToId } as User,
      status: TaskStatus.TODO,
    });
  }

  async updateStatus(taskId: string, status: TaskStatus) {
    const task = await this.tasksRepository.findById(taskId);
    task.status = status;
    return this.tasksRepository.save(task);
  }

  async findByMatter(matterId: string) {
    return this.tasksRepository.findAll({
      where: { matter: { id: matterId } },
      relations: ['assignedTo', 'assignedTo.profile'],
      order: { dueDate: 'ASC' }
    });
  }

  async findByUser(userId: string) {
    return this.tasksRepository.findAll({
      where: { assignedTo: { id: userId } },
      relations: ['matter'],
      order: { dueDate: 'ASC' }
    });
  }

  async getDeadlines(firmId: string, days: number = 7) {
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + days);

    return this.tasksRepository.findAll({
      where: {
        matter: { firm: { id: firmId } },
        dueDate: Between(today, futureDate),
        status: In([TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.REVIEW])
      } as any,
      relations: ['matter', 'assignedTo', 'assignedTo.profile'],
      order: { dueDate: 'ASC' }
    });
  }

  async getOverdueTasks(firmId: string) {
    const today = new Date();
    return this.tasksRepository.findAll({
      where: {
        matter: { firm: { id: firmId } },
        dueDate: LessThanOrEqual(today),
        status: In([TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.REVIEW])
      } as any,
      relations: ['matter', 'assignedTo', 'assignedTo.profile'],
      order: { dueDate: 'ASC' }
    });
  }
}
