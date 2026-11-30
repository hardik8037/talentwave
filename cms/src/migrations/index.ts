import * as migration_20261129_214007_phase2_core_cms from './20261129_214007_phase2_core_cms';
import * as migration_20261130_065510_phase3_schema_preparation from './20261130_065510_phase3_schema_preparation';

export const migrations = [
  {
    up: migration_20261129_214007_phase2_core_cms.up,
    down: migration_20261129_214007_phase2_core_cms.down,
    name: '20261129_214007_phase2_core_cms',
  },
  {
    up: migration_20261130_065510_phase3_schema_preparation.up,
    down: migration_20261130_065510_phase3_schema_preparation.down,
    name: '20261130_065510_phase3_schema_preparation'
  },
];
