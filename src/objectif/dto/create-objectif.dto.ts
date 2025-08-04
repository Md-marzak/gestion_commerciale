// src/objectif/dto/create-objectif.dto.ts
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateObjectifDto {
  @IsString()
  @IsNotEmpty()
  mois: string; // Format YYYY-MM

  @IsNumber()
  @IsNotEmpty()
  annee: number;

  @IsNumber()
  montant: number;

  @IsNotEmpty()
  vendeurId: number;

  objectif: number;
}
