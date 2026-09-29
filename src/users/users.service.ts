import { Injectable, UnauthorizedException } from '@nestjs/common';
import { User } from './types/User.js';
import { db } from '../db/database.js';
import { JwtService } from '@nestjs/jwt';

type UserPreview = Pick<
  User,
  | 'first_name'
  | 'last_name'
  | 'email'
  | 'access_token'
  | 'refresh_token'
  | 'password_hash'
  | 'id'
>;

type UserRegister = {
  email: string;
  first_name: string;
  last_name: string;
  password_hash: string;
  access_token: string;
  refresh_token: string;
};

@Injectable()
export class UsersService {
  constructor(private jwtService: JwtService) {}
  async findOne(email: string): Promise<UserPreview | undefined> {
    return db
      .selectFrom('user')
      .select([
        'first_name',
        'last_name',
        'email',
        'access_token',
        'refresh_token',
        'password_hash',
        'id',
      ])
      .where('email', '=', email)
      .executeTakeFirst() as Promise<UserPreview | undefined>;
  }

  async findById(id: number): Promise<UserPreview | undefined> {
    return db
      .selectFrom('user')
      .select([
        'first_name',
        'last_name',
        'email',
        'access_token',
        'refresh_token',
        'password_hash',
        'id',
      ])
      .where('id', '=', id)
      .executeTakeFirst() as Promise<UserPreview | undefined>;
  }

  async registerUser(dto: UserRegister) {
    return db
      .insertInto('user')
      .values({
        access_token: dto.access_token,
        email: dto.email,
        first_name: dto.first_name,
        last_name: dto.last_name,
        password_hash: dto.password_hash,
        refresh_token: dto.refresh_token,
        updatedAt: new Date(),
        createdAt: new Date(),
      })
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async verifyUser(token: string) {
    try {
      const payload = await this.jwtService.verifyAsync(token);
      if (payload) {
        return db
          .selectFrom('user')
          .select(['first_name', 'last_name', 'email', "id"])
          .where('email', '=', payload['email'])
          .executeTakeFirst();
      }
    } catch {
      throw new UnauthorizedException();
    }
  }
}
