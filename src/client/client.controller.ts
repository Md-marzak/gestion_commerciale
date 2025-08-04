// client.controller.ts
import { Controller, Get, Post, Put, Delete, Body, Param, HttpException, HttpStatus } from '@nestjs/common';
import { ClientService } from './client.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Controller('clients')
export class ClientController {
  usersService: any;
  constructor(private readonly clientService: ClientService) {}

  @Post()
  create(@Body() dto: CreateClientDto) {
    return this.clientService.create(dto);
  }

  @Get()
  findAll() {
    return this.clientService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.clientService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateClientDto) {
    return this.clientService.update(+id, dto);
  }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.clientService.remove(+id);
  // }
  @Delete(':id')
  async remove(
    @Param('id') id: number,
    @Body() body: { keepSales?: boolean }
  ) {
    return this.clientService.removeSafely(id, body?.keepSales);
  }
  // Optionnel: Endpoint pour suppression avec dissociation
  @Delete('soft/:id')
  async softDeleteUser(@Param('id') id: number) {
    return this.clientService.softDeleteUser(id);
  }

  @Delete('hard/:id')
  async hardDeleteUser(
    @Param('id') id: number,
    @Body() options: { keepSales?: boolean }
  ) {
    return this.clientService.hardDeleteUser(id, options);
  }
}
