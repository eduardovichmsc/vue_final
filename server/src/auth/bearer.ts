import type { Request } from 'express';

export const extractBearer = (req: Request): string | null => {
  const [type, token] = (req.headers.authorization ?? '').split(' ');
  return type === 'Bearer' && token ? token : null;
};
