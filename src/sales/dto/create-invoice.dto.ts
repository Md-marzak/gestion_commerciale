// src/sales/dto/create-invoice.dto.ts
import { IsNumber, IsString, IsNotEmpty } from 'class-validator';

export class CreateInvoiceDto {
  @IsNumber()
  saleId: number;

  @IsNumber()
  totalAmount: number;

  @IsString()
  @IsNotEmpty()
  paymentMethod: string; // Ex : "Carte bancaire", "Espèces", etc.
}
