import assert from 'node:assert/strict'

// Only called by verify-backend with the disposable DB, synthetic contacts and loopback webhook.
export async function verifyReminders({ origin, token, cronHeaders, sql, deliveries, setMode, input, submit, waitFor }) {
  assert.equal(new URL(origin).hostname, '127.0.0.1')
  const url = origin + '/api/cron/follow-ups'
  assert.equal((await fetch(url)).status, 401)
  const run = async (expected = 200) => {
    const response = await fetch(url, { headers: cronHeaders })
    assert.equal(response.status, expected)
    return response.json()
  }
  const submitted = await submit({
    ...input(), mode: 'device', subject: 'Private subject', deviceNote: 'Private equipment', message: '',
  }, '198.51.100.55')
  assert.equal(submitted.status, 201)
  const { reference } = submitted.body
  const read = async () => (await sql.query('SELECT * FROM inquiries WHERE reference=$1', [reference])).rows[0]
  await waitFor(async () => (await read()).notification_status === 'sent', 'device delivery')
  const { id } = await read()
  const patch = async data => {
    const response = await fetch(origin + '/api/inquiries/' + id, {
      method: 'PATCH', headers: { Authorization: 'JWT ' + token, 'Content-Type': 'application/json', Origin: origin },
      body: JSON.stringify(data),
    })
    assert.equal(response.status, 200)
  }
  for (const { body, key } of deliveries) {
    assert.deepEqual(Object.keys(body).sort(), ['adminPath', 'createdAt', 'intent', 'mode', 'reference'])
    assert.doesNotMatch(JSON.stringify(body), /Private|@|Verification only|Integration verification|Disposable acceptance/i)
    assert.equal(key, body.reference)
    assert.match(key, /^(?:ZHZ|SD)-\d{8}-[A-F0-9]{8}$/)
    assert.match(body.adminPath, /^\/admin\/collections\/inquiries\/\d+$/)
  }
  const reminders = () => deliveries.filter(item => item.body.kind === 'follow-up')
  const date = '2025-05-01T00:00:00.000Z'
  await patch({ followUpAt: date, outcome: 'invalid' })
  assert.equal((await run()).sent, 0)
  await patch({ outcome: 'contacted', status: 'done' })
  assert.equal((await run()).sent, 0)
  const owner = (await sql.query('SELECT id FROM users ORDER BY id LIMIT 1')).rows[0].id
  await patch({ status: 'working', notes: 'Private notes', owner })
  const simultaneous = await Promise.all([run(), run()])
  assert.equal(simultaneous[0].sent + simultaneous[1].sent, 1)
  assert.equal(reminders().length, 1)
  const first = reminders()[0]
  assert.deepEqual(first.body, {
    kind: 'follow-up', count: 1,
    items: [{ reference, adminPath: '/admin/collections/inquiries/' + id, followUpAt: date, status: 'working', mode: 'device' }],
  })
  assert.match(first.key, /^follow-up-[a-f0-9]{64}$/)
  const receipt = (await read()).reminder_sent_at
  assert.ok(receipt)
  await patch({ notes: 'Updated', followUpAt: '2025-05-01T08:00:00+08:00', reminderSentAt: null })
  assert.deepEqual((await read()).reminder_sent_at, receipt)
  assert.equal((await run()).sent, 0)
  await patch({ followUpAt: '2025-05-02T00:00:00.000Z' })
  assert.equal((await read()).reminder_sent_at, null)
  setMode('failure')
  try {
    assert.equal((await run(503)).failed, 1)
    assert.equal((await read()).reminder_sent_at, null)
  } finally { setMode('success') }
  assert.equal((await run()).sent, 1)
  assert.equal(reminders().length, 3)
  assert.notEqual(reminders()[1].key, first.key)
  assert.equal(reminders()[1].key, reminders()[2].key)
  await patch({ followUpAt: null })
  assert.equal((await read()).reminder_sent_at, null)
  assert.equal((await run()).sent, 0)
  await patch({ followUpAt: '2099-01-01T00:00:00.000Z' })
  assert.equal((await run()).sent, 0)
  // Older versions could leave a receipt on a later schedule.
  await sql.query("UPDATE inquiries SET reminder_sent_at=NOW()-INTERVAL '2 days',follow_up_at=NOW()-INTERVAL '1 day' WHERE id=$1", [id])
  assert.equal((await run()).sent, 1)
  assert.equal((await run()).sent, 0)
  assert.equal(reminders().length, 4)
  await verifyBacklog({ origin, sql, cronHeaders })
  const batch = reminders().slice(4)
  assert.equal(batch.length, 25)
  assert.equal(new Set(batch.map(entry => entry.key)).size, 25)
}

export async function verifyBacklog({ origin, sql, cronHeaders }) {
  assert.equal(new URL(origin).hostname, '127.0.0.1')
  assert.equal((await sql.query('SELECT count(*) FROM backend_verify_identity')).rows[0].count, '1')
  const { rows } = await sql.query(`
    INSERT INTO inquiries (reference, request_id, name, contact, intent, message, consent_at, notification_status, follow_up_at)
    SELECT 'ZHZ-20251201-' || lpad(i::text, 8, '0'), gen_random_uuid()::text, 'QA', 'batch@verification.invalid',
      'product', 'Private message', now(), 'sent', now() - i * interval '1 minute'
    FROM generate_series(1,25) AS i RETURNING id
  `)
  const tick = async () => {
    const response = await fetch(origin + '/api/cron/follow-ups', { headers: cronHeaders })
    assert.equal(response.status, 200)
    return (await response.json()).sent
  }
  const counts = await Promise.all([tick(), tick()])
  assert.equal(counts[0] + counts[1], 25)
  assert.equal(await tick(), 0)
  const sent = await sql.query('SELECT id FROM inquiries WHERE id = ANY($1) AND reminder_sent_at IS NOT NULL',
    [rows.map(row => row.id)])
  assert.equal(sent.rowCount, 25)
}
