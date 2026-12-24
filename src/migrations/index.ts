import * as migration_20261116_013605_initial_users from './20261116_013605_initial_users';
import * as migration_20261116_013801_initial_content from './20261116_013801_initial_content';
import * as migration_20261116_020147_company_social_links from './20261116_020147_company_social_links';
import * as migration_20261117_141151_external_media from './20261117_141151_external_media';
import * as migration_20261117_193737_editable_pages_menu from './20261117_193737_editable_pages_menu';
import * as migration_20261117_195248_homepage from './20261117_195248_homepage';
import * as migration_20261117_200927_page_service_catalog from './20261117_200927_page_service_catalog';
import * as migration_20261118_011121_about_page_design from './20261118_011121_about_page_design';
import * as migration_20261118_020558_whatsapp_widget_text from './20261118_020558_whatsapp_widget_text';
import * as migration_20261118_034714_french_italian_locales from './20261118_034714_french_italian_locales';
import * as migration_20261118_051525_services_page_fields from './20261118_051525_services_page_fields';
import * as migration_20261118_053612_services_hero from './20261118_053612_services_hero';
import * as migration_20261118_063129_why_choose_us from './20261118_063129_why_choose_us';
import * as migration_20261118_065136_public_navigation_why from './20261118_065136_public_navigation_why';
import * as migration_20261126_000000_services_page_template from './20261126_000000_services_page_template';
import * as migration_20261126_010000_sync_category_slugs from './20261126_010000_sync_category_slugs';
import * as migration_20261130_193230_contact_page from './20261130_193230_contact_page';
import * as migration_20261130_211952_contact_in_pages from './20261130_211952_contact_in_pages';
import * as migration_20261130_212100_copy_contact_to_pages from './20261130_212100_copy_contact_to_pages';
import * as migration_20261201_191623_projects_page_design from './20261201_191623_projects_page_design';
import * as migration_20261201_195732_merged_schema_snapshot from './20261201_195732_merged_schema_snapshot';
import * as migration_20261201_214140_home_page_design from './20261201_214140_home_page_design';
import * as migration_20261204_172620_home_visual_content from './20261204_172620_home_visual_content';
import * as migration_20261204_172621_classify_home_page from './20261204_172621_classify_home_page';
import * as migration_20261205_171341_merged_home_visual_schema from './20261205_171341_merged_home_visual_schema';
import * as migration_20261208_200000_about_company_stats from './20261208_200000_about_company_stats';
import * as migration_20261208_204140_company_google_maps from './20261208_204140_company_google_maps';
import * as migration_20261208_211001_google_maps_address_options from './20261208_211001_google_maps_address_options';
import * as migration_20261208_232008_about_banner_video from './20261208_232008_about_banner_video';
import * as migration_20261208_233252_about_banner_media from './20261208_233252_about_banner_media';
import * as migration_20261208_234125_contact_faq from './20261208_234125_contact_faq';
import * as migration_20261209_010000_home_background_upload from './20261209_010000_home_background_upload';
import * as migration_20261209_020000_home_video_locked_relation from './20261209_020000_home_video_locked_relation';
import * as migration_20261209_023022_merged_maps_faq_about_schema from './20261209_023022_merged_maps_faq_about_schema';
import * as migration_20261209_023042_services_presentation_image from './20261209_023042_services_presentation_image';
import * as migration_20261209_030000_fix_home_video_version_column from './20261209_030000_fix_home_video_version_column';
import * as migration_20261209_144446_merged_home_video_schema from './20261209_144446_merged_home_video_schema';
import * as migration_20261209_210000_site_typography from './20261209_210000_site_typography';
import * as migration_20261215_170527_contact_visit_and_map from './20261215_170527_contact_visit_and_map';
import * as migration_20261216_015707_about_commitment from './20261216_015707_about_commitment';
import * as migration_20261216_021725_about_editorial_copy from './20261216_021725_about_editorial_copy';
import * as migration_20261216_023245_services_editorial_copy from './20261216_023245_services_editorial_copy';
import * as migration_20261217_042731_editorial_history_and_media_cleanup from './20261217_042731_editorial_history_and_media_cleanup';
import * as migration_20261218_024924_desktop_hero_framing from './20261218_024924_desktop_hero_framing';
import * as migration_20261218_140732_independent_media_framing from './20261218_140732_independent_media_framing';
import * as migration_20261218_141651_login_logo_framing from './20261218_141651_login_logo_framing';
import * as migration_20261218_150252_about_intro_media from './20261218_150252_about_intro_media';
import * as migration_20261222_131821_page_typography from './20261222_131821_page_typography';
import * as migration_20261223_023000_limit_editorial_versions from './20261223_023000_limit_editorial_versions';

