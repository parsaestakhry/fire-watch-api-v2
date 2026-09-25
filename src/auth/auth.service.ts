import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  async signIn(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findOne(email);
    if (user?.password_hash !== pass) {
      throw new UnauthorizedException();
    }

    const { password_hash, ...result } = user;

    // jwt generated will be returned here instead of the user object

    return result;
  }
}
