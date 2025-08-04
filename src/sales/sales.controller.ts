import { Controller, Post, Body, Get, Param, ParseIntPipe, NotFoundException, Res, Query, UseGuards, Req, ForbiddenException } from '@nestjs/common';
import { SalesService } from './sales.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { Response } from 'express'; // Assure-toi d'importer Response
import * as fs from 'fs';
import * as path from 'path';
import { BonLivraisonService } from 'src/bon-livraison/bon-livraison.service';
import { FindManyOptions, IsNull, Not } from 'typeorm';
import { AuthGuard } from '@nestjs/passport';
import { Sale } from './sale.entity';

@Controller('sales')
export class SalesController {
  salesRepository: any;
  connection: any;
  constructor(private readonly salesService: SalesService,
    private readonly bonLivraisonService: BonLivraisonService
  ) {}

@Post()

async create(
    @Body() createSaleDto: CreateSaleDto) {

    return this.salesService.create(createSaleDto);
}
 // Dans votre controller TypeORM (backend)
@Get()
async findAll() {
  return this.salesService.findAll({
    relations: ['bonsLivraison'] // Charge explicitement la relation
  });
}

  @Get('monthly')
  //@UseGuards(AuthGuard)
  async getMonthlySales(
    @Query('year') year: number,
    @Query('month') month: number
  ) {
    return {
      total: await this.salesService.getMonthlySales(year, month)
    };
  }

  @Get('monthly-progress')
async getMonthlyProgress() {
  const progress = await this.salesService.getMonthlyProgress();
  if (!progress) return null;
  
  // Conversion explicite en nombre
  return {
    ...progress,
    target: Number(progress.target),
    current: Number(progress.current)
  };}

  @Get('stats')
  //@UseGuards(AdminGuard)
  async getSalesStats() {
    return this.salesService.getAdvancedStats();
  }
  @Post(':id/payments')
  async addPayment(
    @Param('id') saleId: number,
    @Body() createPaymentDto: CreatePaymentDto,
  ) {
    return this.salesService.addPayment(saleId, createPaymentDto);
  }
  @Get(':id/pdf')
  async downloadPdf(@Param('id') id: number, @Res() res: Response) {
    const pdfBuffer = await this.salesService.generateInvoicePdf(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="invoice-${id}.pdf"`,
    });
    res.send(pdfBuffer);
  }
  @Post(':id/valider-livraison')
  async validerLivraison(@Param('id') id: string) {
    // Trouver le bon de livraison associé à cette vente
    const bons = await this.bonLivraisonService.findBySale(parseInt(id));
    
    if (bons.length === 0) {
      // Créer un bon de livraison si inexistant
      const bon = await this.bonLivraisonService.create({
        saleId: parseInt(id),
        dateLivraison: new Date().toISOString()
      });
      return this.bonLivraisonService.validerLivraison(bon.id);
    }
    
    // Valider le premier bon trouvé
    return this.bonLivraisonService.validerLivraison(bons[0].id);
  }
  @Get('a-livrer')
  async findVentesALivrer() {
    return this.salesService.findVentesALivrer();
  }

  @Get('livraisons')
  async findVentesLivrees() {
    return this.salesService.findVentesLivrees();
  }
  @Get('client/:clientId') // La route complète sera /sales/client/:clientId
  async getClientHistory(@Param('clientId') clientId: number) {
    return this.salesService.getClientHistory(clientId);
  }
  @Get('/unpaid')
async getUnpaidSales() {
  return this.salesService.getUnpaidSales();
}
  
  }
  

