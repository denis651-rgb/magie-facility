export const defaultHomeBannerVideo = '/videos/MAGIE_FACILITY_VIDEO_PUBLICITARIO.mp4'
export const defaultAboutBannerImage = '/images/magie-team.webp'
export const defaultContactBannerImage = '/images/contact-phone-v1.webp'
export const defaultProjectsBannerImage = '/images/magie-interior.webp'

export function homeVideoFileUrl(filename: unknown) {
  if (typeof filename === 'string' && filename) {
    return `/api/home-videos/file/${encodeURIComponent(filename)}`
  }
}
