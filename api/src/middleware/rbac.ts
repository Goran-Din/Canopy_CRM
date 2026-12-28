import type { Request, Response, NextFunction } from 'express';

export function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ status: 'error', message: 'Authentication required' });
      return;
    }

    const userRoles = req.user.roles.map((r) => r.role);
    const hasRole = allowedRoles.some((role) => userRoles.includes(role));

    if (!hasRole) {
      res.status(403).json({ status: 'error', message: 'Insufficient permissions' });
      return;
    }

    next();
  };
}

/**
 * Allow the request only when the caller is an owner OR is acting on their own
 * record (req.params[paramName] === their own user id). Used for routes that an
 * admin may perform on anyone but a user may also perform on themselves — e.g.
 * changing a password. Prevents a non-owner from modifying another user.
 */
export function requireOwnerOrSelf(paramName = 'id') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ status: 'error', message: 'Authentication required' });
      return;
    }

    const isOwner = req.user.roles.some((r) => r.role === 'owner');
    const isSelf = req.params[paramName] === req.user.id;

    if (!isOwner && !isSelf) {
      res.status(403).json({ status: 'error', message: 'Insufficient permissions' });
      return;
    }

    next();
  };
}
