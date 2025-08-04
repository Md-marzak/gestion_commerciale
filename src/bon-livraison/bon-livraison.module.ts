import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BonLivraison } from './bon-livraison.entity';
import { BonLivraisonService } from './bon-livraison.service';
import { BonLivraisonController } from './bon-livraison.controller';
import { Sale } from '../sales/sale.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([BonLivraison, Sale]),
  ],
  providers: [BonLivraisonService],
  controllers: [BonLivraisonController],
  exports: [BonLivraisonService]
})
export class BonLivraisonModule {}