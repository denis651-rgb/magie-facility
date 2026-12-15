export const defaultAboutBannerVideo = "/videos/video-de-entrada.mp4";

export function directAboutBannerVideo(value?: string | null): string | undefined {
  try {
    const url = new URL(value?.trim() || "");
    if (url.protocol === "https:" && !url.username && !url.password && /\.(mp4|webm)$/i.test(url.pathname)) {
      return url.href;
    }
  } catch {
    // Empty or legacy links use the bundled video.
  }
}
