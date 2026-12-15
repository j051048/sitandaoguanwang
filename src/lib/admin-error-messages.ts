export type AdminFailureKind =
  | 'offline'
  | 'expired'
  | 'forbidden'
  | 'conflict'
  | 'too-large'
  | 'validation'
  | 'server'
  | 'unknown'

export type AdminFailureText = {
  kind: AdminFailureKind
  title: string
  detail: string
  next: string
}

/**
 * 把后台操作失败翻译成编辑能看懂的三段式提示：发生了什么、改动有没有丢、下一步做什么。
 * 不包含堆栈、密钥或数据库细节。
 */
export function describeAdminFailure(input: {
  status?: number | null
  message?: string | null
  offline?: boolean
}): AdminFailureText {
  const message = (input.message ?? '').trim()
  if (input.offline) {
    return {
      kind: 'offline',
      title: '网络中断，刚才没有提交成功',
      detail: '页面里的输入还在，但服务器还没有收到这次改动。',
      next: '恢复网络后再点一次保存；同样的内容重试不会生成重复记录。',
    }
  }
  const status = input.status ?? 0
  if (status === 401) {
    return {
      kind: 'expired',
      title: '登录已过期',
      detail: '这次操作被服务器拒绝，页面里的改动不会自动保存。',
      next: '重新登录后回到这个页面，再提交一次；长内容建议先复制到本地。',
    }
  }
  if (status === 403) {
    return {
      kind: 'forbidden',
      title: '当前账号没有这个权限',
      detail: '内容还在，只是这一步需要更高角色才能完成。',
      next: '先保存草稿，或联系管理员调整角色后再操作。',
    }
  }
  if (status === 409) {
    return {
      kind: 'conflict',
      title: '这条内容刚被别人改过',
      detail: '服务器上的版本比你打开时更新，直接保存会覆盖对方的改动。',
      next: '刷新查看最新版本，确认差异后再重新提交你的修改。',
    }
  }
  if (status === 413) {
    return {
      kind: 'too-large',
      title: '文件太大，没有上传成功',
      detail: message || '服务器拒收了这个文件，其他字段没有受影响。',
      next: '把图片压到 15 MB 以内（或另存为 WebP），再重新选择文件。',
    }
  }
  if (status === 400 || status === 422) {
    return {
      kind: 'validation',
      title: '有字段需要先补齐',
      detail: message || '服务器认为这次提交还不完整。',
      next: '按提示补全标出的字段再提交；已填的内容不会丢。',
    }
  }
  if (status >= 500) {
    return {
      kind: 'server',
      title: '服务器暂时没有处理成功',
      detail: '这次改动没有被保存，页面上填写的内容还在。',
      next: '稍后重试一次；如果连续失败，请把操作时间和这一步告诉技术同事。',
    }
  }
  return {
    kind: 'unknown',
    title: '这一步没有成功',
    detail: message || '服务器没有说明具体原因。',
    next: '再试一次；若仍然失败，请把操作步骤告诉技术同事。',
  }
}

/** 从 fetch 结果里取出服务端的中文错误，再交给 describeAdminFailure 统一措辞。 */
export async function adminFailureFromResponse(response: Response): Promise<AdminFailureText> {
  let message = ''
  try {
    const body = (await response.json()) as { error?: unknown; message?: unknown }
    const raw = body.error ?? body.message
    if (typeof raw === 'string') message = raw
    else if (Array.isArray(raw)) message = raw.map(item => String(item)).join(' ')
  } catch {
    message = ''
  }
  return describeAdminFailure({ status: response.status, message })
}
