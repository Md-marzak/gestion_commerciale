import { IsInt, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class SaleItemDto {
  @IsInt()
  productId: number;

  @IsInt()
  quantity: number;
}

export class CreateSaleDto {
  @IsInt()
  clientId: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SaleItemDto)
  items: SaleItemDto[];
  //vendeurId: any;
  vendeurId: number
  
}
