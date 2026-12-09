import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Briefcase,
  Camera,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronsLeftRight,
  ClipboardCheck,
  Clock,
  Eye,
  Globe,
  Heart,
  HouseCog,
  Image,
  Leaf,
  Lightbulb,
  Link,
  Mail,
  Menu,
  MessageCircle,
  MessagesSquare,
  Music,
  Phone,
  Play,
  Rocket,
  SearchSparkles,
  ShieldCheck,
  Sparkles,
  SprayCan,
  Star,
  Target,
  Users,
  Video,
  X,
} from "lucide-react";
import "./site-icon.css";

const icons = {
  "arrow-down": ArrowDown,
  "arrow-left": ArrowLeft,
  "arrow-right": ArrowRight,
  "arrow-up": ArrowUp,
  "arrow-up-right": ArrowUpRight,
  award: Award,
  "badge-check": BadgeCheck,
  "calendar-clock": CalendarClock,
  "house-cog": HouseCog,
  "messages-square": MessagesSquare,
  "search-sparkles": SearchSparkles,
  briefcase: Briefcase,
  camera: Camera,
  check: Check,
  "chevron-down": ChevronDown,
  "clipboard-check": ClipboardCheck,
  clock: Clock,
  close: X,
  compare: ChevronsLeftRight,
  eye: Eye,
  globe: Globe,
  heart: Heart,
  image: Image,
  leaf: Leaf,
  lightbulb: Lightbulb,
  link: Link,
  mail: Mail,
  menu: Menu,
  message: MessageCircle,
  music: Music,
  phone: Phone,
  play: Play,
  rocket: Rocket,
  service: SprayCan,
  "shield-check": ShieldCheck,
  sparkles: Sparkles,
  star: Star,
  target: Target,
  users: Users,
  video: Video,
};

export type SiteIconName = keyof typeof icons;

export default function SiteIcon({ name }: { name: SiteIconName }) {
  const Icon = icons[name];
  return (
    <Icon
      className="site-icon"
      size={24}
      strokeWidth={1.5}
      aria-hidden="true"
      focusable="false"
    />
  );
}
