import { Request, Response, NextFunction } from 'express';
import { ApplicationError } from '../../application/errors/application-error';
import { logger } from '../../shared/logger';

export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  void _next;
  if (err instanceof ApplicationError) {
    return res.status(err.statusCode).json({
      error: err.message
    });
  }

  logger.error('Error inesperado', err);

  return res.status(500).json({
    error: 'Error interno del servidor'
  });
};
