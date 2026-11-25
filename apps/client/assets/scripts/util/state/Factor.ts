import * as $ from '../global';

const scores = (function (score) {
  const scores = [score - 100];
  for (let level = 2; level < 6; level++) {
    score = Math.floor(score * 0.15) * 10 + 100;
    scores.push(score);
  }
  for (let level = 6; level < 41; level++) {
    score = Math.floor((score * 1.1) / 100) * 100 + 1000;
    scores.push(score);
  }

  return scores;
})(500);

let level = 1;
let factor = 0;
let last: { l: number; f: number; s: number } = {
  l: 0,
  f: 0,
  s: 0,
};

export default class Factor {
  public set currentGameLevel(value: number) {
    last = {
      l: level,
      f: factor,
      s: getScoreOfLevel(this),
    };
    level = value;
    if (level < 10) {
      factor = level;
      return;
    }
    const f9 = 9;
    if (level < 33) {
      factor = f9 * Math.round(Math.pow(1.1, level - 9));
      return;
    }
    const f32 = f9 * Math.round(Math.pow(1.1, 24));
    factor = f32 + f9 * (level - 32) - 11;
  }

  public get currentGameLevel(): number {
    return level;
  }

  public get last(): typeof last {
    return last;
  }

  public get lastGameLevel(): number {
    return last.l;
  }

  public valueOf(): number {
    return factor;
  }

  public get scoreNeededOfLevel(): number {
    return getScoreOfLevel(this);
  }

  public get enemyScoreCoefficientOfLevel(): number {
    return getEnemyScoreCoefficientOfLevel(this);
  }

  public get enemyAttractCoefficientOfLevel(): number {
    return getEnemyAttractCoefficientOfLevel(this);
  }

  public get enemyHPCoefficientOfLevel(): number {
    return getEnemyHPAndAwardCoefficientOfLevel(this) * level;
  }

  public get enemyAwardCoefficientOfLevel(): number {
    return Math.floor(getEnemyHPAndAwardCoefficientOfLevel(this));
  }

  public get bossHPCoefficientOfLevel(): number {
    return getBossHPCoefficientOfLevel(this);
  }

  public get playerHPCoefficientOfLevel(): number {
    return getHereHPCoefficientOfLevel(this);
  }
}

function getScoreOfLevel(factor: any) {
  if (level < 33) {
    return scores[level - 1];
  }
  return factor * 2000;
}

function getEnemyScoreCoefficientOfLevel(factor: any) {
  if (level < 33) {
    return 1 + (factor - 1) * 0.2;
  }
  return 20;
}

function getEnemyAttractCoefficientOfLevel(factor: any) {
  if (level < 33) {
    return Math.round(1.2 + (factor - 1) * 0.05);
  }
  return 5;
}

function getEnemyHPAndAwardCoefficientOfLevel(factor: any) {
  if (level < 33) {
    return 1 + (factor - 1) * 0.03;
  }
  return 3;
}

function getBossHPCoefficientOfLevel(factor: any) {
  if (level < 33) {
    return 1 + (factor - 1) * 2;
  }
  return 160 + level;
}

function getHereHPCoefficientOfLevel(factor: any) {
  if (level < 33) {
    return 1 + (factor - 1) * 0.02;
  }
  return 2;
}
