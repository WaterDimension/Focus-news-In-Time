export type LogLevel = "debug" | "info" | "warn" | "error";

const order: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 };
const configured = (process.env.AGNET_LOG_LEVEL as LogLevel | undefined) ?? "info";

function log(level: LogLevel, message: string, details?: unknown): void {
  if (order[level] < order[configured]) return;
  const prefix = `[${new Date().toISOString()}] [${level.toUpperCase()}]`;
  if (details === undefined) {
    console.error(`${prefix} ${message}`);
  } else {
    console.error(`${prefix} ${message}`, details);
  }
}

export const logger = {
  debug: (message: string, details?: unknown) => log("debug", message, details),
  info: (message: string, details?: unknown) => log("info", message, details),
  warn: (message: string, details?: unknown) => log("warn", message, details),
  error: (message: string, details?: unknown) => log("error", message, details),
};
