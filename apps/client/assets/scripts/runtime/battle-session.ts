/** 每次战斗的服务端身份和结算检查点；不混入渲染、敌机或用户全局状态。 */
import { gameSession } from './oauth';
let runId = '',
  ready: Promise<void> = Promise.resolve();
export const battleSession = {
  start() {
    ready = (async () => {
      const r = await fetch('/api/run/start', {
        method: 'POST',
        credentials: 'omit',
        headers: {
          Authorization: `Bearer ${gameSession.token}`,
          'Content-Type': 'application/json',
        },
        body: '{}',
      });
      const result = await r.json();
      if (!r.ok || result.code !== 200) throw new Error('战斗未能开始，请重新进入');
      runId = result.data.runId;
    })();
    return ready;
  },
  async identity(checkpoint: number) {
    await ready;
    if (!runId) throw new Error('战斗未能开始');
    return { runId, checkpoint };
  },
};
