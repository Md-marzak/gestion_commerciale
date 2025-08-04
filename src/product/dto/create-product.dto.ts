// dto/create-product.dto.ts
export class CreateProductDto {
    reference: string;
    designation: string;
    priceHT: number;
    priceTTC: number;
    quantity: number;
    categoryId: number;
    variantColor?: string;
    variantSize?: string;
  }
  