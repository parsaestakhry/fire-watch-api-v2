import { Injectable } from '@nestjs/common';
import { User } from './types/User.js';
import { db } from '../db/database.js';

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

@Injectable()
export class UsersService {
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
      .executeTakeFirst();
  }
}
