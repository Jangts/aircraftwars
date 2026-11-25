/** HTTP 入口：集中路由登记、认证、限流和错误响应，不接受调用者指定账号。 */
import Koa from 'koa';
import Router from '@koa/router';
import serve from 'koa-static';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { bodyParser } from '@koa/bodyparser';
import { GameStore } from './store.js';
import { GameAuth, type AuthConfig } from './auth.js';
export function createApp(store: GameStore, config: AuthConfig) {
  const app = new Koa(),
    router = new Router(),
    auth = new GameAuth(store, config),
    limits = new Map<string, { n: number; t: number }>();
  app.use(async (ctx, next) => {
    ctx.set('Cache-Control', 'no-store');
    ctx.set('X-Content-Type-Options', 'nosniff');
    ctx.set('Referrer-Policy', 'no-referrer');
    try {
      await next();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown';
      console.error('request_failed', {
        method: ctx.method,
        path: ctx.path,
        message,
        stack: error instanceof Error ? error.stack : undefined,
      });
      ctx.status =
        message === 'insufficient_balance'
          ? 409
          : message === 'invalid_token'
            ? 401
            : message === 'authorization_unavailable'
              ? 503
              : typeof (error as { status?: number }).status === 'number'
                ? (error as { status: number }).status
                : 400;
      ctx.body = {
        code: ctx.status,
        message:
          ctx.status === 401
            ? '请重新登录'
            : ctx.status === 409
              ? '余额不足'
              : '操作未完成，请稍后重试',
      };
    }
  });
  app.use(async (ctx, next) => {
    const now = Date.now();
    if (limits.size > 10000) for (const [k, v] of limits) if (v.t < now) limits.delete(k);
    const k = ctx.ip,
      v = limits.get(k);
    if (v && v.t > now) {
      if (++v.n > 300) {
        ctx.status = 429;
        ctx.body = { code: 429, message: '操作太频繁，请稍后再试' };
        return;
      }
    } else limits.set(k, { n: 1, t: now + 60000 });
    if (
      ctx.method !== 'GET' &&
      ctx.headers.origin &&
      ctx.headers.origin !== new URL(config.callback).origin
    ) {
      ctx.throw(403, 'invalid_origin');
    }
    await next();
  });
  app.use(bodyParser({ jsonLimit: '32kb', enableTypes: ['json'] }));
  router.get('/health', (ctx) => {
    ctx.body = { ok: true };
  });
  router.post('/auth/start', (ctx) => {
    ctx.body = auth.start();
  });
  router.post('/auth/exchange', async (ctx) => {
    const b = ctx.request.body as Record<string, string>;
    ctx.body = await auth.exchange(b.code, b.state, b.issuer);
  });
  router.use('/api', async (ctx, next) => {
    const match = /^Bearer (\S+)$/.exec(ctx.headers.authorization || '');
    if (!match) {
      ctx.throw(401, 'invalid_token');
    }
    try {
      ctx.state.identity = await auth.authenticate(match![1]);
    } catch (error) {
      if (error instanceof Error && error.message === 'authorization_unavailable')
        ctx.throw(503, 'authorization_unavailable');
      ctx.throw(401, 'invalid_token');
    }
    await next();
  });
  type Action = (uid: number, body: Record<string, any>) => unknown;
  const actions: { method: 'get' | 'post'; path: string; run: Action }[] = [
    {
      method: 'post',
      path: 'login',
      run: (uid) => {
        const u = store.db.prepare('SELECT * FROM users WHERE id=?').get(uid) as any;
        return {
          uid,
          avatar: u.avatar,
          nickname: u.name,
          coinAmount: store.balance(uid),
          userSingedState: store.signed(uid),
          userAircraftLevel: store.aircraft(uid)[0].aircraft_level,
          actions: { actions: { stroe_game_state: -5, buy_continue: -10 } },
        };
      },
    },
    { method: 'post', path: 'run/start', run: (uid) => store.startRun(uid) },
    { method: 'post', path: 'setaccountinfo', run: (uid, b) => store.settle(uid, b) },
    { method: 'post', path: 'balance', run: (uid) => ({ coinAmount: store.balance(uid) }) },
    { method: 'get', path: 'sign', run: (uid) => ({ userSingedState: store.signed(uid) }) },
    {
      method: 'post',
      path: 'sign',
      run: (uid, b) => store.sign(uid, ['ShareOnly', 'SignWithShare'].includes(b.type)),
    },
    { method: 'get', path: 'score', run: (uid) => store.account(uid).score },
    { method: 'post', path: 'score', run: (uid, b) => store.finishRun(uid, b.runId, b.score) },
    {
      method: 'post',
      path: 'rank',
      run: (uid, b) => {
        if (Object.keys(b).length) throw new Error('invalid_rank_request');
        const tops = store.rank() as {
          uid: number;
          nickname: string;
          avatar: string;
          score: number;
        }[];
        const a = store.account(uid);
        const row = store.db
          .prepare('SELECT count(*) AS n FROM accounts WHERE score>? OR (score=? AND uid<?)')
          .get(a.score, a.score, uid) as { n: number };
        return {
          tops,
          user: a.score > 0 ? { uid, score: a.score, posi: String(row.n + 1) } : null,
        };
      },
    },
    { method: 'post', path: 'aircraft_info', run: (uid) => store.aircraft(uid) },
    {
      method: 'post',
      path: 'upgrade_aircraft',
      run: (uid, b) => store.upgrade(uid, b.attribute_type)[0],
    },
    {
      method: 'post',
      path: 'getaccountinfo',
      run: (uid) => {
        const a = store.account(uid);
        return { gold: a.gold, token: a.token, score: a.score };
      },
    },
    { method: 'post', path: 'store', run: (uid, b) => ({ coinAmount: store.save(uid, b.data) }) },
    {
      method: 'post',
      path: 'restore',
      run: (uid) => {
        const row = store.db.prepare('SELECT data FROM saves WHERE uid=?').get(uid) as
          { data: string } | undefined;
        if (!row) throw new Error('no_save');
        return row.data;
      },
    },
    {
      method: 'post',
      path: 'continue',
      run: (uid) =>
        store.db.transaction(() => {
          store.change(uid, 'token', -10, 'continue');
          return { coinAmount: store.balance(uid) };
        })(),
    },
  ];
  for (const route of actions)
    router[route.method]('/api/' + route.path, (ctx) => {
      ctx.body = {
        code: 200,
        data: route.run(ctx.state.identity.uid, (ctx.request.body as Record<string, any>) || {}),
      };
    });
  router.post('/api/logout', async (ctx) => {
    await auth.logout(ctx.state.identity.sid);
    ctx.body = { code: 200 };
  });
  app.use(router.routes()).use(router.allowedMethods());
  const clientRoot = process.env.CLIENT_BUILD_PATH
    ? resolve(process.env.CLIENT_BUILD_PATH)
    : fileURLToPath(new URL('../../client/build/web-mobile', import.meta.url));
  app.use(async (ctx, next) => {
    if (ctx.path === '/auth/callback' && ctx.method === 'GET') {
      if (!existsSync(resolve(clientRoot, 'index.html'))) {
        ctx.status = 503;
        ctx.body = '请先使用 Cocos Creator 构建游戏客户端';
        return;
      }
      ctx.path = '/';
    }
    await next();
  });
  app.use(serve(clientRoot, { index: 'index.html', hidden: false }));
  return app;
}
