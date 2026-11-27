import * as cc from 'cc';
import * as $ from '../global';
import Model from '../../baseclasses/Model';
import AdditionsDisplayer from '../../game/resources/AdditionsDisplayer';
import SafeAreaModel from '../SafeAreaModel';
import User from './User';
import Factor from './Factor';
import { battleSession, soloAircraft } from '../../runtime/battle-session';

enum bullets {
  Normal,
  Shots,
  LaserBullet,
}

let score: number = 0;

export default class GameState extends Model {
  storage: any[] = [];
  factor: Factor & any = new Factor();
  get level() {
    return this.factor.currentGameLevel as number;
  }
  set score(value: number) {
    score = value;
    $.ctx.tops.onScoreChange();
  }
  get score() {
    return score;
  }

  root: cc.Component;
  mask: boolean = false;
  mode: gameMode = 'integral';
  // mode: gameMode = 'pass';
  user: User = new User();
  addtionController: AdditionsDisplayer;
  audioState: number = 1;
  virbrateState: number = 1;
  pauseState: boolean = false;
  playerAttack: number = 1;
  hp: number = 500;
  hpIncreasement: number = 0;
  playerHP: number = 400;
  aircraftBaseHP: number = soloAircraft.hp;

  get aircraftLevel() {
    return battleSession.mode === 'solo' ? soloAircraft.level : this.user.userAircraftLevel;
  }

  prepareBattle() {
    const aircraft = battleSession.mode === 'solo' ? soloAircraft : this.user.aircraftStats;
    this.playerAttack = aircraft.attack;
    this.aircraftBaseHP = this.hp = this.playerHP = aircraft.hp;
  }
  shieldState: boolean = false;
  panelStates: {
    pass: boolean;
    over: boolean;
    sign: boolean;
    rank: boolean;
    upgrade: boolean;
  } = {
    pass: false,
    over: false,
    sign: false,
    rank: false,
    upgrade: false,
  };
  additions: {
    Acceleration: boolean;
    Shots: boolean;
    LaserBullet: boolean;
  } = {
    Acceleration: false,
    Shots: false,
    LaserBullet: false,
  };
  get heroBulletStatus(): bulletStatus {
    if (this.additions.LaserBullet) {
      return {
        code: 2,
        type: bullets[2] as bullet,
      };
    }
    if (this.additions.Shots) {
      return {
        code: 1,
        type: bullets[1] as bullet,
      };
    }
    return {
      code: 0,
      type: bullets[0] as bullet,
    };
  }
  bombCount: number = 0;
  shieldCount: number = 0;

  safeArea: SafeAreaModel = new SafeAreaModel();

  reset() {
    $.state.mode = 'integral';
    this.score = 0;
    this.bombCount = 0;
    this.shieldCount = 0;
    this.shieldState = false;
    this.additions = {
      Acceleration: false,
      Shots: false,
      LaserBullet: false,
    };
  }

  get doubleAttack(): boolean {
    return this.additions.Acceleration;
  }
}
