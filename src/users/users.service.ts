import { Injectable, Inject, ForbiddenException } from '@nestjs/common';
import { Connection } from 'mysql2/promise';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './create-user.dto';

@Injectable()
export class UsersService {
  constructor(@Inject('MYSQL_CONNECTION') private connection: Connection) {}

  async createUser(dto: CreateUserDto) {
    if (dto.role === 'admin') {
      throw new ForbiddenException('Impossible de créer un administrateur via l’API');
    }

    //const hashed = await bcrypt.hash(dto.password, 10);

    const [existing] = await this.connection.execute(
      'SELECT * FROM users WHERE email = ?',
      [dto.email],
    );
    if ((existing as any[]).length > 0) {
      throw new ForbiddenException('Email déjà utilisé');
    }

    await this.connection.execute(
      'INSERT INTO users (Nomuser, Prenomuser, email, password, role) VALUES (?, ?, ?, ?, ?)',
      [dto.Nomuser, dto.Prenomuser, dto.email, dto.password, dto.role],
    );

    return { message: 'Utilisateur créé avec succès' };
  }

  async getAllUsers() {
    const [users] = await this.connection.execute('SELECT id, Nomuser, Prenomuser, email, role FROM users');
    return users;
  }

  async deleteUser(id: number) {
    await this.connection.execute('DELETE FROM users WHERE id = ?', [id]);
    return { message: 'Utilisateur supprimé' };
  }
  async countByRole(role: string): Promise<number> {
    const [rows] = await this.connection.execute(
      'SELECT COUNT(*) AS count FROM users WHERE role = ?',
      [role],
    );
    const result = rows as { count: number }[];
    return result[0].count;
  }
}
