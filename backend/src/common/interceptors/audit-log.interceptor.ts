import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from '../../modules/audit/audit.service';
import { AuthenticatedRequest } from '../interfaces/authenticated-request.interface';

const AUDITED_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

/**
 * Writes a lightweight audit_events row for every state-changing request.
 * Login, role changes and data exports are recorded explicitly by their
 * own services (plan section 4: identity module responsibilities); this
 * interceptor is the catch-all for everything else so mutation of any
 * business record is always traceable to a user, panchayat and timestamp.
 */
@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (!AUDITED_METHODS.has(request.method) || !request.user) {
      return next.handle();
    }

    return next.handle().pipe(
      tap(() => {
        void this.auditService.record({
          panchayatId: request.user.panchayatId,
          actorId: request.user.id,
          action: `${request.method} ${request.route?.path ?? request.url}`,
          entityType: context.getClass().name,
        });
      }),
    );
  }
}
