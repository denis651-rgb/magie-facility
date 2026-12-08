import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  Briefcase,
  Camera,
  Check,
  ChevronDown,
  ChevronsLeftRight,
  ClipboardCheck,
  Clock,
  Eye,
  Globe,
  Heart,
  Image,
  Leaf,
  Link,
  Mail,
  Menu,
  MessageCircle,
  Music,
  Phone,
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
  link: Link,
  mail: Mail,
  menu: Menu,
  message: MessageCircle,
  music: Music,
  phone: Phone,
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
