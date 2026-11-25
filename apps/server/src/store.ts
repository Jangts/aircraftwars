/** 游戏数据仓储：SQLite 外键、WAL、唯一约束和同步事务保护账号及余额。 */
import Database from 'better-sqlite3';
import { mkdirSync, chmodSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
export class GameStore {
  readonly db: Database.Database;
  constructor(path: string) {
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    this.db = new Database(path);
    if (path !== ':memory:') chmodSync(path, 0o600);
    this.db.pragma('journal_mode=WAL');
    this.db.pragma('foreign_keys=ON');
    this.db.pragma('busy_timeout=5000');
    this.db
      .exec(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, subject TEXT NOT NULL UNIQUE, name TEXT NOT NULL, avatar TEXT NOT NULL DEFAULT '');
      CREATE TABLE IF NOT EXISTS accounts(uid INTEGER PRIMARY KEY REFERENCES users(id), gold INTEGER NOT NULL DEFAULT 0 CHECK(gold>=0), token INTEGER NOT NULL DEFAULT 0 CHECK(token>=0), score INTEGER NOT NULL DEFAULT 0 CHECK(score>=0), attack INTEGER NOT NULL DEFAULT 1, blood INTEGER NOT NULL DEFAULT 1);
      CREATE TABLE IF NOT EXISTS saves(uid INTEGER PRIMARY KEY REFERENCES users(id), data TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS attendance(uid INTEGER NOT NULL REFERENCES users(id), day TEXT NOT NULL, continuous INTEGER NOT NULL, shared INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(uid,day));
      CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY, uid INTEGER NOT NULL REFERENCES users(id), kind TEXT NOT NULL, currency TEXT NOT NULL, amount INTEGER NOT NULL, created INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY, uid INTEGER NOT NULL REFERENCES users(id), created INTEGER NOT NULL, score INTEGER NOT NULL DEFAULT 0, closed INTEGER NOT NULL DEFAULT 0);
      CREATE UNIQUE INDEX IF NOT EXISTS one_active_run ON runs(uid) WHERE closed=0;
      CREATE TABLE IF NOT EXISTS settlements(run TEXT NOT NULL REFERENCES runs(id), checkpoint INTEGER NOT NULL, result TEXT NOT NULL, PRIMARY KEY(run,checkpoint));
      CREATE INDEX IF NOT EXISTS account_ranking ON accounts(score DESC,uid);
      CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, uid INTEGER NOT NULL REFERENCES users(id), access_token TEXT NOT NULL, expires INTEGER NOT NULL);
      PRAGMA user_version=1;`);
  }
  user(subject: string, name: string, avatar = '') {
    return this.db.transaction(() => {
      const row = this.db
        .prepare(
          'INSERT INTO users(subject,name,avatar) VALUES(?,?,?) ON CONFLICT(subject) DO UPDATE SET name=excluded.name,avatar=excluded.avatar RETURNING id',
        )
        .get(subject, name, avatar) as { id: number };
      this.db.prepare('INSERT OR IGNORE INTO accounts(uid) VALUES(?)').run(row.id);
      return row.id;
    })();
  }
  account(uid: number) {
    return this.db.prepare('SELECT * FROM accounts WHERE uid=?').get(uid) as {
      uid: number;
      gold: number;
      token: number;
      score: number;
      attack: number;
      blood: number;
    };
  }
  balance(uid: number) {
    const { gold, token } = this.account(uid);
    return { gold, token };
  }
  change(uid: number, currency: 'gold' | 'token', amount: number, kind: string) {
    if (!Number.isSafeInteger(amount)) throw new Error('invalid_amount');
    const updated = this.db
      .prepare(`UPDATE accounts SET ${currency}=${currency}+? WHERE uid=? AND ${currency}+?>=0`)
      .run(amount, uid, amount);
    if (!updated.changes) throw new Error('insufficient_balance');
    this.db
      .prepare('INSERT INTO ledger(uid,kind,currency,amount,created) VALUES(?,?,?,?,?)')
      .run(uid, kind, currency, amount, Date.now());
  }
  signed(uid: number) {
    const today = day(),
      row = this.db
        .prepare('SELECT * FROM attendance WHERE uid=? ORDER BY day DESC LIMIT 1')
        .get(uid) as { day: string; continuous: number; shared: number } | undefined;
    return {
      today,
      signed: row?.day === today,
      continuous: row?.day === today || row?.day === day(-1) ? row.continuous : 0,
      shared: row?.day === today && !!row.shared,
      sharedState: row?.day === today && !!row.shared,
      last_date: row?.day || '',
    };
  }
  sign(uid: number, share: boolean) {
    return this.db.transaction(() => {
      const state = this.signed(uid),
        awards = [10000, 20000, 30000, 40000, 60000, 100000, 200000];
      if (state.signed) {
        if (!share || state.shared) throw new Error('already_signed');
        const award = awards[(state.continuous - 1) % 7];
        this.change(uid, 'gold', award, 'share_sign');
        this.db
          .prepare('UPDATE attendance SET shared=1 WHERE uid=? AND day=?')
          .run(uid, state.today);
        return { ...this.signed(uid), award };
      }
      const continuous = (state.continuous % 7) + 1,
        amount = awards[continuous - 1];
      this.db
        .prepare('INSERT INTO attendance(uid,day,continuous,shared) VALUES(?,?,?,?)')
        .run(uid, state.today, continuous, Number(share));
      this.change(uid, 'gold', amount * (share ? 2 : 1), 'sign');
      return { ...this.signed(uid), amount: amount * (share ? 2 : 1) };
    })();
  }
  aircraft(uid: number) {
    const a = this.account(uid),
      level = Math.min(5, Math.floor(a.attack / 5) + 1);
    return [
      {
        aircraft_type: 1,
        aircraft_level: level,
        attack_level: a.attack,
        attack: a.attack < 10 ? 4 + a.attack : 2 * a.attack - 5,
        upgrade_attack_coin: (a.attack <= 10 ? a.attack + 1 : 2 * a.attack - 9) * 4000,
        blood_level: a.blood,
        blood: 90 + 10 * a.blood,
        upgrade_blood_coin: (a.blood <= 10 ? a.blood : 2 * a.blood - 10) * 50,
      },
    ];
  }
  upgrade(uid: number, type: string) {
    return this.db.transaction(() => {
      if (type !== 'attack' && type !== 'blood') throw new Error('invalid_upgrade');
      const a = this.account(uid),
        info = this.aircraft(uid)[0];
      if (a[type] >= (type === 'attack' ? 21 : 11)) throw new Error('maximum_level');
      this.change(
        uid,
        type === 'attack' ? 'gold' : 'token',
        -(type === 'attack' ? info.upgrade_attack_coin : info.upgrade_blood_coin),
        'upgrade_' + type,
      );
      this.db.prepare(`UPDATE accounts SET ${type}=${type}+1 WHERE uid=?`).run(uid);
      return this.aircraft(uid);
    })();
  }
  save(uid: number, data: unknown) {
    return this.db.transaction(() => {
      if (!data || typeof data !== 'object') throw new Error('invalid_save');
      const input = data as Record<string, unknown>,
        clean: Record<string, number> = {};
      for (const [key, max] of Object.entries({
        hp: 100000,
        aircraftCode: 5,
        score: 1_000_000_000,
        bombCount: 100,
        shieldCount: 100,
      })) {
        const n = input[key];
        if (!Number.isSafeInteger(n) || Number(n) < 0 || Number(n) > max)
          throw new Error('invalid_save');
        clean[key] = Number(n);
      }
      if (!clean.hp || !clean.aircraftCode) throw new Error('invalid_save');
      this.change(uid, 'gold', -5, 'save');
      this.db
        .prepare(
          'INSERT INTO saves(uid,data) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET data=excluded.data',
        )
        .run(uid, JSON.stringify(clean));
      return this.balance(uid);
    })();
  }
  rank() {
    return this.db
      .prepare(
        'SELECT u.id AS uid,u.name AS nickname,u.avatar,a.score FROM accounts a JOIN users u ON u.id=a.uid WHERE a.score>0 ORDER BY a.score DESC,u.id LIMIT 100',
      )
      .all();
  }
  startRun(uid: number) {
    return this.db.transaction(() => {
      this.db.prepare('UPDATE runs SET closed=1 WHERE uid=? AND closed=0').run(uid);
      const id = randomUUID();
      this.db.prepare('INSERT INTO runs(id,uid,created) VALUES(?,?,?)').run(id, uid, Date.now());
      return { runId: id };
    })();
  }
  settle(uid: number, input: Record<string, unknown>) {
    return this.db.transaction(() => {
      const { runId, checkpoint, score, gold, token } = input;
      if (
        typeof runId !== 'string' ||
        !Number.isSafeInteger(checkpoint) ||
        Number(checkpoint) < 1 ||
        Number(checkpoint) > 10000
      )
        throw new Error('invalid_checkpoint');
      const run = this.db
        .prepare('SELECT * FROM runs WHERE id=? AND uid=? AND closed=0')
        .get(runId, uid) as { created: number; score: number } | undefined;
      if (!run) throw new Error('invalid_run');
      const previous = this.db
        .prepare('SELECT result FROM settlements WHERE run=? AND checkpoint=?')
        .get(runId, Number(checkpoint)) as { result: string } | undefined;
      if (previous) return JSON.parse(previous.result);
      for (const value of [score, gold, token])
        if (!Number.isSafeInteger(value) || Number(value) < 0) throw new Error('invalid_reward');
      const delta = Number(score) - run.score,
        elapsed = (Date.now() - run.created) / 1000;
      // 单机战斗上报仅做边界和幂等校验；不接受账号余额覆盖，也不声称具备竞技防作弊。
      if (
        delta <= 0 ||
        Number(score) > Math.max(1000, elapsed * 5000) ||
        Number(gold) > delta * 1000 ||
        Number(token) > delta ||
        Number(gold) > 1e9
      )
        throw new Error('invalid_reward');
      this.change(uid, 'gold', Number(gold), 'battle_reward');
      this.change(uid, 'token', Number(token), 'battle_reward');
      this.db.prepare('UPDATE runs SET score=? WHERE id=?').run(Number(score), runId);
      this.db.prepare('UPDATE accounts SET score=MAX(score,?) WHERE uid=?').run(Number(score), uid);
      const result = { coinAmount: this.balance(uid), award: { gold, token } };
      this.db
        .prepare('INSERT INTO settlements VALUES(?,?,?)')
        .run(runId, Number(checkpoint), JSON.stringify(result));
      return result;
    })();
  }
  finishRun(uid: number, runId: unknown, score: unknown) {
    if (typeof runId !== 'string' || !Number.isSafeInteger(score) || Number(score) < 0)
      throw new Error('invalid_score');
    const run = this.db.prepare('SELECT * FROM runs WHERE id=? AND uid=?').get(runId, uid) as
      { created: number; score: number; closed: number } | undefined;
    if (
      !run ||
      Number(score) > Math.max(1000, ((Date.now() - run.created) / 1000) * 5000) ||
      Number(score) < run.score ||
      (run.closed && Number(score) !== run.score)
    )
      throw new Error('invalid_score');
    return this.db.transaction(() => {
      this.db.prepare('UPDATE accounts SET score=MAX(score,?) WHERE uid=?').run(Number(score), uid);
      this.db.prepare('UPDATE runs SET score=?,closed=1 WHERE id=?').run(Number(score), runId);
      return {};
    })();
  }
  close() {
    this.db.close();
  }
}
/** 签到日统一使用上海时区，避免服务器时区改变奖励日期。 */
function day(offset = 0) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(
    new Date(Date.now() + offset * 86400000),
  );
}
