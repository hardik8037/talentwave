import * as migration_20261129_214007_phase2_core_cms from './20261129_214007_phase2_core_cms';
import * as migration_20261130_065510_phase3_schema_preparation from './20261130_065510_phase3_schema_preparation';
import * as migration_20261130_212010_phase4c_blog_author_faq_media_alt from './20261130_212010_phase4c_blog_author_faq_media_alt';
import * as migration_20261130_213747_phase4d_inquiries_service_budget_optional_email from './20261130_213747_phase4d_inquiries_service_budget_optional_email';
import * as migration_20261202_090242_phase5_website_pages_expansion from './20261202_090242_phase5_website_pages_expansion';
import * as migration_20261204_211434 from './20261204_211434';
import * as migration_20261205_103623_phase6_page_builder_aeo_navigation from './20261205_103623_phase6_page_builder_aeo_navigation';
import * as migration_20261210_132950_phase5_webhook_audit_logs from './20261210_132950_phase5_webhook_audit_logs';
import * as migration_20261210_150119_portfolio_additional_services from './20261210_150119_portfolio_additional_services';
import * as migration_20261219_163553_add_pre_post_production_services from './20261219_163553_add_pre_post_production_services';

export const migrations = [
  {
    up: migration_20261129_214007_phase2_core_cms.up,
    down: migration_20261129_214007_phase2_core_cms.down,
    name: '20261129_214007_phase2_core_cms',
  },
  {
    up: migration_20261130_065510_phase3_schema_preparation.up,
    down: migration_20261130_065510_phase3_schema_preparation.down,
    name: '20261130_065510_phase3_schema_preparation',
  },
  {
    up: migration_20261130_212010_phase4c_blog_author_faq_media_alt.up,
    down: migration_20261130_212010_phase4c_blog_author_faq_media_alt.down,
    name: '20261130_212010_phase4c_blog_author_faq_media_alt',
  },
  {
    up: migration_20261130_213747_phase4d_inquiries_service_budget_optional_email.up,
    down: migration_20261130_213747_phase4d_inquiries_service_budget_optional_email.down,
    name: '20261130_213747_phase4d_inquiries_service_budget_optional_email',
  },
  {
    up: migration_20261202_090242_phase5_website_pages_expansion.up,
    down: migration_20261202_090242_phase5_website_pages_expansion.down,
    name: '20261202_090242_phase5_website_pages_expansion',
  },
  {
    up: migration_20261204_211434.up,
    down: migration_20261204_211434.down,
    name: '20261204_211434',
  },
  {
    up: migration_20261205_103623_phase6_page_builder_aeo_navigation.up,
    down: migration_20261205_103623_phase6_page_builder_aeo_navigation.down,
    name: '20261205_103623_phase6_page_builder_aeo_navigation',
  },
  {
    up: migration_20261210_132950_phase5_webhook_audit_logs.up,
    down: migration_20261210_132950_phase5_webhook_audit_logs.down,
    name: '20261210_132950_phase5_webhook_audit_logs',
  },
  {
    up: migration_20261210_150119_portfolio_additional_services.up,
    down: migration_20261210_150119_portfolio_additional_services.down,
    name: '20261210_150119_portfolio_additional_services',
  },
  {
    up: migration_20261219_163553_add_pre_post_production_services.up,
    down: migration_20261219_163553_add_pre_post_production_services.down,
    name: '20261219_163553_add_pre_post_production_services'
  },
];
