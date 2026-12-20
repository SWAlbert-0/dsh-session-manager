export function metrics({ events, inheritedEventCount = 0 }, createdAt, breakdown) {
  const result = {
    turns: 0,
    messages: 0,
    events: events.length - inheritedEventCount,
    tokensIn: 0,
    tokensOut: 0,
    lastActiveAt: createdAt,
    duration: 0,
  }
  let start
  for (const { type, time, data } of events.slice(inheritedEventCount)) {
    start ??= time
    result.lastActiveAt = Math.max(result.lastActiveAt, time)
    if (type === 'turn/end') result.turns++
    if (type === 'user/message' || type === 'assistant/message') result.messages++
    if (type === 'assistant/message' && data.usage) {
      const u = data.usage
      const output = u.outputTokens ?? 0
      const input = u.totalTokens == null ? (u.inputTokens ?? 0) : Math.max(0, u.totalTokens - output)
      result.tokensIn += input
      result.tokensOut += output
      if (breakdown) {
        const date = new Date(time)
        const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
          .map((v) => String(v).padStart(2, '0')).join('-')
        const model = data.message?.source?.model ?? data.message?.model ?? data.model ?? u.model
        const key = typeof model === 'string' ? model : (model?.id ?? '')
        breakdown.days[day] = (breakdown.days[day] ?? 0) + input + output
        breakdown.models[key] = (breakdown.models[key] ?? 0) + input + output
      }
    }
  }
  if (start != null) result.duration = result.lastActiveAt - start
  return result
}

export function conversation({ events }) {
  return events
    .filter((e) => ['user/message', 'assistant/message'].includes(e.type))
    .map(({ type, time, data }) => ({
      role: type.split('/')[0],
      time,
      text: (data.message?.content ?? data.content ?? [])
        .filter((b) => b.type === 'text')
        .map((b) => b.text)
        .join('\n'),
    }))
}

export function exportContent(records, format) {
  if (format === 'json')
    return JSON.stringify(
      records.map(({ row, log }) => ({
        ...Object.fromEntries(Object.entries(row).filter(([key]) => key !== 'breakdown')),
        inheritedEventCount: log.inheritedEventCount,
        events: log.events.map(({ seq, time, type, data }) => ({
          seq,
          time,
          type,
          turn: data.turn,
          usage: data.usage,
        })),
        messages: conversation(log),
      })),
      null,
      2,
    )
  const escape = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  return records
    .map(({ row, log }) =>
      [
        '# ' + escape(row.title),
        row.id + ' · ' + escape(row.cwd) + ' · ' + new Date(row.createdAt).toISOString(),
        'Tokens ↑ ' + row.tokensIn + ' ↓ ' + row.tokensOut,
        ...conversation(log).map((m) => '## ' + m.role + '\n\n' + escape(m.text)),
      ].join('\n\n'),
    )
    .join('\n\n---\n\n')
}
