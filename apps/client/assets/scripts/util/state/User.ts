import { gameSession } from '../../runtime/oauth';
import * as $ from '../global';
import Model from '../../baseclasses/Model';
declare const window: Window & { api: any; wx: any };

const formattedUserSignedState: any = [0, 2, 2, 2, 2, 2, 2];

// 用户token
let token: string = '';
let userAircraftLevel: number = 1;

export default class User extends Model {
  // 是否已登录
  // logined: boolean = true;
  logined: boolean = false;

  // UID
  uid: number;
  aircraftStats = { attack: 5, hp: 100 };

  // 用户金币
  coinAmount: coinAmount = {
    token: 0,
    gold: 0,
  };

  // 服务端价格配置
  priceconfigs: actions = {
    actions: {
      buy_continue: -30,
    },
  };

  set token(value: string) {
    gameSession.save(value);
  }
  get token() {
    return gameSession.token;
  }

  set lastID(value) {
    $.helper.store('last-uid', String(value));
  }

  get lastID() {
    return this.uid || Number($.helper.restore('last-uid'));
  }

  // 签到信息
  set userSingedState(state: IUserSignedState & signedStateValue[]) {
    // formattedUserSignedState.length = 0;
    const { continuous, signed } = state as IUserSignedState;
    for (let i = 0; i < 7; i++) {
      if (i < continuous) {
        formattedUserSignedState[i] = 1;
      } else if (i === continuous) {
        formattedUserSignedState[i] = signed ? 2 : 0;
      } else {
        formattedUserSignedState[i] = 2;
      }
    }
    // formattedUserSignedState.origin = state;
    // console.log('formattedUserSignedState:', formattedUserSignedState, state);
  }

  get userSingedState(): IUserSignedState & signedStateValue[] {
    return formattedUserSignedState;
    // return [1, 1, 0, 2, 2, 2, 2];
  }

  set originAircraftLevel(level: number) {
    userAircraftLevel = Number(level);
  }

  get originAircraftLevel() {
    return userAircraftLevel;
  }

  set userAircraftLevel(level: number) {
    userAircraftLevel = Number(level);
    // console.log('originAircraftLevel:', userAircraftLevel);
  }

  get userAircraftLevel(): number {
    const length = Object.keys($.configs.aircrafts).length;
    // console.log('aircraft num:', length);
    if (userAircraftLevel < length) {
      return userAircraftLevel;
    }
    return length;
  }

  submitted: boolean = false;
  getAccessTokenTime: number = 0;

  async login(interactive = true) {
    if (this.submitted) return false;
    this.submitted = true;
    try {
      const token = await gameSession.restoreOrStart(interactive);
      if (!token) return false;
      const resp: any = await $.http.post('/api/login', {});
      if (resp.code !== 200) {
        this.logined = false;
        return false;
      }
      for (const [key, value] of Object.entries(resp.data)) {
        if (key === 'actions') this.priceconfigs = value as actions;
        else if (key !== 'token') this[key] = value;
      }
      this.logined = true;
      this.lastID = this.uid;
      $.helper.unmask();
      $.sb.emit('amount-change');
      return true;
    } catch (error) {
      console.error('login_failed', error);
      this.logined = false;
      $.helper.alert('登录未完成，请稍后再试');
      return false;
    } finally {
      this.submitted = false;
    }
  }

  async signIn(type: singInType = 'SignOnly') {
    try {
      const resp: any = await $.http.post($.configs.server[$.configs.testevn] + 'api/sign', {
        type,
      });
      // console.log('签到信息:', resp);
      if (resp.code === 200) {
        // $.user.userSingedState = resp.data;
        // console.log(resp.data.amount);
        if (resp.data && resp.data.amount) {
          $.user.coinAmount.gold += resp.data.amount;
          // $.user.coinAmount.token += resp.data.amount.token;
          $.sb.emit('amount-change');
          if (type === 'SignOnly') {
            $.msg('c011', resp.data.amount);
          } else {
            $.msg('c012', resp.data.amount);
          }
        } else {
          if (type === 'ShareOnly') {
            $.msg('c013', resp.data.award);
          } else {
            $.msg('c014');
          }
        }
        return true;
      } else if (resp.code === 401) {
        $.user.logined = false;
        $.msg('c016');
        $.ctx.hall.login();
      } else {
        // console.log('签到错误:', resp.msg);
        $.msg('r' + resp.code);
        return false;
      }
    } catch (error) {
      // console.log('签到错误:', error);
      $.msg('c015');
      $.helper.mask();
      return false;
    }
  }

  async updateSignInState() {
    if (this.logined) {
      try {
        const resp: any = await $.http.get($.configs.server[$.configs.testevn] + 'api/sign');
        // console.log('签到信息:', resp);
        if (resp.code === 200) {
          this.userSingedState = resp.data.userSingedState;
          this.userSingedState.sharedState = resp.data.userSingedState.sharedState;
          return true;
        }
        return false;
      } catch (error) {
        // console.log('updateSignInState:', error);
        return false;
      }
    } else {
      return false;
    }
  }

  async updateBanlance() {
    try {
      const resp: any = await $.http.post($.configs.server[$.configs.testevn] + 'api/balance', {});
      if (resp.code === 200) {
        // const diff = resp.data.coinAmount.gold - $.user.coinAmount.gold;
        const diff = resp.data.coinAmount.gold - $.user.coinAmount.gold;
        const coin = resp.data.coinAmount.token - $.user.coinAmount.token;
        $.user.coinAmount = resp.data.coinAmount;
        $.sb.emit('amount-change');
        return $.msg.raw('c008', diff, coin);
      } else if (resp.code === 401) {
        $.user.logined = false;
        $.msg('c016');
        $.ctx.hall.login();
      } else {
        $.msg('c005');
        return '';
      }
    } catch (error) {
      $.user.logined = false;
      $.helper.mask();
    }
  }
}
