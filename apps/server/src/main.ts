/** 单进程启动；业务库与官网库隔离，关闭时完整释放 SQLite。 */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GameStore } from './store.js';
import { createApp } from './app.js';
const required = (key: string) => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing ${key}`);
  return value;
};
const store = new GameStore(
  process.env.DATABASE_PATH
    ? resolve(process.env.DATABASE_PATH)
    : fileURLToPath(new URL('../../../.local/aircraftwars.sqlite', import.meta.url)),
);
const app = createApp(store, {
  site: required('JANGTS_ORIGIN'),
  clientId: required('OAUTH_CLIENT_ID'),
  callback: required('OAUTH_REDIRECT_URI'),
  secret: required('JWT_SECRET'),
});
const server = app.listen(Number(process.env.PORT || 3180), '127.0.0.1');
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () =>
    server.close(() => {
      store.close();
      process.exit(0);
    }),
  );
