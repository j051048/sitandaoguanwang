/**
 * 定时发布是显式开启的运维能力：默认关闭，避免任务凭证被误用。
 */
export function scheduledPublishingEnabled(env: Record<string, string | undefined> = process.env) {
  return env.SCHEDULED_PUBLISH_ENABLED === 'true'
}
