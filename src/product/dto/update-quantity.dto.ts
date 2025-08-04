import { IsNumber, Min } from 'class-validator';

export class UpdateProductQuantityDto {
  @IsNumber()
  @Min(0, { message: 'La quantité ne peut pas être négative' })
  quantity: number;
}