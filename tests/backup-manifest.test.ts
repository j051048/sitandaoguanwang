import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { compareCounts, sha256, treeDigest, verifyTree } from '../src/lib/backup-manifest'

function withTree<T>(run: (root: string) => T) {
  const root = mkdtempSync(path.join(tmpdir(), 'zhz-manifest-'))
  try {
    return run(root)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

test('目录摘要记录每个文件的大小与校验值，并生成稳定合并摘要', () => {
  withTree(root => {
    writeFileSync(path.join(root, 'a.txt'), 'alpha')
    mkdirSync(path.join(root, 'nested'))
    writeFileSync(path.join(root, 'nested', 'b.txt'), 'bravo')
    const tree = treeDigest(root, 'media')
    assert.deepEqual(tree.files.map(file => file.path), ['a.txt', 'nested/b.txt'])
    assert.equal(tree.files[0].sha256, sha256('alpha'))
    assert.equal(tree.bytes, 10)
    assert.equal(tree.sha256.length, 64)
    assert.deepEqual(treeDigest(root, 'media'), tree)
  })
})

test('目录不存在时返回空树，不抛错', () => {
  const tree = treeDigest(path.join(tmpdir(), 'zhz-not-there-' + Date.now()), 'media')
  assert.deepEqual(tree.files, [])
  assert.equal(tree.bytes, 0)
})

test('恢复校验能指出缺文件、大小不符、校验值不符和多出文件', () => {
  withTree(root => {
    writeFileSync(path.join(root, 'a.txt'), 'alpha')
    const tree = treeDigest(root, 'media')
    assert.deepEqual(verifyTree(tree, root), [])

    rmSync(path.join(root, 'a.txt'))
    assert.match(verifyTree(tree, root).join('\n'), /缺少文件：media\/a\.txt/)

    writeFileSync(path.join(root, 'a.txt'), 'beta!!')
    assert.match(verifyTree(tree, root).join('\n'), /大小不符：media\/a\.txt/)

    writeFileSync(path.join(root, 'a.txt'), 'alphA')
    assert.match(verifyTree(tree, root).join('\n'), /校验值不符：media\/a\.txt/)

    writeFileSync(path.join(root, 'a.txt'), 'alpha')
    writeFileSync(path.join(root, 'extra.txt'), 'extra')
    assert.match(verifyTree(tree, root).join('\n'), /多出文件：media\/extra\.txt/)
  })
})

test('记录数对比逐表给出预期与实际', () => {
  const compared = compareCounts({ products: 3, inquiries: 0 }, { products: 3, inquiries: 2 })
  assert.deepEqual(compared.products, { expected: 3, actual: 3, ok: true })
  assert.deepEqual(compared.inquiries, { expected: 0, actual: 2, ok: false })
  assert.equal(Object.values(compared).filter(item => !item.ok).length, 1)
})
