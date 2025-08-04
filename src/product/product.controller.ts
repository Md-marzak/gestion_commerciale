// product.controller.ts
import { Controller, Post, Get, Put, Delete, Param, Body, Query, Patch } from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { UpdateProductQuantityDto } from './dto/update-quantity.dto';

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }

  @Get()
  findAll() {
    return this.productService.findAll();
  }
  @Get('alertes/stock')
async getAlertStockProducts() {
  try {
    const produits = await this.productService.findAlertStockProducts();
    return {
      success: true,
      data: produits,
      message: 'Produits en alerte de stock récupérés avec succès'
    };
  } catch (error) {
    return {
      success: false,
      message: 'Erreur lors de la récupération des alertes de stock',
      error: error.message
    };
  }
}
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productService.update(+id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productService.remove(+id);
  }

  @Patch(':id/quantity')
  async updateQuantity(
    @Param('id') id: string,
    @Body() body: { quantity: number }
  ) {
    try {
      // Conversion de l'ID en nombre
      const productId = parseInt(id, 10);
      if (isNaN(productId)) {
        throw new Error('ID de produit invalide');
      }

      // Validation de la quantité
      if (typeof body.quantity !== 'number' || body.quantity < 0) {
        throw new Error('Quantité invalide');
      }

      // Mise à jour en base de données
      const updatedProduct = await this.productService.updateQuantity(
        productId,
        body.quantity
      );

      return {
        success: true,
        data: updatedProduct,
        message: 'Quantité mise à jour avec succès'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Erreur lors de la mise à jour de la quantité',
        error: error.message
      };
    }
  }
}
