import { IsDate, IsEmail, Length } from 'class-validator';

export class User {
  @IsDate()
  createdAt: Date;

  @IsDate()
  updatedAt: Date;

  @IsEmail()
  email: string;

  @Length(5, 40)
  first_name: string;

  @Length(5, 40)
  last_name: string;

  @Length(5, 200)
  password_hash: string;

  access_token: string;

  refresh_token: string;

  id: number;
}