export const migrations = [
  {
    up: migration_20261116_013605_initial_users.up,
    down: migration_20261116_013605_initial_users.down,
    name: '20261116_013605_initial_users',
  },
  {
    up: migration_20261116_013801_initial_content.up,
    down: migration_20261116_013801_initial_content.down,
    name: '20261116_013801_initial_content',
  },
  {
    up: migration_20261116_020147_company_social_links.up,
    down: migration_20261116_020147_company_social_links.down,
    name: '20261116_020147_company_social_links',
  },
  {
    up: migration_20261117_141151_external_media.up,
    down: migration_20261117_141151_external_media.down,
    name: '20261117_141151_external_media',
  },
  {
    up: migration_20261117_193737_editable_pages_menu.up,
    down: migration_20261117_193737_editable_pages_menu.down,
    name: '20261117_193737_editable_pages_menu',
  },
  {
    up: migration_20261117_195248_homepage.up,
    down: migration_20261117_195248_homepage.down,
    name: '20261117_195248_homepage',
  },
  {
    up: migration_20261117_200927_page_service_catalog.up,
    down: migration_20261117_200927_page_service_catalog.down,
    name: '20261117_200927_page_service_catalog',
  },
  {
    up: migration_20261118_011121_about_page_design.up,
    down: migration_20261118_011121_about_page_design.down,
    name: '20261118_011121_about_page_design',
  },
  {
    up: migration_20261118_020558_whatsapp_widget_text.up,
    down: migration_20261118_020558_whatsapp_widget_text.down,
    name: '20261118_020558_whatsapp_widget_text',
  },
  {
    up: migration_20261118_034714_french_italian_locales.up,
    down: migration_20261118_034714_french_italian_locales.down,
    name: '20261118_034714_french_italian_locales',
  },
  {
    up: migration_20261118_051525_services_page_fields.up,
    down: migration_20261118_051525_services_page_fields.down,
    name: '20261118_051525_services_page_fields',
  },
  {
    up: migration_20261118_053612_services_hero.up,
    down: migration_20261118_053612_services_hero.down,
    name: '20261118_053612_services_hero',
  },
  {
    up: migration_20261118_063129_why_choose_us.up,
    down: migration_20261118_063129_why_choose_us.down,
    name: '20261118_063129_why_choose_us',
  },
  {
    up: migration_20261118_065136_public_navigation_why.up,
    down: migration_20261118_065136_public_navigation_why.down,
    name: '20261118_065136_public_navigation_why',
  },
  {
    up: migration_20261126_000000_services_page_template.up,
    down: migration_20261126_000000_services_page_template.down,
    name: '20261126_000000_services_page_template',
  },
  {
    up: migration_20261126_010000_sync_category_slugs.up,
    down: migration_20261126_010000_sync_category_slugs.down,
    name: '20261126_010000_sync_category_slugs',
  },
  {
    up: migration_20261130_193230_contact_page.up,
    down: migration_20261130_193230_contact_page.down,
    name: '20261130_193230_contact_page',
  },
  {
    up: migration_20261130_211952_contact_in_pages.up,
    down: migration_20261130_211952_contact_in_pages.down,
    name: '20261130_211952_contact_in_pages',
  },
  {
    up: migration_20261130_212100_copy_contact_to_pages.up,
    down: migration_20261130_212100_copy_contact_to_pages.down,
    name: '20261130_212100_copy_contact_to_pages',
  },
  {
    up: migration_20261201_191623_projects_page_design.up,
    down: migration_20261201_191623_projects_page_design.down,
    name: '20261201_191623_projects_page_design',
  },
  {
    up: migration_20261201_195732_merged_schema_snapshot.up,
    down: migration_20261201_195732_merged_schema_snapshot.down,
    name: '20261201_195732_merged_schema_snapshot',
  },
  {
    up: migration_20261201_214140_home_page_design.up,
    down: migration_20261201_214140_home_page_design.down,
    name: '20261201_214140_home_page_design',
  },
  {
    up: migration_20261204_172620_home_visual_content.up,
    down: migration_20261204_172620_home_visual_content.down,
    name: '20261204_172620_home_visual_content',
  },
  {
    up: migration_20261204_172621_classify_home_page.up,
    down: migration_20261204_172621_classify_home_page.down,
    name: '20261204_172621_classify_home_page',
  },
  {
    up: migration_20261205_171341_merged_home_visual_schema.up,
    down: migration_20261205_171341_merged_home_visual_schema.down,
    name: '20261205_171341_merged_home_visual_schema',
  },
  {
    up: migration_20261208_200000_about_company_stats.up,
    down: migration_20261208_200000_about_company_stats.down,
    name: '20261208_200000_about_company_stats',
  },
  {
    up: migration_20261208_204140_company_google_maps.up,
    down: migration_20261208_204140_company_google_maps.down,
    name: '20261208_204140_company_google_maps',
  },
  {
    up: migration_20261208_211001_google_maps_address_options.up,
    down: migration_20261208_211001_google_maps_address_options.down,
    name: '20261208_211001_google_maps_address_options',
  },
  {
    up: migration_20261208_232008_about_banner_video.up,
    down: migration_20261208_232008_about_banner_video.down,
    name: '20261208_232008_about_banner_video',
  },
  {
    up: migration_20261208_233252_about_banner_media.up,
    down: migration_20261208_233252_about_banner_media.down,
    name: '20261208_233252_about_banner_media',
  },
  {
    up: migration_20261208_234125_contact_faq.up,
    down: migration_20261208_234125_contact_faq.down,
    name: '20261208_234125_contact_faq',
  },
  {
    up: migration_20261209_010000_home_background_upload.up,
    down: migration_20261209_010000_home_background_upload.down,
    name: '20261209_010000_home_background_upload',
  },
  {
    up: migration_20261209_020000_home_video_locked_relation.up,
    down: migration_20261209_020000_home_video_locked_relation.down,
    name: '20261209_020000_home_video_locked_relation',
  },
  {
    up: migration_20261209_023022_merged_maps_faq_about_schema.up,
    down: migration_20261209_023022_merged_maps_faq_about_schema.down,
    name: '20261209_023022_merged_maps_faq_about_schema',
  },
  {
    up: migration_20261209_023042_services_presentation_image.up,
    down: migration_20261209_023042_services_presentation_image.down,
    name: '20261209_023042_services_presentation_image',
  },
  {
    up: migration_20261209_030000_fix_home_video_version_column.up,
    down: migration_20261209_030000_fix_home_video_version_column.down,
    name: '20261209_030000_fix_home_video_version_column',
  },
  {
    up: migration_20261209_144446_merged_home_video_schema.up,
    down: migration_20261209_144446_merged_home_video_schema.down,
    name: '20261209_144446_merged_home_video_schema',
  },
  {
    up: migration_20261209_210000_site_typography.up,
    down: migration_20261209_210000_site_typography.down,
    name: '20261209_210000_site_typography',
  },
  {
    up: migration_20261215_170527_contact_visit_and_map.up,
    down: migration_20261215_170527_contact_visit_and_map.down,
    name: '20261215_170527_contact_visit_and_map',
  },
  {
    up: migration_20261216_015707_about_commitment.up,
    down: migration_20261216_015707_about_commitment.down,
    name: '20261216_015707_about_commitment',
  },
  {
    up: migration_20261216_021725_about_editorial_copy.up,
    down: migration_20261216_021725_about_editorial_copy.down,
    name: '20261216_021725_about_editorial_copy',
  },
  {
    up: migration_20261216_023245_services_editorial_copy.up,
    down: migration_20261216_023245_services_editorial_copy.down,
    name: '20261216_023245_services_editorial_copy',
  },
  {
    up: migration_20261217_042731_editorial_history_and_media_cleanup.up,
    down: migration_20261217_042731_editorial_history_and_media_cleanup.down,
    name: '20261217_042731_editorial_history_and_media_cleanup',
  },
  {
    up: migration_20261218_024924_desktop_hero_framing.up,
    down: migration_20261218_024924_desktop_hero_framing.down,
    name: '20261218_024924_desktop_hero_framing',
  },
  {
    up: migration_20261218_140732_independent_media_framing.up,
    down: migration_20261218_140732_independent_media_framing.down,
    name: '20261218_140732_independent_media_framing',
  },
  {
    up: migration_20261218_141651_login_logo_framing.up,
    down: migration_20261218_141651_login_logo_framing.down,
    name: '20261218_141651_login_logo_framing',
  },
  {
    up: migration_20261218_150252_about_intro_media.up,
    down: migration_20261218_150252_about_intro_media.down,
    name: '20261218_150252_about_intro_media',
  },
  {
    up: migration_20261222_131821_page_typography.up,
    down: migration_20261222_131821_page_typography.down,
    name: '20261222_131821_page_typography'
  },
  {
    up: migration_20261223_023000_limit_editorial_versions.up,
    down: migration_20261223_023000_limit_editorial_versions.down,
    name: '20261223_023000_limit_editorial_versions'
  },
];
