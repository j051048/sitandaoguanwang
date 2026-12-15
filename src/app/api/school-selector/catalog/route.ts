import { inquiryConfigured } from '@/lib/inquiry-config'
import { currentModels } from '@/lib/school-selector/catalog'
import { selectorEnabled } from '@/lib/school-selector/input'
import { connection } from 'next/server'

export async function GET() {
  await connection()
  if (!selectorEnabled) return new Response(null, { status: 404 })
  return Response.json(
    { ...(await currentModels()), available: inquiryConfigured() },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
