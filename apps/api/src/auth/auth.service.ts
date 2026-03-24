import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string) {
    const user = await this.usersService.findWithPassword(email);
    
    if (user && await bcrypt.compare(pass, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    
    return null;
  }

  async register(registrationData: any) {
    const { email, password, role, fullName, ...rest } = registrationData;
    const user = await this.usersService.create(
      { email, password, role },
      { fullName, ...rest }
    );
    const { password: _, ...result } = user;
    const token = this.jwtService.sign({ sub: user.id, role: user.role });
    const response = {
      user: result,
      access_token: token,
    };
    console.log('[AuthService] Registration successful:', response);
    return response;
  }

  async login(user: any) {
    const payload = { sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }
}
