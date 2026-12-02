import * as migration_20261201_104351_initial from './20261201_104351_initial';
import * as migration_20261202_054911_api_keys from './20261202_054911_api_keys';

export const migrations = [
  {
    up: migration_20261201_104351_initial.up,
    down: migration_20261201_104351_initial.down,
    name: '20261201_104351_initial',
  },
  {
    up: migration_20261202_054911_api_keys.up,
    down: migration_20261202_054911_api_keys.down,
    name: '20261202_054911_api_keys'
  },
];
