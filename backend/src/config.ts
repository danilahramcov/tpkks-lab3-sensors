export function runtimeConfig(env: NodeJS.ProcessEnv = process.env) {
  const port = Number(env.PORT ?? 3003);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer between 1 and 65535');
  if (env.NODE_ENV === 'production' && !env.FRONTEND_URL) throw new Error('FRONTEND_URL is required in production');
  const origins = (env.FRONTEND_URL ?? 'http://127.0.0.1:3004,http://localhost:3004').split(',').map(x => x.trim());
  for (const origin of origins) {
    const url = new URL(origin);
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== origin) throw new Error('FRONTEND_URL must contain exact HTTP(S) origins without paths or trailing slashes');
  }
  return { port, host: env.HOST ?? '127.0.0.1', origins };
}
