import assert from 'node:assert/strict'
import test from 'node:test'
import { decryptBackup, encryptBackup, BackupKeyError, isEncryptedBackup } from '../src/lib/backup-crypto'

const PASS = 'correct horse battery staple'

test('加密后能原样解回，并且带固定魔数与随机盐/IV', () => {
  const data = Buffer.from('database dump bytes')
  const first = encryptBackup(data, PASS)
  const second = encryptBackup(data, PASS)
  assert.equal(isEncryptedBackup(first), true)
  assert.equal(isEncryptedBackup(second), true)
  assert.equal(first.subarray(0, 7).toString('latin1'), 'ZHZBAK1')
  assert.notDeepEqual(first.subarray(7, 23), second.subarray(7, 23), '每次备份都要新的盐')
  assert.deepEqual(decryptBackup(first, PASS), data)
  assert.deepEqual(decryptBackup(second, PASS), data)
})

test('明文不会被误判成加密包', () => {
  assert.equal(isEncryptedBackup(Buffer.from('zhz-bundle')), false)
  assert.equal(isEncryptedBackup(Buffer.alloc(0)), false)
})

test('口令太短直接拒绝，且不会产生半个包', () => {
  assert.throws(() => encryptBackup(Buffer.from('x'), 'short'), (error: unknown) => error instanceof BackupKeyError)
})

test('口令不对与文件被改都安全失败，不返回任何明文', () => {
  const encrypted = encryptBackup(Buffer.from('secret payload'), PASS)
  assert.throws(() => decryptBackup(encrypted, 'wrong passphrase value'), (error: unknown) => error instanceof BackupKeyError)
  const tampered = Buffer.from(encrypted)
  tampered[tampered.length - 1] ^= 0xff
  assert.throws(() => decryptBackup(tampered, PASS), (error: unknown) => error instanceof BackupKeyError)
  assert.throws(() => decryptBackup(Buffer.from('not a bundle at all'), PASS), (error: unknown) => error instanceof BackupKeyError)
  assert.throws(() => decryptBackup(Buffer.alloc(0), PASS), (error: unknown) => error instanceof BackupKeyError)
})

test('被截断的密文也不能解出内容', () => {
  const encrypted = encryptBackup(Buffer.from('payload'), PASS)
  assert.throws(() => decryptBackup(encrypted.subarray(0, 20), PASS), (error: unknown) => error instanceof BackupKeyError)
})
