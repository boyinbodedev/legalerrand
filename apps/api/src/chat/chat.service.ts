import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation, ConversationType } from './entities/conversation.entity';
import { ChatMessage } from './entities/chat-message.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversationRepo: Repository<Conversation>,
    @InjectRepository(ChatMessage)
    private readonly messageRepo: Repository<ChatMessage>,
  ) {}

  async getUserConversations(userId: string): Promise<Conversation[]> {
    return this.conversationRepo.createQueryBuilder('conversation')
      .leftJoinAndSelect('conversation.participants', 'participant')
      .leftJoinAndSelect('conversation.messages', 'message')
      .where('participant.id = :userId', { userId })
      .orderBy('message.createdAt', 'DESC')
      .getMany();
  }

  async getMessages(conversationId: string): Promise<ChatMessage[]> {
    return this.messageRepo.find({
      where: { conversation: { id: conversationId } },
      relations: ['sender'],
      order: { createdAt: 'ASC' },
      take: 100, // Load latest 100 
    });
  }

  async createDirectConversation(user1: User, user2: User): Promise<Conversation> {
    const chat = this.conversationRepo.create({
      type: ConversationType.DIRECT,
      participants: [user1, user2],
    });
    return this.conversationRepo.save(chat);
  }

  async saveMessage(conversationId: string, sender: User, content: string): Promise<ChatMessage> {
    const conversation = await this.conversationRepo.findOne({ where: { id: conversationId } });
    if (!conversation) throw new NotFoundException('Conversation not found');

    const message = this.messageRepo.create({
      content,
      conversation,
      sender,
    });
    return this.messageRepo.save(message);
  }
}
