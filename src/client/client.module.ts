// client.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Client } from './client.entity';
import { ClientService } from './client.service';
import { ClientController } from './client.controller';
import { Sale } from '../sales/sale.entity';
@Module({
  imports: [TypeOrmModule.forFeature([Client,Sale])],
  providers: [ClientService],
  controllers: [ClientController],
  exports : [ClientService],
})
export class ClientModule {}
