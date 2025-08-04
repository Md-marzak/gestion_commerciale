// objectif.entity.ts
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
  } from 'typeorm';
  import { User } from 'src/users/user.entity';
  
  @Entity()
  export class Objectif {
    @PrimaryGeneratedColumn()
    id: number;
  
    @Column()
    mois: string; // exemple : "Janvier", ou "01"
  
    @Column()
    annee: number;
  
    @Column()
    objectif: number;
  
    @ManyToOne(() => User, (user) => user.objectifs, { eager: true })
    @JoinColumn({ name: 'vendeurId' })
    vendeur: User;
  }
  