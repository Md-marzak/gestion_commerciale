import { Injectable, ForbiddenException, ConflictException, Inject } from '@nestjs/common';
import { Connection } from 'mysql2/promise';
import * as bcrypt from 'bcrypt';
import { User } from 'src/users/user.entity';

@Injectable()
export class AuthService {
  userRepository: any;
  constructor(@Inject('MYSQL_CONNECTION') private readonly connection: Connection) {}

  async register(Nomuser: string, Prenomuser: string, email: string, password: string, role: string) {
    // Empêche la création d'un admin via l'API
    if (role === 'admin') {
      throw new ForbiddenException("La création d'un administrateur via l'API est interdite.");
    }

    const [rows] = await this.connection.execute(
      'SELECT * FROM users WHERE email = ?',
      [email],
    );
    if ((rows as any[]).length > 0) {
      throw new ConflictException('Un utilisateur avec cet email existe déjà.');
    }

    await this.connection.execute(
      'INSERT INTO users (Nomuser, Prenomuser, email, password, role) VALUES (?, ?, ?, ?, ?)',
      [Nomuser, Prenomuser, email, password, role], // mot de passe en clair
    );
    
    return { message: 'Utilisateur enregistré avec succès' };
  }

  async validateUser(email: string, password: string): Promise<any> {
    const [rows] = await this.connection.execute(
      'SELECT * FROM users WHERE email = ?',
      [email],
    );
  
    const user = (rows as any[])[0];
    if (!user) return null;
  
    // Comparaison simple sans hachage
    if (user.password !== password) return null;
  
    return user;
  }
  
  async findUserByEmail(email: string) {
    const [rows] = await this.connection.execute(
      'SELECT * FROM users WHERE email = ?',
      [email],
    );
    return (rows as any[])[0];
  }
  async findById(id: number) {
    const [rows]: any[] = await this.connection.execute(
      'SELECT * FROM users WHERE id = ?',
      [id],
    );
  
    return rows[0]; // retourne l'utilisateur s'il est trouvé
  }
  
  
}
