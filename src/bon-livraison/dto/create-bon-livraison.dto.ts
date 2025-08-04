import { IsDateString, IsNumber, IsPositive } from 'class-validator';

export class CreateBonLivraisonDto {
  @IsNumber()
  @IsPositive()
  saleId: number;

  @IsDateString()
  dateLivraison: string;
}