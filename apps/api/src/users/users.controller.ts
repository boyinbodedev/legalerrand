import { Controller, Get, Post, Patch, Body, UseGuards, Request, Param } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('test')
  test() {
    return { message: 'Users controller is reachable - v2' };
  }

  @Get('seed')
  async seed() {
    return this.usersService.seedDatabase();
  }

  @UseGuards(JwtAuthGuard)
  @Patch('profile')
  async updateProfile(@Request() req: any, @Body() updateProfileDto: any) {
    const userId = req.user.userId;
    return this.usersService.updateProfile(userId, updateProfileDto);
  }

    @Get('profile')
    @UseGuards(JwtAuthGuard)
    async getProfile(@Request() req: any,
  ) {
      const userId = req.user.userId;
      return this.usersService.getProfile(userId);
    }

   @Get('by-username/:username')
   async getUserByUsername(@Param('username') username: string) {
     return this.usersService.getUserInfoByUsername(username);
   }
}
