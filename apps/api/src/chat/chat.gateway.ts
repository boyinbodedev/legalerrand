import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { UsersService } from '../users/users.service';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/chat'
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly chatService: ChatService,
    private readonly usersService: UsersService,
  ) {}

  handleConnection(client: Socket) {
    console.log(`Client connected to chat: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected from chat: ${client.id}`);
  }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { conversationId: string }
  ) {
    client.join(payload.conversationId);
    console.log(`Client ${client.id} joined room ${payload.conversationId}`);
    return { status: 'joined', room: payload.conversationId };
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { conversationId: string; senderId: string; content: string }
  ) {
    const sender = await this.usersService.findById(payload.senderId);
    if (!sender) return { error: 'Sender not found' };

    // Save to DB
    const message = await this.chatService.saveMessage(
      payload.conversationId, 
      sender, 
      payload.content
    );

    // Broadcast to room
    this.server.to(payload.conversationId).emit('newMessage', message);
    
    return message;
  }
}
