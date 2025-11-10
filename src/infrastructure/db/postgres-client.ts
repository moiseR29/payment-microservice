import { Pool } from 'pg';
import { config } from '../../config/env';
import { logger } from '../../shared/logger';

let pool: Pool;

export const getPool = (): Pool => {
  if (!pool) {
    pool = new Pool({
      connectionString: config.databaseUrl
    });

    pool.on('error', (error: Error) => {
      logger.error('Error en la conexión a PostgreSQL', error);
    });
  }

  return pool;
};
