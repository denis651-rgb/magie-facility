import { postgresAdapter } from "@payloadcms/db-postgres";
import { createDatabaseConnector } from "@aws-amplifygen3/db-js";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { es } from "@payloadcms/translations/languages/es";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import sharp from "sharp";

import { ExternalMedia } from "./collections/ExternalMedia";
import { HomeVideos } from "./collections/HomeVideos";
import { Media } from "./collections/Media";
import { Pages } from "./collections/Pages";
import { Projects } from "./collections/Projects";
import { ServiceCategories } from "./collections/ServiceCategories";
import { Services } from "./collections/Services";
import { Users } from "./collections/Users";
import { CompanySettings } from "./globals/CompanySettings";
import { Navigation } from "./globals/Navigation";
import { SiteSettings } from "./globals/SiteSettings";
import { ContactPage } from "./globals/ContactPage";
import { defaultLocale, locales, localeLabels } from "./i18n/config";
import { brandFaviconUrl } from "./lib/brand-media";
import { configurePayloadEmail } from "./lib/payload-email";
import { uploadCleanupTask } from "./lib/media-cleanup";
import { administratorOnly } from "./access/roles";
import { serverOrigin, trustedAdminOrigins } from "./lib/site-origin";
import { translateAdminErrors } from "./hooks/adminErrors";

const srcDir = path.dirname(fileURLToPath(import.meta.url));
const payloadSecret = process.env.PAYLOAD_SECRET ?? "";
if (process.env.NODE_ENV === "production" && payloadSecret.trim().length < 32) {
  throw new Error("Configura un PAYLOAD_SECRET aleatorio de al menos 32 caracteres para producción.");
}
const amplifyDatabase = Boolean(process.env.AMPLIFY_BACKEND_BRANCH_ARN);
const pool = amplifyDatabase
  ? await createDatabaseConnector().pgConfig()
  : { connectionString: process.env.DATABASE_URL };

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: "light",
    meta: {
      icons: { icon: { url: brandFaviconUrl, type: "image/png", sizes: "64x64" } },
    },
    components: {
      beforeLogin: ["@/components/admin/AdminLoginHeading"],
      providers: ["@/components/admin/AdminLoginBubbles", "@/components/admin/AdminErrorFeedback"],
      beforeNavLinks: ["@/components/admin/AdminNavHeader"],
      views: {
        dashboard: { Component: "@/components/layout/AdminShortcuts" },
      },
      graphics: {
        Icon: "@/components/layout/AdminBrand#AdminIcon",
        Logo: "@/components/layout/AdminBrand#AdminLogo",
      },
    },
    importMap: { baseDir: srcDir },
  },
  collections: [
    Users,
    Pages,
    Media,
    HomeVideos,
    ExternalMedia,
    ServiceCategories,
    Services,
    Projects,
  ],
  globals: [CompanySettings, Navigation, SiteSettings, ContactPage],
  editor: lexicalEditor(),
  i18n: { fallbackLanguage: "es", supportedLanguages: { es } },
  hooks: { afterError: [translateAdminErrors] },
  localization: {
    locales: locales.map((code) => ({ code, label: localeLabels[code] })),
    defaultLocale,
    fallback: false,
  },
  serverURL: serverOrigin,
  csrf: trustedAdminOrigins,
  graphQL: { disableIntrospectionInProduction: true },
  secret: payloadSecret,
  email: configurePayloadEmail(),
  jobs: {
    tasks: [uploadCleanupTask],
    autoRun: amplifyDatabase || process.env.MAGIE_MEDIA_AUTOCLEANUP === "off"
      ? [] : [{ cron: "*/15 * * * *", queue: "media-maintenance", limit: 1 }],
    deleteJobOnComplete: true,
    access: { run: administratorOnly, queue: administratorOnly, cancel: administratorOnly },
  },
  typescript: { outputFile: path.join(srcDir, "payload-types.ts") },
  db: postgresAdapter({
    pool,
    disableCreateDatabase: amplifyDatabase,
    migrationDir: path.join(srcDir, "migrations"),
    push: false,
  }),
  sharp,
});
