import RevealHeading from "@/components/about/RevealHeading";

export default function HeroHeadline({ lead, accent }: { lead: string; accent: string }) {
  return <RevealHeading as="h1" value={lead} accent={accent} variant="site" />;
}
