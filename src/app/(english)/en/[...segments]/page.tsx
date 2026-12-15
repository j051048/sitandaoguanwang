import SharedPage, { generateMetadata as sharedMetadata, generateStaticParams as sharedParams } from '@/app/(site)/[...segments]/page'
import type { Query } from '@/components/pages/catalog-pages'

type Props = { params: Promise<{ segments: string[] }>; searchParams: Promise<Query> }
function englishProps(props: Props): Props {
  return { ...props, params: props.params.then(({ segments }) => ({ segments: ['en', ...segments] })) }
}
export async function generateStaticParams() { return (await sharedParams()).filter(({ segments }) => segments[0] !== 'en') }
export async function generateMetadata(props: Props) { return sharedMetadata(englishProps(props)) }
export default function Page(props: Props) { return <SharedPage {...englishProps(props)} /> }
