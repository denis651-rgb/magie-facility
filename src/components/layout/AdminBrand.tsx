import { adminBrandLogoUrl as logo } from '@/lib/brand-media'

export const adminLogo = logo

export function AdminIcon() {
  return <img className="magie-mark" src={adminLogo} alt="" width={24} height={24} />
}

export function AdminLogo() {
  return (
    <img
      className="magie-brand"
      src={adminLogo}
      alt="MAGIE Facility Service C&D"
      width={176}
      height={176}
    />
  )
}
