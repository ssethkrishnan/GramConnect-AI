import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Seeds one row per RoleCode (src/common/enums/role.enum.ts). Required
 * before OTP login can work: AuthService.verifyOtp looks up the `citizen`
 * role to assign to a newly-created user (backend/README.md, "Seeding
 * roles").
 */
export class SeedRoles1784299661051 implements MigrationInterface {
  name = 'SeedRoles1784299661051';

  private readonly roles: Array<{ code: string; label: string }> = [
    { code: 'citizen', label: 'Citizen' },
    { code: 'household_delegate', label: 'Household Delegate' },
    { code: 'field_worker', label: 'Field Worker' },
    { code: 'supervisor', label: 'Supervisor' },
    { code: 'panchayat_official', label: 'Panchayat Official' },
    { code: 'district_administrator', label: 'District Administrator' },
    { code: 'auditor', label: 'Auditor' },
  ];

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const role of this.roles) {
      await queryRunner.query(
        `INSERT INTO "roles" ("code", "label") VALUES ($1, $2) ON CONFLICT ("code") DO NOTHING`,
        [role.code, role.label],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const codes = this.roles.map((role) => role.code);
    await queryRunner.query(`DELETE FROM "roles" WHERE "code" = ANY($1)`, [codes]);
  }
}
