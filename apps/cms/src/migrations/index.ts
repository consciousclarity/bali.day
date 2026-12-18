import * as migration_20261201_104351_initial from './20261201_104351_initial';
import * as migration_20261202_054911_api_keys from './20261202_054911_api_keys';
import * as migration_20261202_131046_image_sizes_webp from './20261202_131046_image_sizes_webp';
import * as migration_20261208_061024_temples from './20261208_061024_temples';
import * as migration_20261208_063759_notices from './20261208_063759_notices';
import * as migration_20261208_124050_i18n from './20261208_124050_i18n';
import * as migration_20261209_030222_events_dates_confirmed from './20261209_030222_events_dates_confirmed';
import * as migration_20261211_014148_locales_more from './20261211_014148_locales_more';
import * as migration_20261211_053352_pages_guides from './20261211_053352_pages_guides';
import * as migration_20261214_142056_places from './20261214_142056_places';
import * as migration_20261218_012519_news from './20261218_012519_news';

export const migrations = [
  {
    up: migration_20261201_104351_initial.up,
    down: migration_20261201_104351_initial.down,
    name: '20261201_104351_initial',
  },
  {
    up: migration_20261202_054911_api_keys.up,
    down: migration_20261202_054911_api_keys.down,
    name: '20261202_054911_api_keys',
  },
  {
    up: migration_20261202_131046_image_sizes_webp.up,
    down: migration_20261202_131046_image_sizes_webp.down,
    name: '20261202_131046_image_sizes_webp',
  },
  {
    up: migration_20261208_061024_temples.up,
    down: migration_20261208_061024_temples.down,
    name: '20261208_061024_temples',
  },
  {
    up: migration_20261208_063759_notices.up,
    down: migration_20261208_063759_notices.down,
    name: '20261208_063759_notices',
  },
  {
    up: migration_20261208_124050_i18n.up,
    down: migration_20261208_124050_i18n.down,
    name: '20261208_124050_i18n',
  },
  {
    up: migration_20261209_030222_events_dates_confirmed.up,
    down: migration_20261209_030222_events_dates_confirmed.down,
    name: '20261209_030222_events_dates_confirmed',
  },
  {
    up: migration_20261211_014148_locales_more.up,
    down: migration_20261211_014148_locales_more.down,
    name: '20261211_014148_locales_more',
  },
  {
    up: migration_20261211_053352_pages_guides.up,
    down: migration_20261211_053352_pages_guides.down,
    name: '20261211_053352_pages_guides',
  },
  {
    up: migration_20261214_142056_places.up,
    down: migration_20261214_142056_places.down,
    name: '20261214_142056_places',
  },
  {
    up: migration_20261218_012519_news.up,
    down: migration_20261218_012519_news.down,
    name: '20261218_012519_news'
  },
];
