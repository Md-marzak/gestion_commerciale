import 'express-session';

declare module 'express-session' {
  interface SessionData {
    user: {
      id: number;
      role: string;
    };
    isNew?: boolean; // Ajoutez cette ligne
    // Autres propriétés personnalisées si nécessaire
  }
}