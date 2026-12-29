#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/87d2fc074817988439ee0d736e396c6ce3be071345d9f27802c4af7094031931/contract';
import endContract from '../../snapshots/87d2fc074817988439ee0d736e396c6ce3be071345d9f27802c4af7094031931/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f1cb41d02c103b86ae217342d7297748d1ad9528831f8c37df92b3ba638f7a20/contract';
import startContract from '../../snapshots/f1cb41d02c103b86ae217342d7297748d1ad9528831f8c37df92b3ba638f7a20/contract.json' with { type: 'json' };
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
        table: 'InspectionSubmission',
        columns: [
          col('bookingId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('token', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['token']),
          checkExpression(
            'InspectionSubmission_type_check_d9895497',
            sql`"type" IN ('PICKUP', 'RETURN')`,
          ),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'InspectionSubmission',
        index: 'InspectionSubmission_bookingId_idx_17848f4a',
        columns: ['bookingId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'InspectionSubmission',
        foreignKey: {
          name: 'InspectionSubmission_bookingId_fkey',
          columns: ['bookingId'],
          references: { schema: 'public', table: 'Booking', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
