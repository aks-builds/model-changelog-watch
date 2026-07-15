export function heading(text, level = 2) {
  return `${'#'.repeat(level)} ${text}`;
}

export function bullet(text) {
  return `- ${text}`;
}

export function table(headers, rows) {
  const head = `| ${headers.join(' | ')} |`;
  const sep = `| ${headers.map(() => '---').join(' | ')} |`;
  if (!rows.length) return [head, sep].join('\n');
  const body = rows.map((r) => `| ${r.join(' | ')} |`).join('\n');
  return [head, sep, body].join('\n');
}
