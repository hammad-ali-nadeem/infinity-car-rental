#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/acbbc71bbaa7c4ad8d53c751f46a4ca370d105959454987fa5f7a72fe2c8cf05/contract';
import startContract from '../../snapshots/acbbc71bbaa7c4ad8d53c751f46a4ca370d105959454987fa5f7a72fe2c8cf05/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f1cb41d02c103b86ae217342d7297748d1ad9528831f8c37df92b3ba638f7a20/contract';
import endContract from '../../snapshots/f1cb41d02c103b86ae217342d7297748d1ad9528831f8c37df92b3ba638f7a20/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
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
        table: 'BookingInspection',
        columns: [
          col('bookingId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('inspectedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('inspectedById', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'BookingInspection_type_check_d9895497',
            sql`"type" IN ('PICKUP', 'RETURN')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'BookingInspectionImage',
        columns: [
          col('altText', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('imageUrl', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('inspectionId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('sortOrder', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'BookingInspection',
        constraint: 'BookingInspection_bookingId_type_key',
        columns: ['bookingId', 'type'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BookingInspection',
        index: 'BookingInspection_bookingId_idx_17848f4a',
        columns: ['bookingId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BookingInspection',
        index: 'BookingInspection_inspectedById_idx_62275c87',
        columns: ['inspectedById'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BookingInspectionImage',
        index: 'BookingInspectionImage_inspectionId_idx_8d93ea9a',
        columns: ['inspectionId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'BookingInspection',
        foreignKey: {
          name: 'BookingInspection_bookingId_fkey',
          columns: ['bookingId'],
          references: { schema: 'public', table: 'Booking', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'BookingInspection',
        foreignKey: {
          name: 'BookingInspection_inspectedById_fkey',
          columns: ['inspectedById'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'BookingInspectionImage',
        foreignKey: {
          name: 'BookingInspectionImage_inspectionId_fkey',
          columns: ['inspectionId'],
          references: { schema: 'public', table: 'BookingInspection', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
