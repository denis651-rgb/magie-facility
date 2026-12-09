import {
  faFacebookF,
  faInstagram,
  faTiktok,
  faVimeoV,
  faYoutube,
  type IconDefinition,
} from "@fortawesome/free-brands-svg-icons";
import SiteIcon from "@/components/ui/SiteIcon";
import type { VideoProvider } from "@/lib/video-embed";

const brands: Partial<Record<VideoProvider, IconDefinition>> = {
  youtube: faYoutube,
  vimeo: faVimeoV,
  facebook: faFacebookF,
  instagram: faInstagram,
  tiktok: faTiktok,
};

export default function VideoProviderIcon({
  provider,
  className = "brand-icon",
}: {
  provider: VideoProvider;
  className?: string;
}) {
  const icon = brands[provider];
  if (!icon) return <SiteIcon name="link" />;
  return (
    <svg
      className={className}
      width="1em"
      height="1em"
      viewBox={`0 0 ${icon.icon[0]} ${icon.icon[1]}`}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {[icon.icon[4]].flat().map((path, index) => (
        <path key={index} d={path} />
      ))}
    </svg>
  );
}
