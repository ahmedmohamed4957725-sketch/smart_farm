#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/54f3f8582a4bd69ff36a7943c57291828788abc1e1c68056d3d9187e6fd9a583/contract';
import startContract from '../../snapshots/54f3f8582a4bd69ff36a7943c57291828788abc1e1c68056d3d9187e6fd9a583/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/850cf228582b6a420e131d002769646f09283d85f6f7723391eaf01bda8f66f3/contract';
import endContract from '../../snapshots/850cf228582b6a420e131d002769646f09283d85f6f7723391eaf01bda8f66f3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'sensors',
        constraint: 'sensors_device_id_field_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropIndex({
        schema: 'public',
        table: 'sensors',
        index: 'sensors_device_id_field_id_idx_fae078a8',
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'sensors',
        foreignKey: {
          name: 'sensors_device_id_fkey',
          columns: ['device_id'],
          references: { schema: 'public', table: 'devices', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'sensors',
        foreignKey: {
          name: 'sensors_field_id_fkey',
          columns: ['field_id'],
          references: { schema: 'public', table: 'field', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
