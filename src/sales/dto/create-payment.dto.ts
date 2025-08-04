// src/sales/dto/create-payment.dto.ts
import { IsNumber, IsString, IsNotEmpty } from 'class-validator';

export class CreatePaymentDto {
  @IsNumber()
  amount: number;

  @IsString()
  @IsNotEmpty()
  paymentMethod: string; // Ex : "Carte bancaire", "Espèces", etc.
}
