import { battleSession } from '../../runtime/battle-session';
/** 游戏 API 传输：固定本站地址、Bearer JWT，不携带 Cookie 或旧平台 token。 */
import * as $ from '../global';
import { gameSession } from '../../runtime/oauth';
import Controller from '../../baseclasses/Controller';
export default class HttpRequester extends Controller {
  private async request(method: string, url: string, params?: object | string) {
    const target = new URL(url, location.origin);
    if (target.origin !== location.origin) throw new Error('拒绝向站外发送游戏凭据');
    const response = await fetch(target, {
      method,
      credentials: 'omit',
      headers: {
        'Content-Type': 'application/json',
        ...(gameSession.token ? { Authorization: `Bearer ${gameSession.token}` } : {}),
      },
      body:
        method === 'GET'
          ? undefined
          : typeof params === 'string'
            ? params
            : JSON.stringify(params || {}),
      signal: AbortSignal.timeout(10000),
    });
    if (response.status === 401) {
      gameSession.save('');
      $.user.logined = false;
      return { code: 401 };
    }
    const result = await response.json();
    return result;
  }
  post(url: string, params: object | string = {}) {
    return this.request('POST', url, params);
  }
  get(url: string) {
    return this.request('GET', url);
  }
  async postScore() {
    const score = Math.floor($.state.score);
    const identity = await battleSession.identity($.state.level);
    return this.post('/api/score', { score, ...identity });
  }
}
