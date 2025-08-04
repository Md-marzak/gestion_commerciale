import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BonLivraison } from './bon-livraison.entity';
import { CreateBonLivraisonDto } from './dto/create-bon-livraison.dto';
import { Sale } from '../sales/sale.entity';

@Injectable()
export class BonLivraisonService {
  findOne(arg0: { where: { sale: { id: number; }; estLivree: boolean; }; }) {
    throw new Error('Method not implemented.');
  }
  constructor(
    @InjectRepository(BonLivraison)
    private readonly bonLivraisonRepository: Repository<BonLivraison>,
    @InjectRepository(Sale)
    private readonly saleRepository: Repository<Sale>,
  ) {}

  async create(createDto: CreateBonLivraisonDto): Promise<BonLivraison> {
    const sale = await this.saleRepository.findOne({
      where: { id: createDto.saleId },
      relations: ['client', 'items', 'items.product']
    });

    if (!sale) {
      throw new NotFoundException(`Vente avec ID ${createDto.saleId} non trouvée`);
    }

    const bonLivraison = this.bonLivraisonRepository.create({
      dateLivraison: new Date(createDto.dateLivraison),
      estLivree: false,
      sale
    });

    return this.bonLivraisonRepository.save(bonLivraison);
  }

  async validerLivraison(id: number): Promise<BonLivraison> {
    const bonLivraison = await this.bonLivraisonRepository.findOneBy({ id });
    if (!bonLivraison) {
      throw new NotFoundException(`Bon de livraison avec ID ${id} non trouvé`);
    }

    bonLivraison.estLivree = true;
    return this.bonLivraisonRepository.save(bonLivraison);
  }

  async findBySale(saleId: number): Promise<BonLivraison[]> {
    return this.bonLivraisonRepository.find({
      where: { sale: { id: saleId } },
      relations: ['sale', 'sale.client']
    });
  }
}