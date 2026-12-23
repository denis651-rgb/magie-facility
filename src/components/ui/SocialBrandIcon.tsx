import SiteIcon from "./SiteIcon";
import {
  faBluesky, faDiscord, faLinkedin, faPinterestP, faRedditAlien, faSnapchat,
  faTelegram, faThreads, faTiktok, faTwitch, faXTwitter, faYoutube,
} from "@fortawesome/free-brands-svg-icons";

const socialBrands = [
  { src: "/icons/facebook.png", domains: ["facebook.com", "fb.com", "fb.me"], names: ["facebook", "fb"] },
  { src: "/icons/instagram.png", domains: ["instagram.com"], names: ["instagram", "ig"] },
  { src: "/icons/whatsapp.svg", domains: ["whatsapp.com", "wa.me"], names: ["whatsapp"] },
  { icon: faLinkedin, color: "#0a66c2", domains: ["linkedin.com", "lnkd.in"], names: ["linkedin"] },
  { icon: faPinterestP, color: "#e60023", domains: ["pinterest.com", "pin.it"], names: ["pinterest"] },
  { icon: faSnapchat, color: "#000", domains: ["snapchat.com"], names: ["snapchat"] },
  { icon: faTelegram, color: "#229ed9", domains: ["telegram.org", "t.me"], names: ["telegram"] },
  { icon: faThreads, color: "#000", domains: ["threads.net", "threads.com"], names: ["threads"] },
  { icon: faTiktok, color: "#000", domains: ["tiktok.com"], names: ["tiktok"] },
  { icon: faXTwitter, color: "#000", domains: ["x.com", "twitter.com", "t.co"], names: ["x", "twitter", "xtwitter", "twitterx"] },
  { icon: faYoutube, color: "#ff0033", domains: ["youtube.com", "youtu.be"], names: ["youtube"] },
  { icon: faBluesky, color: "#0085ff", domains: ["bsky.app", "bsky.social"], names: ["bluesky", "bsky"] },
  { icon: faDiscord, color: "#5865f2", domains: ["discord.com", "discord.gg"], names: ["discord"] },
  { icon: faRedditAlien, color: "#ff4500", domains: ["reddit.com", "redd.it"], names: ["reddit"] },
  { icon: faTwitch, color: "#9146ff", domains: ["twitch.tv"], names: ["twitch"] },
];

export function socialBrand(platform: string, hostname: string) {
  const name = platform.toLowerCase().replace(/[^a-z]/g, "");
  return (
    socialBrands.find(({ domains }) =>
      domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`)),
    ) ?? socialBrands.find(({ names }) => names.includes(name))
  );
}

export default function SocialBrandIcon({ brand }: { brand: ReturnType<typeof socialBrand> }) {
  if (brand?.src) return <img src={brand.src} alt="" width={26} height={26} aria-hidden="true" />;
  if (brand?.icon) return (
    <svg width="24" height="24" viewBox={`0 0 ${brand.icon.icon[0]} ${brand.icon.icon[1]}`} fill={brand.color} aria-hidden="true" focusable="false">
      {[brand.icon.icon[4]].flat().map((path, index) => <path key={index} d={path} />)}
    </svg>
  );
  return <SiteIcon name="link" />;
}
