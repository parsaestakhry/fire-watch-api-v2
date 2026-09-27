import { IsEmail, Length } from 'class-validator';

export class RegisterDTO {
  @IsEmail()
  email: string;

  @Length(5, 40)
  first_name: string;

  @Length(5, 40)
  last_name: string;

  @Length(10, 100)
  password: string;
}
