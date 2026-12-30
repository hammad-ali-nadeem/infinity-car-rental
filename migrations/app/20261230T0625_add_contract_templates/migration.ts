#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/177cba349001ec4ba017e1b2577033fa44b6acb9dc0da3b2355dfa0b72e63be4/contract';
import endContract from '../../snapshots/177cba349001ec4ba017e1b2577033fa44b6acb9dc0da3b2355dfa0b72e63be4/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/9949542f2395356936dad64d68646b9aa02476afa3a07804f3bce030fec6b001/contract';
import startContract from '../../snapshots/9949542f2395356936dad64d68646b9aa02476afa3a07804f3bce030fec6b001/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'ContractTemplate',
        columns: [
          col('content', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('language', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'ContractTemplate_language_check_d942f909',
            sql`"language" IN ('ENGLISH', 'URDU')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ContractTemplate',
        constraint: 'ContractTemplate_language_key',
        columns: ['language'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
