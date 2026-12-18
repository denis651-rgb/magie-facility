import { youtubeVideoId } from "./youtube-video";

export type VideoProvider =
  | "youtube"
  | "vimeo"
  | "facebook"
  | "instagram"
  | "tiktok"
  | "link";

export type VideoEmbed = {
  provider: VideoProvider;
  label: string;
  url: string;
  embeddable: boolean;
  embedUrl?: string;
  previewEmbedUrl?: string;
  thumbnail?: string;
  vertical?: boolean;
};

const labels: Record<VideoProvider, string> = {
  youtube: "YouTube",
  vimeo: "Vimeo",
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  link: "Enlace",
};

function vimeoId(url: URL) {
  const match = /^\/(?:video\/)?(\d+)(?:\/|$)/.exec(url.pathname);
  return match?.[1];
}

function hostMatches(host: string, domains: string[]) {
  return domains.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

export function videoEmbed(value: string): VideoEmbed | undefined {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return;
  }
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port
  )
    return;

  const host = url.hostname.toLowerCase();
  const youtubeId = youtubeVideoId(value);
  if (youtubeId) {
    return {
      provider: "youtube",
      label: labels.youtube,
      url: url.href,
      embeddable: true,
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&enablejsapi=1&rel=0&playsinline=1`,
      previewEmbedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&mute=1&enablejsapi=1&controls=0&loop=1&playlist=${youtubeId}&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0`,
      thumbnail: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    };
  }

  if (hostMatches(host, ["vimeo.com", "player.vimeo.com"])) {
    const id = vimeoId(url);
    if (id) {
      return {
        provider: "vimeo",
        label: labels.vimeo,
        url: url.href,
        embeddable: true,
        embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0`,
      };
    }
  }

  if (hostMatches(host, ["facebook.com", "fb.watch"])) {
    return {
      provider: "facebook",
      label: labels.facebook,
      url: url.href,
      embeddable: false,
    };
  }

  if (hostMatches(host, ["instagram.com"])) {
    return {
      provider: "instagram",
      label: labels.instagram,
      url: url.href,
      embeddable: false,
      vertical: true,
    };
  }

  if (hostMatches(host, ["tiktok.com"])) {
    return {
      provider: "tiktok",
      label: labels.tiktok,
      url: url.href,
      embeddable: false,
      vertical: true,
    };
  }

  return {
    provider: "link",
    label: labels.link,
    url: url.href,
    embeddable: false,
  };
}
