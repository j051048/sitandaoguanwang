import { SiteLayout, siteMetadata } from '@/components/site-layout'
export const metadata = {
  ...siteMetadata,
  title: {
    default: 'Standards | Marine Monitoring & Food-Safety Testing',
    template: '%s | Standards',
  },
}
export default function Layout({ children }: { children: React.ReactNode }) { return <SiteLayout locale="en">{children}</SiteLayout> }
