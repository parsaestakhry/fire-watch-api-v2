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
import { db } from '../db/database.js';

type AuthTokens = {
  access_token: string;
  refresh_token: string;
};

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signIn(email: string, pass: string): Promise<AuthTokens> {
    const user = await this.usersService.findOne(email);

    if (!user || !(await bcrypt.compare(pass, user.password_hash))) {
      throw new UnauthorizedException();
    }

    const tokens = await this.createTokens(user.id, user.email);
    const refreshTokenHash = await bcrypt.hash(tokens.refresh_token, 10);

    await db
      .updateTable('user')
      .set({
        access_token: tokens.access_token,
        refresh_token: refreshTokenHash,
      })
      .where('email', '=', email)
      .execute();

    return tokens;
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    try {
      const payload = await this.jwtService.verifyAsync<{
        sub: number;
        email: string;
        tokenType: string;
      }>(refreshToken);

      if (payload.tokenType !== 'refresh') {
        throw new UnauthorizedException();
      }

      const user = await this.usersService.findById(payload.sub);
      if (!user || !user.refresh_token) {
        throw new UnauthorizedException();
      }

      const matches = await bcrypt.compare(refreshToken, user.refresh_token);
      if (!matches) {
        throw new UnauthorizedException();
      }

      const tokens = await this.createTokens(user.id, user.email);
      const refreshTokenHash = await bcrypt.hash(tokens.refresh_token, 10);

      await db
        .updateTable('user')
        .set({
          access_token: tokens.access_token,
          refresh_token: refreshTokenHash,
        })
        .where('id', '=', user.id)
        .execute();

      return tokens;
    } catch {
      throw new UnauthorizedException();
    }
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
      refresh_token: '',
    });

    if (!user) {
      throw new InternalServerErrorException('User registeration failed');
    }
    return user;
  }

  private async createTokens(
    userId: number,
    email: string,
  ): Promise<AuthTokens> {
    const access_token = await this.jwtService.signAsync(
      { sub: userId, email, tokenType: 'access' },
      { expiresIn: '30d' }, 
    );
    const refresh_token = await this.jwtService.signAsync(
      { sub: userId, email, tokenType: 'refresh' },
      { expiresIn: '7d' },
    );

    return { access_token, refresh_token };
  }
}
