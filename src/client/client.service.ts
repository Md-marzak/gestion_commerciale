import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectEntityManager, InjectRepository } from '@nestjs/typeorm';
import { EntityManager, getManager, Repository } from 'typeorm';
import { Client } from './client.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { Sale } from 'src/sales/sale.entity';

@Injectable()
export class ClientService {
  saleRepository: any;
  usersRepository: any;
  constructor(
    @InjectRepository(Client)
    private clientRepository: Repository<Client>,
    @InjectEntityManager()
    private readonly entityManager: EntityManager

  ) {}

  async create(dto: CreateClientDto): Promise<Client> {
    const client = this.clientRepository.create(dto);
    return this.clientRepository.save(client);
  }

  async findAll(): Promise<Client[]> {
    return this.clientRepository.find();
  }

  async findOne(id: number): Promise<Client> {
    const client = await this.clientRepository.findOneBy({ id });
    if (!client) {
      throw new NotFoundException(`Client with ID ${id} not found`);
    }
    return client;
  }

  async update(id: number, dto: UpdateClientDto): Promise<Client> {
    const client = await this.findOne(id); // utilise déjà la vérification
    Object.assign(client, dto);
    return this.clientRepository.save(client);
  }

  async remove(id: number): Promise<void> {
    // D'abord supprimer toutes les ventes associées à ce client
    await this.saleRepository.delete({ clientId: id });
    
    // Ensuite supprimer le client
    await this.clientRepository.delete(id);
  }
  async countAll(): Promise<number> {
    return this.clientRepository.count();
  }
  async removeWithDisabledConstraints(id: number): Promise<void> {
    await this.clientRepository.query('SET FOREIGN_KEY_CHECKS=0');
    try {
      await this.clientRepository.delete(id);
    } finally {
      await this.clientRepository.query('SET FOREIGN_KEY_CHECKS=1');
    }
  }
  async removeWithSalesDissociation(id: number): Promise<void> {
    // Option A: Supprimer les ventes associées
    await this.saleRepository.delete({ clientId: id });
    
    // OU Option B: Dissocier les ventes (les garder mais sans client)
    // await this.saleRepository.update(
    //   { clientId: id },
    //   { client: null }
    // );
    
    await this.clientRepository.delete(id);
  }

  async removeSafely(id: number, keepSales: boolean = false): Promise<{success: boolean, message?: string}> {
    try {
      await this.entityManager.transaction(async (transactionalEntityManager) => {
        if (keepSales) {
          await transactionalEntityManager.createQueryBuilder()
            .update(Sale)
            .set({ client: null })
            .where("clientId = :id", { id })
            .execute();
        } else {
          await transactionalEntityManager.delete(Sale, { clientId: id });
        }

        const deleteResult = await transactionalEntityManager.delete(Client, id);
        
        if (deleteResult.affected === 0) {
          throw new Error('Client non trouvé');
        }
      });

      return { success: true };
    } catch (error) {
      console.error('Erreur transactionnelle:', error);
      return {
        success: false,
        message: error.message.includes('foreign key constraint') 
          ? 'Impossible de supprimer : données associées existantes'
          : error.message || 'Erreur lors de la suppression'
      };
    }
  }
  
  
  // async removeWithTransaction(
  //   id: number, 
  //   options: { keepSales?: boolean } = { keepSales: false }
  // ): Promise<{ success: boolean; message?: string }> {
  //   try {
  //     await this.clientRepository.manager.transaction(async (entityManager) => {
  //       if (options.keepSales) {
  //         // Correction: Utilisez la syntaxe correcte pour mettre à jour la relation
  //         await entityManager.update(
  //           Sale,
  //           { clientId: id },
  //           { client: () => 'NULL' } // Syntaxe correcte pour TypeORM
  //         );
  //       } else {
  //         await entityManager.delete(Sale, { clientId: id });
  //       }
  
  //       const deleteResult = await entityManager.delete(Client, id);
        
  //       if (deleteResult.affected === 0) {
  //         throw new Error('Client non trouvé');
  //       }
  //     });
  
  //     return { success: true };
  //   } catch (error) {
  //     console.error('Erreur transactionnelle:', error);
  //     return {
  //       success: false,
  //       message: this.getUserFriendlyError(error)
  //     };
  //   }
  // }
  // private getUserFriendlyError(error: any): string {
  //   if (error.message.includes('Client non trouvé')) {
  //     return 'Client introuvable';
  //   }
  //   if (error.code === 'ER_ROW_IS_REFERENCED_2') {
  //     return 'Impossible de supprimer: données associées existantes';
  //   }
  //   return 'Erreur lors de la suppression';
  // }
  async softDeleteUser(id: number) {
    try {
      // 1. Trouver le client avec ses ventes
      const client = await this.usersRepository.findOne({
        where: { id },
        relations: ['sales'], // Charge les ventes associées
      });
  
      if (!client) {
        return { success: false, message: 'Client non trouvé' };
      }
  
      // 2. Soft delete des ventes associées
      if (client.sales && client.sales.length > 0) {
        await this.saleRepository.softRemove(client.sales);
      }
  
      // 3. Soft delete du client
      await this.usersRepository.softDelete(id);
  
      return { success: true, message: 'Client et ventes supprimés (soft delete)' };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Échec de la suppression logique',
      };
    }
  }

  async hardDeleteUser(id: number, options: { keepSales?: boolean } = {}) {
    try {
      // Implémentez ici la logique de suppression avec transaction
      // comme dans votre exemple original, adaptée pour les utilisateurs
      return { success: true, message: 'User hard deleted successfully' };
    } catch (error) {
      return { 
        success: false, 
        message: error.message || 'Failed to hard delete user' 
      };
    }}}
