import SiteIcon, { type SiteIconName } from "@/components/ui/SiteIcon";

const icons: Partial<Record<string, SiteIconName>> = {
  facebook: "users",
  instagram: "camera",
  tiktok: "music",
  linkedin: "briefcase",
  youtube: "video",
  whatsapp: "message",
  phone: "phone",
  email: "mail",
};

export default function ContactIcon({ name }: { name: string }) {
  const key = name.toLowerCase().replace(/[^a-z]/g, "");
  return <SiteIcon name={icons[key] ?? "link"} />;
}
