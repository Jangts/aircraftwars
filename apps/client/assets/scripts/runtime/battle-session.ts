/** 本局模式、在线结算身份与单机成绩。 */
import { gameSession } from './oauth';

export type BattleMode = 'solo' | 'online';
export const soloAircraft = { level: 1, attack: 5, hp: 100 };

const soloScoresKey = 'aircraftwars.solo-scores';
let cachedScores = { last: 0, best: 0 };

export const soloScores = {
  read() {
    try {
      const stored = JSON.parse(localStorage.getItem(soloScoresKey) || 'null');
      if (
        Number.isSafeInteger(stored?.last) &&
        Number.isSafeInteger(stored?.best) &&
        stored.last >= 0 &&
        stored.best >= stored.last
      ) {
        return { last: stored.last as number, best: Math.max(stored.best, cachedScores.best) };
      }
    } catch {
      // 存储受限或数据损坏时仍允许游玩。
    }
    return cachedScores;
  },
  save(score: number) {
    const last = Math.floor(score);
    if (!Number.isSafeInteger(last) || last < 0) return;
    cachedScores = { last, best: Math.max(this.read().best, last) };
    try {
      localStorage.setItem(soloScoresKey, JSON.stringify(cachedScores));
    } catch (error) {
      console.warn('solo_score_save_failed', error);
    }
  },
};

let mode: BattleMode = 'solo';
let run: Promise<string> | undefined;
let finished = false;

export const battleSession = {
  get mode() {
    return mode;
  },
  select(nextMode: BattleMode) {
    mode = nextMode;
  },
  start() {
    finished = false;
    run = undefined;
    if (mode === 'solo') return;
    run = (async () => {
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
      return result.data.runId as string;
    })();
    return run;
  },
  finish() {
    if (finished) return false;
    finished = true;
    return true;
  },
  async identity(checkpoint: number) {
    const runId = await run;
    if (!runId) throw new Error('战斗未能开始');
    return { runId, checkpoint };
  },
};
