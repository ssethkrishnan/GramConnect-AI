import { Request } from 'express';
import { RoleCode } from '../enums/role.enum';

export interface AuthenticatedUser {
  id: string;
  panchayatId: string;
  phone: string;
  roles: RoleCode[];
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}
