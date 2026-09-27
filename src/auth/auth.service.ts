import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { JwtService } from '@nestjs/jwt';
import { RegisterDTO } from './dto/register.dto.js';
import bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signIn(email: string, pass: string): Promise<{ access_token: string }> {
    const user = await this.usersService.findOne(email);
    if (user?.password_hash !== pass) {
      throw new UnauthorizedException();
    }

    const payload = { sub: user.id, email: user.email };

    // jwt generated will be returned here instead of the user object

    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }

  async register(dto: RegisterDTO) {
    const existing = await this.usersService.findOne(dto.email);

    if (existing) throw new ConflictException('Email already in use.');

    const hashed_password = await bcrypt.hash(dto.password, 10);

    const user = await this.usersService.registerUser({
      email: dto.email,
      first_name: dto.first_name,
      last_name: dto.last_name,
      password_hash: hashed_password,
      access_token: '',
      refresh_token: ''
    });

    if (!user) {
      throw new InternalServerErrorException('User registeration failed');
    }
    return user;
  }
}
