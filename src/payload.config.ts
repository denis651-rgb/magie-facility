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

const srcDir = path.dirname(fileURLToPath(import.meta.url));
const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || process.env.AMPLIFY_APP_URL;
const amplifyDatabase = Boolean(process.env.AMPLIFY_BACKEND_BRANCH_ARN);
const pool = amplifyDatabase
  ? await createDatabaseConnector().pgConfig()
  : { connectionString: process.env.DATABASE_URL };
const localOrigin = process.env.NODE_ENV === "development"
  ? serverURL?.match(/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/)
  : undefined;

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: "light",
    meta: {
      icons: { icon: { url: brandFaviconUrl, type: "image/png", sizes: "64x64" } },
    },
    components: {
      beforeLogin: ["@/components/admin/AdminLoginHeading"],
      providers: ["@/components/admin/AdminLoginBubbles"],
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
    Media,
    ExternalMedia,
    HomeVideos,
    ServiceCategories,
    Services,
    Projects,
    Pages,
  ],
  globals: [CompanySettings, Navigation, SiteSettings, ContactPage],
  editor: lexicalEditor(),
  i18n: { fallbackLanguage: "es", supportedLanguages: { es } },
  localization: {
    locales: locales.map((code) => ({ code, label: localeLabels[code] })),
    defaultLocale,
    fallback: false,
  },
  serverURL,
  // Allow the alternate loopback hostname when using the local dev server.
  csrf: localOrigin
    ? [`http://${localOrigin[1] === "localhost" ? "127.0.0.1" : "localhost"}${localOrigin[2] ?? ""}`]
    : [],
  secret: process.env.PAYLOAD_SECRET ?? "",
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
