import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindManyOptions, IsNull, Not, Repository } from 'typeorm';
import { Sale } from './sale.entity';
import { SaleItem } from './sale-item.entity';
import { CreateSaleDto } from './dto/create-sale.dto';
import { Client } from '../client/client.entity';
import { Product } from '../product/product.entity';
import { Invoice } from './invoice.entity';
import { Payment } from './payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { MailService } from 'src/common/mail.service';
import { PdfService } from 'src/common/pdf.service';
import * as path from 'path';
import * as fs from 'fs';
import { MonthlyGoalService } from 'src/monthly-goal/monthly-goal.service';
@Injectable()
export class SalesService {
 
  generateInvoicePdf(id: number) {
    throw new Error('Method not implemented.');
  }
  constructor(
    @InjectRepository(Sale)
    private saleRepository: Repository<Sale>,

    @InjectRepository(SaleItem)
    private saleItemRepository: Repository<SaleItem>,
    

    @InjectRepository(Client)
    private clientRepository: Repository<Client>,

    @InjectRepository(Product)
    private productRepository: Repository<Product>,

    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,

    private readonly mailService: MailService,

    private readonly pdfService: PdfService,

    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,

    private readonly monthlyGoalService: MonthlyGoalService,

    ) {}

    async create(createSaleDto: CreateSaleDto): Promise<Sale> {
      // Vérification du client
      const client = await this.clientRepository.findOne({ 
          where: { id: createSaleDto.clientId } 
      });
      if (!client) throw new NotFoundException('Client not found');
  
      // Vérification que l'ID vendeur est présent
      if (!createSaleDto.vendeurId) {
          throw new BadRequestException('ID vendeur manquant');
      }
  
      let totalTTC = 0;
      const items: SaleItem[] = [];
      const currentDate = new Date();
  
      // Démarrer la transaction
      const queryRunner = this.saleRepository.manager.connection.createQueryRunner();
      await queryRunner.startTransaction();
  
      try {
          // Traitement des items de la vente
          for (const item of createSaleDto.items) {
              const product = await this.productRepository.findOne({ 
                  where: { id: item.productId } 
              });
              if (!product) throw new NotFoundException(`Product ${item.productId} not found`);
  
              // Vérification du stock
              if (item.quantity > product.quantity) {
                  throw new BadRequestException(`Stock insuffisant pour le produit ${product.designation}`);
              }
  
              const itemTotal = item.quantity * product.priceTTC;
              totalTTC += itemTotal;
              product.quantity -= item.quantity;
              await this.productRepository.save(product);
  
              const saleItem = this.saleItemRepository.create({
                  product,
                  quantity: item.quantity,
                  priceTTC: product.priceTTC,
                  total: itemTotal,
              });
  
              items.push(saleItem);
          }
  
          // Création de la vente avec l'ID du vendeur
          const sale = this.saleRepository.create({
              client,
              items,
              totalTTC,
              vendeurId: createSaleDto.vendeurId, // Ajout de l'ID vendeur
              createdAt: currentDate,
          });
  
          // Sauvegarde de la vente
          const savedSale = await queryRunner.manager.save(sale);
  
          // Création de la facture
          const invoice = this.invoiceRepository.create({
              sale: savedSale,
              totalAmount: totalTTC,
              invoiceDate: currentDate,
          });
          await queryRunner.manager.save(invoice);
  
          await queryRunner.commitTransaction();
  
          // Retourner la vente complète
          return this.saleRepository.findOne({
              where: { id: savedSale.id },
              relations: ['client', 'items', 'items.product', 'invoices'],
          }).then((sale) => {
              if (!sale) throw new NotFoundException('Sale not found');
              return sale;
          });
          
      } catch (error) {
          await queryRunner.rollbackTransaction();
          throw error;
      } finally {
          await queryRunner.release();
      }
  }
  



async addPayment(saleId: number, createPaymentDto: CreatePaymentDto): Promise<Payment> {
  const sale = await this.saleRepository.findOne({
    where: { id: saleId },
    relations: ['client', 'items', 'items.product'],
  });
  if (!sale) throw new NotFoundException('Sale not found');

  const payment = this.paymentRepository.create({
    sale,
    amount: createPaymentDto.amount,
    paymentMethod: createPaymentDto.paymentMethod,
    paymentDate: new Date(),
  });

  await this.paymentRepository.save(payment);

  if (sale.totalTTC === payment.amount) {
    const invoice = this.invoiceRepository.create({
      sale,
      invoiceDate: new Date(),
      totalAmount: sale.totalTTC,
      paymentMethod: payment.paymentMethod,
    });

    const savedInvoice = await this.invoiceRepository.save(invoice);

    // 🔐 Assurer que le dossier existe
    const invoiceDir = path.join(process.cwd(), 'invoices');
    if (!fs.existsSync(invoiceDir)) {
      fs.mkdirSync(invoiceDir, { recursive: true });
    }

    // 📄 Générer le chemin du fichier PDF
    const pdfPath = path.join(invoiceDir, `invoice-${savedInvoice.id}.pdf`);

    // 📦 Générer le PDF
    await this.pdfService.generateInvoicePdf(
      savedInvoice,
      sale,
      pdfPath,
      savedInvoice.id,
      savedInvoice.totalAmount,
    );

    // ✉️ Envoyer le PDF par email
    await this.mailService.sendInvoiceWithPdf(savedInvoice.id, sale.client.email, pdfPath);
  }

  return payment;
}

