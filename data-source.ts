// data-source.ts
import { DataSource } from 'typeorm';
import { User } from './src/users/user.entity';

// Ajoute ici toutes les entités de ton projet

export const AppDataSource = new DataSource({
  type: 'mysql', // ou 'postgres' selon ton cas
  host: 'localhost',
  port: 3306,
  username: 'user1',
  password: 'PSWD',
  database: 'gestion_vente_glaces',
  entities: [User],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
});
