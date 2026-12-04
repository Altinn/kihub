import * as migration_20260804_085101_baseline from './20260804_085101_baseline';
import * as migration_20260805_072326_events_type_format_capacity from './20260805_072326_events_type_format_capacity';
import * as migration_20260810_090312_learning_pages from './20260810_090312_learning_pages';
import * as migration_20260810_093128_media_uploads from './20260810_093128_media_uploads';
import * as migration_20260812_131624_agents_multisource from './20260812_131624_agents_multisource';
import * as migration_20260911_101007_projects from './20260911_101007_projects';
import * as migration_20260915_101941_subscriptions_request_access from './20260915_101941_subscriptions_request_access';
import * as migration_20260923_072922_subscriptions_richtext from './20260923_072922_subscriptions_richtext';
import * as migration_20260923_081558_footer_contacts from './20260923_081558_footer_contacts';
import * as migration_20260924_080748_news_hero_media from './20260924_080748_news_hero_media';
import * as migration_20261022_072807_frontpage_digdir_defaults from './20261022_072807_frontpage_digdir_defaults';
import * as migration_20261102_121653 from './20261102_121653';
import * as migration_20261105_122923_drafts from './20261105_122923_drafts';
import * as migration_20261106_090856_pages from './20261106_090856_pages';
import * as migration_20261110_081248_pages_hierarchy from './20261110_081248_pages_hierarchy';
import * as migration_20261117_154755_artifact_revision_governance from './20261117_154755_artifact_revision_governance';
import * as migration_20261117_155625_discovery_run_artifact_dirs from './20261117_155625_discovery_run_artifact_dirs';
import * as migration_20261204_110037_artifact_install_claude from './20261204_110037_artifact_install_claude';

export const migrations = [
  {
    up: migration_20260804_085101_baseline.up,
    down: migration_20260804_085101_baseline.down,
    name: '20260804_085101_baseline',
  },
  {
    up: migration_20260805_072326_events_type_format_capacity.up,
    down: migration_20260805_072326_events_type_format_capacity.down,
    name: '20260805_072326_events_type_format_capacity',
  },
  {
    up: migration_20260810_090312_learning_pages.up,
    down: migration_20260810_090312_learning_pages.down,
    name: '20260810_090312_learning_pages',
  },
  {
    up: migration_20260810_093128_media_uploads.up,
    down: migration_20260810_093128_media_uploads.down,
    name: '20260810_093128_media_uploads',
  },
  {
    up: migration_20260812_131624_agents_multisource.up,
    down: migration_20260812_131624_agents_multisource.down,
    name: '20260812_131624_agents_multisource',
  },
  {
    up: migration_20260911_101007_projects.up,
    down: migration_20260911_101007_projects.down,
    name: '20260911_101007_projects',
  },
  {
    up: migration_20260915_101941_subscriptions_request_access.up,
    down: migration_20260915_101941_subscriptions_request_access.down,
    name: '20260915_101941_subscriptions_request_access',
  },
  {
    up: migration_20260923_072922_subscriptions_richtext.up,
    down: migration_20260923_072922_subscriptions_richtext.down,
    name: '20260923_072922_subscriptions_richtext',
  },
  {
    up: migration_20260923_081558_footer_contacts.up,
    down: migration_20260923_081558_footer_contacts.down,
    name: '20260923_081558_footer_contacts',
  },
  {
    up: migration_20260924_080748_news_hero_media.up,
    down: migration_20260924_080748_news_hero_media.down,
    name: '20260924_080748_news_hero_media',
  },
  {
    up: migration_20261022_072807_frontpage_digdir_defaults.up,
    down: migration_20261022_072807_frontpage_digdir_defaults.down,
    name: '20261022_072807_frontpage_digdir_defaults',
  },
  {
    up: migration_20261102_121653.up,
    down: migration_20261102_121653.down,
    name: '20261102_121653',
  },
  {
    up: migration_20261105_122923_drafts.up,
    down: migration_20261105_122923_drafts.down,
    name: '20261105_122923_drafts',
  },
  {
    up: migration_20261106_090856_pages.up,
    down: migration_20261106_090856_pages.down,
    name: '20261106_090856_pages',
  },
  {
    up: migration_20261110_081248_pages_hierarchy.up,
    down: migration_20261110_081248_pages_hierarchy.down,
    name: '20261110_081248_pages_hierarchy',
  },
  {
    up: migration_20261117_154755_artifact_revision_governance.up,
    down: migration_20261117_154755_artifact_revision_governance.down,
    name: '20261117_154755_artifact_revision_governance',
  },
  {
    up: migration_20261117_155625_discovery_run_artifact_dirs.up,
    down: migration_20261117_155625_discovery_run_artifact_dirs.down,
    name: '20261117_155625_discovery_run_artifact_dirs',
  },
  {
    up: migration_20261204_110037_artifact_install_claude.up,
    down: migration_20261204_110037_artifact_install_claude.down,
    name: '20261204_110037_artifact_install_claude'
  },
];
