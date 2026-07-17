import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { BaseEntity } from '../entities/base.entity';
import { TenantScopedService } from './tenant-scoped.service';

class FakeEntity extends BaseEntity {
  name: string;
}

class FakeService extends TenantScopedService<FakeEntity> {
  constructor(repository: Repository<FakeEntity>) {
    super(repository);
  }
}

/**
 * Plan section 5: "Tenant isolation must be tested explicitly." This test
 * proves that a record belonging to Panchayat A is invisible to a caller
 * scoped to Panchayat B, even when the record id is known.
 */
describe('TenantScopedService tenant isolation', () => {
  const panchayatA = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const panchayatB = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  const recordId = 'cccccccc-cccc-cccc-cccc-cccccccccccc';

  const store = new Map<string, FakeEntity>();

  const repository = {
    findOne: jest.fn(({ where }: { where: { id: string; panchayatId: string } }) => {
      const entity = store.get(where.id);
      if (!entity || entity.panchayatId !== where.panchayatId) {
        return Promise.resolve(null);
      }
      return Promise.resolve(entity);
    }),
    metadata: { name: 'FakeEntity' },
  } as unknown as Repository<FakeEntity>;

  const service = new FakeService(repository);

  beforeAll(() => {
    store.set(recordId, {
      id: recordId,
      panchayatId: panchayatA,
      name: 'owned by panchayat A',
    } as FakeEntity);
  });

  it('returns the record for the owning panchayat', async () => {
    const entity = await service.findOneOrFail(panchayatA, recordId);
    expect(entity.id).toBe(recordId);
  });

  it('throws NotFoundException when a different panchayat requests the same id', async () => {
    await expect(service.findOneOrFail(panchayatB, recordId)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
