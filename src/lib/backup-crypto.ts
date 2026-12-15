import { createCipheriv, createDecipheriv, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

const MAGIC = 'ZHZBAK1'
const SALT = 16
const IV = 12
const TAG = 16
const HEADER = MAGIC.length + SALT + IV + TAG

export class BackupKeyError extends Error {
  constructor(message = '备份文件无法解密：密钥不对，或者文件已经损坏。') {
    super(message)
    this.name = 'BackupKeyError'
  }
}

function key(passphrase: string, salt: Buffer) {
  const trimmed = passphrase.trim()
  if (trimmed.length < 12) throw new BackupKeyError('备份口令太短：至少 12 个字符，且要与备份文件分开保存。')
  return scryptSync(trimmed, salt, 32, { N: 16384, r: 8, p: 1 })
}

/** 认证加密（AES-256-GCM + scrypt），任何篡改或错密钥都会在解密时报错。 */
export function encryptBackup(data: Buffer, passphrase: string): Buffer {
  const salt = randomBytes(SALT)
  const iv = randomBytes(IV)
  const cipher = createCipheriv('aes-256-gcm', key(passphrase, salt), iv)
  const body = Buffer.concat([cipher.update(data), cipher.final()])
  return Buffer.concat([Buffer.from(MAGIC, 'utf8'), salt, iv, cipher.getAuthTag(), body])
}

export function isEncryptedBackup(bundle: Buffer): boolean {
  return bundle.length > HEADER && bundle.subarray(0, MAGIC.length).toString('utf8') === MAGIC
}

export function decryptBackup(bundle: Buffer, passphrase: string): Buffer {
  if (!isEncryptedBackup(bundle)) throw new BackupKeyError('这不是本项目的加密备份文件。')
  if (bundle.length <= HEADER) throw new BackupKeyError('备份文件不完整：只剩文件头，没有正文。')
  const salt = bundle.subarray(MAGIC.length, MAGIC.length + SALT)
  const iv = bundle.subarray(MAGIC.length + SALT, MAGIC.length + SALT + IV)
  const tag = bundle.subarray(MAGIC.length + SALT + IV, HEADER)
  const body = bundle.subarray(HEADER)
  try {
    const decipher = createDecipheriv('aes-256-gcm', key(passphrase, salt), iv)
    decipher.setAuthTag(tag)
    return Buffer.concat([decipher.update(body), decipher.final()])
  } catch (error) {
    if (error instanceof BackupKeyError) throw error
    throw new BackupKeyError()
  }
}

/** 用于在旁路清单里比对“备份文件本身”是否完整，不参与解密。 */
export function sameDigest(a: string, b: string) {
  if (a.length !== b.length) return false
  try {
    return timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'))
  } catch {
    return false
  }
}
