#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/87d2fc074817988439ee0d736e396c6ce3be071345d9f27802c4af7094031931/contract';
import startContract from '../../snapshots/87d2fc074817988439ee0d736e396c6ce3be071345d9f27802c4af7094031931/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/9949542f2395356936dad64d68646b9aa02476afa3a07804f3bce030fec6b001/contract';
import endContract from '../../snapshots/9949542f2395356936dad64d68646b9aa02476afa3a07804f3bce030fec6b001/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Booking',
        column: col('signedAgreementFileName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Booking',
        column: col('signedAgreementKey', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Customer',
        column: col('cnicBackKey', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Customer',
        column: col('cnicFrontKey', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Customer',
        column: col('cnicNumber', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
