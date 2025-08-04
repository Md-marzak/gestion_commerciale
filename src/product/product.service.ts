// product.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './product.entity';
import { LessThanOrEqual, Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Category } from '../category/entity';

@Injectable()
export class ProductService {
  
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async create(dto: CreateProductDto): Promise<Product> {
    const category = await this.categoryRepository.findOneBy({ id: dto.categoryId });
    if (!category) throw new Error('Catégorie non trouvée');

    const product = this.productRepository.create({
      ...dto,
      category,
    });
    return this.productRepository.save(product);
  }

  findAll(): Promise<Product[]> {
    return this.productRepository.find();
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productRepository.findOneBy({ id });
    if (!product) throw new Error('Produit non trouvé');
    return product;
  }

  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);

    if (dto.categoryId) {
      const category = await this.categoryRepository.findOneBy({ id: dto.categoryId });
      if (!category) throw new Error('Catégorie non trouvée');
      product.category = category;
    }

    Object.assign(product, dto);
    return this.productRepository.save(product);
  }

  async remove(id: number): Promise<void> {
    await this.productRepository.delete(id);
  }
  async countAll(): Promise<number> {
    return this.productRepository.count();
  }
  async getMostOrderedProduct() {
    return this.productRepository
      .createQueryBuilder('product')
      .leftJoin('sales.product', 'sale')
      .select('product.id', 'id')
      .addSelect('product.designation', 'nom')
      .addSelect('COUNT(sale.id)', 'totalCommandes')
      .groupBy('product.id')
      .orderBy('totalCommandes', 'DESC')
      .limit(1)
      .getRawOne();
  }
  async findAlertStockProducts() {
    return this.productRepository
      .createQueryBuilder('product')
      .where('product.quantity <= product.seuilAlert')
      .select(['product.id', 'product.designation', 'product.quantity', 'product.seuilAlert'])
      .orderBy('product.quantity', 'ASC')
      .getMany();
  }
  async updateQuantity(id: number, quantity: number): Promise<Product> {
    // Vérifiez que le produit existe
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new Error('Produit non trouvé');
    }
  
    // Mettez à jour la quantité
    product.quantity = quantity;
    
    // Sauvegardez les changements
    try {
      await this.productRepository.save(product);
      return product;
    } catch (error) {
      throw new Error(`Échec de la mise à jour: ${error.message}`);
    }
  }
}
