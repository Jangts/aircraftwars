/** 官网授权的浏览器消费者；只把一次性授权码放入回调 URL，游戏 JWT 保存在当前标签页。 */
const tokenKey = 'aircraftwars.access-token',
  stateKey = 'aircraftwars.oauth-state',
  issuerKey = 'aircraftwars.oauth-issuer';
export const gameSession = {
  get token() {
    try {
      return sessionStorage.getItem(tokenKey) || '';
    } catch {
      return '';
    }
  },
  save(token: string) {
    if (token) sessionStorage.setItem(tokenKey, token);
    else sessionStorage.removeItem(tokenKey);
  },
  get canRestore() {
    const params = new URLSearchParams(location.search);
    return !!this.token || params.has('code') || params.has('error');
  },
  async restoreOrStart(interactive = true) {
    const params = new URLSearchParams(location.search),
      code = params.get('code');
    if (params.has('error')) {
      sessionStorage.removeItem(stateKey);
      history.replaceState(null, '', location.pathname);
      throw new Error('授权已取消，请重新登录');
    }
    if (code) {
      const state = params.get('state'),
        issuer = params.get('iss'),
        expected = sessionStorage.getItem(stateKey),
        expectedIssuer = sessionStorage.getItem(issuerKey);
      sessionStorage.removeItem(stateKey);
      sessionStorage.removeItem(issuerKey);
      history.replaceState(null, '', '/');
      if (!expected || state !== expected || !expectedIssuer || issuer !== expectedIssuer)
        throw new Error('登录已过期，请重新登录');
      const r = await fetch('/auth/exchange', {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, state, issuer }),
      });
      if (!r.ok) throw new Error('登录未完成，请稍后再试');
      const result = await r.json();
      if (typeof result.accessToken !== 'string') throw new Error('登录未完成');
      this.save(result.accessToken);
    }
    if (this.token) return this.token;
    if (!interactive) return '';
    const r = await fetch('/auth/start', {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    if (!r.ok) throw new Error('登录暂时不可用，请稍后再试');
    const pending = await r.json();
    sessionStorage.setItem(stateKey, pending.state);
    sessionStorage.setItem(issuerKey, pending.issuer);
    location.assign(pending.url);
    return '';
  },
  async logout() {
    const token = this.token;
    this.save('');
    if (token)
      await fetch('/api/logout', {
        method: 'POST',
        credentials: 'omit',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: '{}',
      });
  },
};
