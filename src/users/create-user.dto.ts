// src/users/dto/create-user.dto.ts
import { IsEmail, IsEnum, IsNotEmpty, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  Nomuser: string;

  @IsNotEmpty()
  Prenomuser: string;

  @IsEmail()
  email: string;

  @MinLength(6)
  password: string;

  @IsEnum(['admin', 'vendeur', 'caissier'], { 
    message: 'Le rôle doit être admin, vendeur ou caissier' 
  })
  role: string;
}