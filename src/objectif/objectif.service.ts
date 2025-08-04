import {
    Injectable,
    NotFoundException,
    BadRequestException,
  } from '@nestjs/common';
  import { InjectRepository } from '@nestjs/typeorm';
  import { Repository } from 'typeorm';
  import { Objectif } from './objectif.entity';
  import { CreateObjectifDto } from './dto/create-objectif.dto';
  import { User } from 'src/users/user.entity';
  
  @Injectable()
  export class ObjectifService {
    constructor(
      @InjectRepository(Objectif)
      private readonly objectifRepository: Repository<Objectif>,
  
      @InjectRepository(User)
      private readonly userRepository: Repository<User>,
    ) {}
  
    // ✅ Créer un objectif pour un vendeur
    async create(createObjectifDto: CreateObjectifDto): Promise<Objectif> {
      const { vendeurId, mois, annee, objectif } = createObjectifDto;
  
      // 🔍 Vérifier que l'utilisateur existe et a bien le rôle 'vendeur'
      const vendeur = await this.userRepository.findOne({
        where: { id: vendeurId },
      });
  
      if (!vendeur) {
        throw new NotFoundException(`Aucun utilisateur avec l'ID ${vendeurId}`);
      }
  
      if (vendeur.role !== 'vendeur') {
        throw new BadRequestException(
          `L'utilisateur avec l'ID ${vendeurId} n'est pas un vendeur`,
        );
      }
  
      // ❗ Vérifier qu'un objectif pour le même mois/année/vendeur n'existe pas déjà
      const existing = await this.objectifRepository.findOne({
        where: { vendeur: { id: vendeurId }, mois, annee },
      });
  
      if (existing) {
        throw new BadRequestException(
          `Un objectif pour le mois ${mois} ${annee} existe déjà pour ce vendeur.`,
        );
      }
  
      // ✅ Créer et enregistrer l’objectif
      const newObjectif = this.objectifRepository.create({
        mois,
        annee,
        objectif,
        vendeur,
      });
  
      return await this.objectifRepository.save(newObjectif);
    }
  
    // 🔁 Récupérer tous les objectifs
    async findAll(): Promise<Objectif[]> {
      return this.objectifRepository.find({
        relations: ['vendeur'],
        order: { annee: 'DESC', mois: 'DESC' },
      });
    }
  
    // 🔍 Récupérer les objectifs d’un vendeur
    async findByVendeur(vendeurId: number): Promise<Objectif[]> {
      const vendeur = await this.userRepository.findOne({
        where: { id: vendeurId },
      });
  
      if (!vendeur) {
        throw new NotFoundException(
          `Aucun utilisateur trouvé avec l'ID ${vendeurId}`,
        );
      }
  
      if (vendeur.role !== 'vendeur') {
        throw new BadRequestException(
          `L'utilisateur avec l'ID ${vendeurId} n'est pas un vendeur`,
        );
      }
  
      return this.objectifRepository.find({
        where: { vendeur: { id: vendeurId } },
        relations: ['vendeur'],
        order: { annee: 'DESC', mois: 'DESC' },
      });
    }
  }
  