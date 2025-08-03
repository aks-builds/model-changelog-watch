export function heading(text, level = 2) {
  return `${'#'.repeat(level)} ${text}`;
}

export function bullet(text) {
  return `- ${text}`;
}
