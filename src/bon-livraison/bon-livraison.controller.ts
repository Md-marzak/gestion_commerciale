import { Controller, Post, Body, Param, Patch, Get } from '@nestjs/common';
import { BonLivraisonService } from './bon-livraison.service';
import { CreateBonLivraisonDto } from './dto/create-bon-livraison.dto';

@Controller('bons-livraison')
export class BonLivraisonController {
  constructor(private readonly bonLivraisonService: BonLivraisonService) {}

  @Post()
  async create(@Body() createDto: CreateBonLivraisonDto) {
    return this.bonLivraisonService.create(createDto);
  }

  @Patch(':id/valider')
  async valider(@Param('id') id: string) {
    return this.bonLivraisonService.validerLivraison(parseInt(id));
  }

  @Get('sale/:saleId')
  async getBySale(@Param('saleId') saleId: string) {
    return this.bonLivraisonService.findBySale(parseInt(saleId));
  }
}