/** OAuth 客户端：授权码+S256 PKCE；官网令牌只在服务端加密保存，API 使用独立 Bearer JWT。 */
import { randomBytes, createHash, createCipheriv, createDecipheriv } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import type { GameStore } from './store.js';
export type AuthConfig = { site: string; clientId: string; callback: string; secret: string };
export class GameAuth {
  private pending = new Map<string, { verifier: string; expires: number }>();
  private key: Uint8Array;
  constructor(
    private store: GameStore,
    private config: AuthConfig,
  ) {
    const site = new URL(config.site);
    if (
      site.username ||
      site.password ||
      site.search ||
      site.hash ||
      site.pathname !== '/' ||
      !(
        site.protocol === 'https:' ||
        (site.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(site.hostname))
      )
    )
      throw new Error('Unsafe JANGTS_ORIGIN');
    if (config.secret.length < 32)
      throw new Error('JWT_SECRET must contain at least 32 characters');
    this.key = createHash('sha256').update(config.secret).digest();
  }
  start() {
    for (const [id, p] of this.pending) if (p.expires < Date.now()) this.pending.delete(id);
    if (this.pending.size >= 10000) throw new Error('temporarily_unavailable');
    const state = randomBytes(32).toString('base64url'),
      verifier = randomBytes(48).toString('base64url');
    this.pending.set(state, { verifier, expires: Date.now() + 300000 });
    const url = new URL('/api/oauth/authorize', this.config.site);
    for (const [k, v] of Object.entries({
      client_id: this.config.clientId,
      redirect_uri: this.config.callback,
      response_type: 'code',
      scope: 'profile',
      state,
      code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
    }))
      url.searchParams.set(k, v);
    return { url: url.href, state, issuer: new URL('/api/oauth', this.config.site).href };
  }
  async exchange(code: string, state: string, issuer: string) {
    if (issuer !== new URL('/api/oauth', this.config.site).href) throw new Error('invalid_issuer');
    const pending = this.pending.get(state);
    this.pending.delete(state);
    if (!pending || pending.expires < Date.now() || typeof code !== 'string' || code.length > 256)
      throw new Error('invalid_authorization');
    const response = await fetch(new URL('/api/oauth/token', this.config.site), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: this.config.clientId,
        redirect_uri: this.config.callback,
        code,
        code_verifier: pending.verifier,
      }),
      signal: AbortSignal.timeout(10000),
      redirect: 'error',
    });
    if (!response.ok) throw new Error('authorization_failed');
    const grant = (await response.json()) as {
      access_token: string;
      expires_in: number;
      token_type: string;
      scope: string;
    };
    if (grant.token_type !== 'Bearer' || grant.scope !== 'profile')
      throw new Error('invalid_authorization');
    if (
      typeof grant.access_token !== 'string' ||
      !Number.isFinite(grant.expires_in) ||
      grant.expires_in <= 0
    )
      throw new Error('invalid_authorization');
    const user = await this.profile(grant.access_token),
      uid = this.store.user(
        JSON.stringify([new URL('/api/oauth', this.config.site).href, user.sub]),
        user.name,
        user.picture,
      );
    const id = randomBytes(32).toString('base64url'),
      expires = Date.now() + Math.min(grant.expires_in, 3600) * 1000;
    this.store.db.prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());
    this.store.db
      .prepare('INSERT INTO sessions VALUES(?,?,?,?)')
      .run(id, uid, this.seal(grant.access_token), expires);
    const accessToken = await new SignJWT({ sid: id })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuer('jangts-aircraftwars')
      .setAudience('aircraftwars-api')
      .setSubject(String(uid))
      .setIssuedAt()
      .setExpirationTime(Math.floor(expires / 1000))
      .sign(this.key);
    return { accessToken, expiresIn: Math.floor((expires - Date.now()) / 1000) };
  }
  async authenticate(token: string) {
    const { payload } = await jwtVerify(token, this.key, {
      algorithms: ['HS256'],
      issuer: 'jangts-aircraftwars',
      audience: 'aircraftwars-api',
    });
    const row = this.store.db
      .prepare('SELECT * FROM sessions WHERE id=? AND expires>?')
      .get(payload.sid, Date.now()) as
      { id: string; uid: number; access_token: string } | undefined;
    if (!row || String(row.uid) !== payload.sub) throw new Error('invalid_token');
    // 每次验证官网会话，登出、改密、封禁后不继续接受缓存身份。
    const profile = await this.profile(this.open(row.access_token));
    const user = this.store.db.prepare('SELECT subject FROM users WHERE id=?').get(row.uid) as {
      subject: string;
    };
    if (
      JSON.stringify([new URL('/api/oauth', this.config.site).href, profile.sub]) !== user.subject
    )
      throw new Error('invalid_token');
    return { uid: row.uid, sid: row.id };
  }
  async logout(sid: string) {
    const row = this.store.db.prepare('SELECT access_token FROM sessions WHERE id=?').get(sid) as
      { access_token: string } | undefined;
    this.store.db.prepare('DELETE FROM sessions WHERE id=?').run(sid);
    if (row)
      try {
        const r = await fetch(new URL('/api/oauth/revoke', this.config.site), {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: this.config.clientId,
            token: this.open(row.access_token),
            token_type_hint: 'access_token',
          }),
          signal: AbortSignal.timeout(5000),
          redirect: 'error',
        });
        if (!r.ok) throw new Error('upstream_revoke_failed');
      } catch (error) {
        console.error('oauth_revoke_failed', error);
      }
  }
  private async profile(token: string) {
    let r: Response;
    try {
      r = await fetch(new URL('/api/oauth/userinfo', this.config.site), {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(5000),
        redirect: 'error',
      });
    } catch {
      throw new Error('authorization_unavailable');
    }
    if (r.status === 401) throw new Error('invalid_token');
    if (!r.ok) throw new Error('authorization_unavailable');
    const u = (await r.json()) as { sub: string; name: string; picture: string };
    if (!u.sub || typeof u.sub !== 'string') throw new Error('invalid_token');
    return {
      ...u,
      name: typeof u.name === 'string' ? u.name : '玩家',
      picture: typeof u.picture === 'string' ? u.picture : '',
    };
  }
  private seal(value: string) {
    const iv = randomBytes(12),
      cipher = createCipheriv('aes-256-gcm', this.key, iv),
      body = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url');
  }
  private open(value: string) {
    const b = Buffer.from(value, 'base64url'),
      cipher = createDecipheriv('aes-256-gcm', this.key, b.subarray(0, 12));
    cipher.setAuthTag(b.subarray(12, 28));
    return Buffer.concat([cipher.update(b.subarray(28)), cipher.final()]).toString('utf8');
  }
}
