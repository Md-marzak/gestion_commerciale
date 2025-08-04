import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { Product } from '../product/product.entity';
import { SaleItem } from '../sales/sale-item.entity';
import { UsersService } from '../users/users.service';
import { ClientService } from '../client/client.service';
import { ProductService } from '../product/product.service';
import { Sale } from 'src/sales/sale.entity';

@Injectable()
export class DashboardService {
  
  constructor(
    private readonly userService: UsersService,
    private readonly clientService: ClientService,
    private readonly productService: ProductService,

    @InjectRepository(Sale)
    private readonly saleRepository: Repository<Sale>,

    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,

    @InjectRepository(SaleItem)
    private readonly saleItemRepo: Repository<SaleItem>,
  ) {}

  async getStats() {
    const [vendeurs, caissiers, clients, produits, lowStockProducts] = await Promise.all([
      this.userService.countByRole('vendeur'),
      this.userService.countByRole('caissier'),
      this.clientService.countAll(),
      this.productService.countAll(),
      this.getLowStockProducts(), // Nouvelle méthode pour les produits en stock faible
    ]);

    const [produitPlusCommande, caParMois, topProduits] = await Promise.all([
      this.getMostOrderedProduct(),
      this.getMonthlyRevenue(),
      this.getTopProducts(5),
    ]);
    
    return {
      vendeurs,
      caissiers,
      clients,
      produits,
      produitPlusCommande: produitPlusCommande || null,
      caParMois,
      topProduits: topProduits || [],
      lowStockProducts, // Ajout des produits en stock faible
    };
  }

  // Méthode existante pour le produit le plus commandé
  private async getMostOrderedProduct() {
    return this.saleItemRepo
      .createQueryBuilder('item')
      .leftJoin('item.product', 'product')
      .select('product.id', 'id')
      .addSelect('product.designation', 'nom')
      .addSelect('SUM(item.quantity)', 'totalCommandes')
      .groupBy('product.id')
      .orderBy('totalCommandes', 'DESC')
      .limit(1)
      .getRawOne();
  }

  // Méthode existante pour le CA par mois
  private async getMonthlyRevenue() {
    return this.saleItemRepo
      .createQueryBuilder('item')
      .leftJoin('item.sale', 'sale')
      .select("DATE_FORMAT(sale.createdAt, '%Y-%m')", 'mois')
      .addSelect('SUM(item.total)', 'total')
      .groupBy('mois')
      .orderBy('mois', 'ASC')
      .getRawMany();
  }

  // Méthode existante pour les top produits
  private async getTopProducts(limit: number) {
    return this.saleItemRepo
      .createQueryBuilder('item')
      .leftJoin('item.product', 'product')
      .select('product.designation', 'name')
      .addSelect('SUM(item.quantity)', 'value')
      .groupBy('product.id')
      .orderBy('value', 'DESC')
      .limit(limit)
      .getRawMany();
  }

  // Nouvelle méthode pour les produits en stock faible
  async getLowStockProducts(threshold: number = 5) {
    return this.productRepo.find({
      where: {
        quantity: LessThanOrEqual(threshold),
      },
      select: ['id', 'reference', 'designation', 'quantity', 'priceHT', 'priceTTC', 'seuilAlert'],
      relations: ['category'],
      order: {
        quantity: 'ASC',
      },
    });
  }
  async getSalesReport() {
    return this.saleItemRepo
      .createQueryBuilder('item')
      .leftJoin('item.product', 'product')
      .select('product.designation', 'product')
      .addSelect('item.priceTTC', 'priceTTC')
      .addSelect('SUM(item.quantity)', 'totalQuantity')
      .addSelect('SUM(item.quantity * item.priceTTC)', 'total')
      .groupBy('product.designation')
      .addGroupBy('item.priceTTC')
      .getRawMany();
  }

  async getRecentSales(limit: number) {
    return this.saleRepository.find({
      relations: ['client', 'items', 'items.product'],
      order: { createdAt: 'DESC' },
      take: limit,
    });

}}