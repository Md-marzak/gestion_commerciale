// src/common/interfaces/mysql-results.interface.ts
interface QueryResult<T = any> {
    results: T[];
    fields?: any[];
  }
  
  interface OkPacket {
    affectedRows: number;
    insertId: number;
    warningStatus: number;
  }