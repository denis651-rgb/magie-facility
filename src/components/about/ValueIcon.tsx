import SiteIcon, { type SiteIconName } from "@/components/ui/SiteIcon";

const drawings: Record<string, SiteIconName> = {
  mission: "target",
  vision: "eye",
  responsibility: "clipboard-check",
  punctuality: "clock",
  commitment: "heart",
  quality: "award",
  safety: "shield-check",
  environment: "leaf",
};

const names: Record<string, string> = {
  mission: "mission",
  vision: "vision",
  responsabilite: "responsibility",
  responsabilita: "responsibility",
  ponctualite: "punctuality",
  puntualita: "punctuality",
  impegno: "commitment",
  qualite: "quality",
  qualita: "quality",
  securite: "safety",
  sicurezza: "safety",
  "respect de l’environnement": "environment",
  "respect de l'environnement": "environment",
  "rispetto dell’ambiente": "environment",
  "rispetto dell'ambiente": "environment",
  responsabilidad: "responsibility",
  verantwortung: "responsibility",
  puntualidad: "punctuality",
  punktlichkeit: "punctuality",
  compromiso: "commitment",
  engagement: "commitment",
  calidad: "quality",
  qualitat: "quality",
  seguridad: "safety",
  sicherheit: "safety",
  "respeto al medio ambiente": "environment",
  umweltbewusstsein: "environment",
  "compromiso con el cliente": "commitment",
  "excelencia en el servicio": "quality",
  "seguridad laboral": "safety",
  "responsabilidad ambiental": "environment",
  "engagement fur unsere kunden": "commitment",
  "exzellenter service": "quality",
  "arbeitssicherheit": "safety",
  "umweltverantwortung": "environment",
  "engagement envers nos clients": "commitment",
  "excellence du service": "quality",
  "securite au travail": "safety",
  "responsabilite environnementale": "environment",
  "impegno verso il cliente": "commitment",
  "eccellenza nel servizio": "quality",
  "sicurezza sul lavoro": "safety",
  "responsabilita ambientale": "environment",
};

export default function ValueIcon({ label }: { label: string }) {
  const normalized = label
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim()
    .toLowerCase();
  return <SiteIcon name={drawings[names[normalized]] ?? "star"} />;
}
