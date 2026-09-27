import { IsJWT, IsNotEmpty } from 'class-validator';

export class RefreshTokenDTO {
  @IsNotEmpty()
  @IsJWT()
  refresh_token: string;
}
