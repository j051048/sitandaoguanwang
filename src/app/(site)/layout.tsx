import { SiteLayout, siteMetadata } from '@/components/site-layout'
export const metadata = siteMetadata
export default function Layout({ children }: { children: React.ReactNode }) { return <SiteLayout locale="zh">{children}</SiteLayout> }