  async findAll(p0: { relations: string[]; }): Promise<Sale[]> {
    return await this.saleRepository.find({
      relations: ['client', 'items', 'items.product', 'invoices'],
    });
  }

  async findOne(id: number): Promise<Sale> {
    const sale = await this.saleRepository.findOne({
      where: { id },
      relations: ['client', 'items', 'items.product', 'invoices'],
    });

    // Vérification explicite pour éviter 'null'
    if (!sale) {
      throw new NotFoundException('Sale not found');
    }

    return sale;
  }

  async getMonthlySales(year: number, month: number): Promise<number> {
    try {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);
  
      const result = await this.saleRepository
        .createQueryBuilder('sale')
        .select('SUM(sale.totalTTC)', 'total')
        .where('sale.createdAt BETWEEN :start AND :end', { start, end })
        .getRawOne();
  
      return parseFloat(result?.total) || 0;
    } catch (error) {
      console.error('Error in getMonthlySales:', error);
      return 0;
    }
  }
  async getClientHistory(clientId: number): Promise<Sale[]> {
    return this.saleRepository.find({
      where: { client: { id: clientId } },
      relations: ['items', 'items.product', 'invoices'],
      order: { createdAt: 'DESC' },
    });
  }
  
  async getMonthlyProgress() {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
  
    try {
      const [goal, totalSales] = await Promise.all([
        this.monthlyGoalService.getCurrentMonthGoal(),
        this.getMonthlySales(currentYear, currentMonth)
      ]);
  
      if (!goal) {
        return {
          hasGoal: false,
          month: now.toLocaleString('default', { month: 'long', year: 'numeric' })
        };
      }
  
      const percentage = goal.targetAmount > 0 
        ? Math.min((totalSales / goal.targetAmount) * 100, 100)
        : 0;
  
      return {
        hasGoal: true,
        target: goal.targetAmount,
        current: totalSales,
        percentage: Math.round(percentage),
        isCompleted: totalSales >= goal.targetAmount,
        month: now.toLocaleString('default', { month: 'long', year: 'numeric' })
      };
    } catch (error) {
      console.error('Error in getMonthlyProgress:', error);
      return {
        hasGoal: false,
        month: now.toLocaleString('default', { month: 'long', year: 'numeric' })
      };
    }
  }
  async getAdvancedStats() {
    return {
      yearlyTotal: await this.getYearlyTotal(),
      bestSellingProducts: await this.getBestSellers(),
    };
  }

  private async getYearlyTotal(): Promise<number> {
    const result = await this.saleRepository
      .createQueryBuilder('sale')
      .select('SUM(sale.totalTTC)', 'total')
      .where('YEAR(sale.createdAt) = YEAR(CURRENT_DATE())')
      .getRawOne();
    
    return parseFloat(result.total) || 0;
  }

  private async getBestSellers(limit = 5) {
    return this.saleRepository
      .createQueryBuilder('sale')
      .select('productId, SUM(quantity) as totalQuantity')
      .groupBy('productId')
      .orderBy('totalQuantity', 'DESC')
      .limit(limit)
      .getRawMany();
  }
  async getSalesBetweenDates(startDate: Date, endDate: Date): Promise<Sale[]> {
    return this.saleRepository.find({
      where: {
        createdAt: Between(
          startDate,
          endDate
        )
      },
      relations: ['items']
    });
  }
  async getMonthlySalesTotal(year: number, month: number): Promise<number> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    
    const result = await this.saleRepository
      .createQueryBuilder('sale')
      .select('SUM(sale.totalTTC)', 'total')
      .where('sale.createdAt BETWEEN :startDate AND :endDate', {
        startDate,
        endDate
      })
      .getRawOne();
  
    return parseFloat(result?.total) || 0;
  }
  async findVentesALivrer(): Promise<Sale[]> {
    return this.saleRepository.find({
      relations: ['client', 'items', 'items.product', 'bonsLivraison'],
      where: {
        bonsLivraison: { id: IsNull() }
      },
      order: { createdAt: 'DESC' }
    });
  }

  async findVentesLivrees(): Promise<Sale[]> {
    return this.saleRepository.find({
      relations: ['client', 'items', 'items.product', 'bonsLivraison'],
      where: {
        bonsLivraison: { id: Not(IsNull()) } // Seulement les ventes AVEC bons
      },
      order: { createdAt: 'DESC' }
    });
  }

  // Implémentez la méthode find manquante
  async find(options?: any): Promise<Sale[]> {
    return this.saleRepository.find(options);
  }
  async getUnpaidSales(): Promise<Sale[]> {
    return this.saleRepository.find({
      relations: [
        'client', 
        'payments',
        'items',
        'items.product',
        'bonsLivraison'
      ],
      where: {
        bonsLivraison: { id: Not(IsNull()) }, // Seulement les ventes livrées
        payments: { id: IsNull() } // Seulement les ventes SANS paiement
      },
      order: { createdAt: 'DESC' }
    });
  }}

