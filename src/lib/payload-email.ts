import { nodemailerAdapter } from "@payloadcms/email-nodemailer";

export function configurePayloadEmail(env: NodeJS.ProcessEnv = process.env) {
  const host = env.SMTP_HOST?.trim();
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_PASSWORD;
  const from = env.SMTP_FROM_ADDRESS?.trim();
  const port = Number(env.SMTP_PORT?.trim() || "587");
  if (!host || !user || !pass || !from || (port !== 465 && port !== 587)) return;

  return nodemailerAdapter({
    defaultFromAddress: from,
    defaultFromName: "MAGIE Facility Service C&D",
    skipVerify: true,
    transportOptions: {
      host,
      port,
      secure: port === 465,
      requireTLS: true,
      auth: { user, pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    },
  });
}
