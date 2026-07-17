import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBudgetImportDto } from './dto';
import { BudgetEntry, BudgetImport, BudgetImportError, BudgetPeriod } from './entities';

@Injectable()
export class BudgetService {
  constructor(
    @InjectRepository(BudgetPeriod) private readonly periods: Repository<BudgetPeriod>,
    @InjectRepository(BudgetEntry) private readonly entries: Repository<BudgetEntry>,
    @InjectRepository(BudgetImport) private readonly imports: Repository<BudgetImport>,
    @InjectRepository(BudgetImportError)
    private readonly importErrors: Repository<BudgetImportError>,
  ) {}

  /**
   * Validates every row before writing any entries; a single bad row
   * fails the whole import rather than partially publishing a budget
   * (plan section 4: "import validation and approval workflow").
   */
  async submitImport(
    panchayatId: string,
    officialId: string,
    dto: CreateBudgetImportDto,
  ): Promise<BudgetImport> {
    let period = await this.periods.findOne({ where: { panchayatId, year: dto.year } });
    if (!period) {
      period = await this.periods.save(
        this.periods.create({
          panchayatId,
          year: dto.year,
          createdBy: officialId,
          updatedBy: officialId,
        }),
      );
    }

    const budgetImport = await this.imports.save(
      this.imports.create({
        panchayatId,
        budgetPeriodId: period.id,
        fileName: dto.fileName,
        storageKey: `pending/${dto.fileName}`,
        status: 'pending',
        rowCount: dto.rows.length,
        createdBy: officialId,
        updatedBy: officialId,
      }),
    );

    const errors: BudgetImportError[] = [];
    dto.rows.forEach((row, index) => {
      if (row.utilizedAmount > row.allocatedAmount) {
        errors.push(
          this.importErrors.create({
            panchayatId,
            budgetImportId: budgetImport.id,
            rowNumber: index + 1,
            message: `Row ${index + 1}: utilized amount exceeds allocated amount for "${row.category}"`,
            createdBy: officialId,
            updatedBy: officialId,
          }),
        );
      }
    });

    if (errors.length > 0) {
      await this.importErrors.save(errors);
      budgetImport.status = 'failed';
      await this.imports.save(budgetImport);
      throw new BadRequestException({
        message: 'Budget import failed validation',
        importId: budgetImport.id,
        errorCount: errors.length,
      });
    }

    await this.entries.save(
      dto.rows.map((row) =>
        this.entries.create({
          panchayatId,
          budgetPeriodId: period!.id,
          importId: budgetImport.id,
          type: row.type,
          category: row.category,
          allocatedAmount: row.allocatedAmount,
          utilizedAmount: row.utilizedAmount,
          createdBy: officialId,
          updatedBy: officialId,
        }),
      ),
    );

    budgetImport.status = 'validated';
    return this.imports.save(budgetImport);
  }

  async approveImport(
    panchayatId: string,
    importId: string,
    approverId: string,
  ): Promise<BudgetImport> {
    const budgetImport = await this.imports.findOne({ where: { id: importId, panchayatId } });
    if (!budgetImport) {
      throw new BadRequestException('Budget import not found');
    }
    if (budgetImport.status !== 'validated') {
      throw new BadRequestException('Only validated imports can be approved');
    }
    budgetImport.status = 'approved';
    budgetImport.approvedBy = approverId;
    await this.imports.save(budgetImport);
    await this.periods.update(
      { id: budgetImport.budgetPeriodId, panchayatId },
      { isPublished: true },
    );
    return budgetImport;
  }

  async importErrorReport(panchayatId: string, importId: string) {
    return this.importErrors.find({ where: { budgetImportId: importId, panchayatId } });
  }

  /** Import history for the reconciliation view (plan section 4). */
  async listImports(panchayatId: string): Promise<BudgetImport[]> {
    return this.imports.find({ where: { panchayatId }, order: { createdAt: 'DESC' } });
  }

  /** Public read-only dashboard - plan section 4. */
  async publicDashboard(panchayatId: string, year?: number) {
    const period = year
      ? await this.periods.findOne({ where: { panchayatId, year, isPublished: true } })
      : await this.periods.findOne({
          where: { panchayatId, isPublished: true },
          order: { year: 'DESC' },
        });
    if (!period) {
      return { year: year ?? null, entries: [] };
    }
    const entries = await this.entries.find({ where: { panchayatId, budgetPeriodId: period.id } });
    return { year: period.year, entries };
  }
}
