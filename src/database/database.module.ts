import { Module } from '@nestjs/common';
import { createConnection } from 'mysql2/promise';

@Module({
  providers: [
    {
      provide: 'MYSQL_CONNECTION',
      useFactory: async () => {
        return await createConnection({
          host: 'localhost',
          user: 'user1',
          password: 'PSWD',
          database: 'gestion_vente_glaces',
        });
      },
    },
  ],
  exports: ['MYSQL_CONNECTION'],
})
export class DatabaseModule {}
