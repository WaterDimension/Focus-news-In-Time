const secretPatterns = [
  /sk-ant-[A-Za-z0-9_-]+/i,
  /(?:api[_-]?key|token|password|secret)\s*[:=]\s*[^\s]+/i,
  /-----BEGIN (?:RSA |EC |OPENSSH |)PRIVATE KEY-----/i,
  /xox[baprs]-[A-Za-z0-9-]+/i,
  /gh[pousr]_[A-Za-z0-9_]+/i,
];

export function containsSecret(text: string): boolean {
  return secretPatterns.some((pattern) => pattern.test(text));
}

export function redactSecrets(text: string): string {
  return secretPatterns.reduce((current, pattern) => current.replace(pattern, "[REDACTED_SECRET]"), text);
}
