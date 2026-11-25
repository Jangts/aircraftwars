import { battleSession } from '../../runtime/battle-session';
import * as cc from 'cc';
import * as $ from '../../util/global';
import MyButton from '../../common/MyButton';
// import GoldenGameCurrencyArea from './GoldenGameCurrencyArea';

const { ccclass, property } = cc._decorator;

@ccclass('PassInterface')
export default class PassInterface extends cc.Component {
  @property(cc.Label)
  goldAwardAmountLabel: cc.Label = null;

  // @property(cc.Label)
  // goldAwardArea: GoldenGameCurrencyArea = null;

  @property(cc.Label)
  tokenAwardAmountLabel: cc.Label = null;

  @property(MyButton)
  receiveDoubleButton: MyButton = null;

  @property(MyButton)
  receiveButton: MyButton = null;

  submitted: boolean = false;

  onEnable() {
    $.helper.audioManager.play('Achieve');
    $.ctx.formation.removeDragListener();
    $.ctx.formation.hpBar.parent.active = false;

    this.receiveDoubleButton.clickable = true;
    this.receiveButton.clickable = true;
    // console.log($.ctx.tops.goldenCurrencyArea, $.ctx.tops.goldenCurrencyArea.goldNum);
    this.goldAwardAmountLabel.string = '+ ' + $.ctx.tops.goldenCurrencyArea.goldNum.toString();
    this.tokenAwardAmountLabel.string = '+ ' + $.ctx.tops.goldenCurrencyArea.coinNum.toString();
    this.submitted = false;

    $.helper.setOnShareCallback(this.onShared, this);
  }

  async onGetMoreButtonClick() {
    if (await $.helper.share()) {
      console.log('通过分享双倍回调');
      $.helper.resetOnShareCallback();
      this.onShared();
    }
  }

  async onShared() {
    console.log('通过分享提交');
    if (await this.saveAccountInfo(true)) {
      $.ctx.tops.goldenCurrencyArea.reset(Math.floor(12 * Math.random()));
      $.sb.exec('continue');
    }
  }

  async onReceiveButtonClick() {
    if (await this.saveAccountInfo()) {
      $.ctx.tops.goldenCurrencyArea.reset(Math.floor(8 * Math.random()));
      $.sb.exec('continue');
    }
  }

  // 获取奖励
  async saveAccountInfo(double: boolean = false) {
    //if ($.user.logined) {
    $.helper.audioManager.play('ButtonClick');
    this.receiveDoubleButton.clickable = false;
    this.receiveButton.clickable = false;
    $.helper.resetOnShareCallback();
    const times = double ? 2 : 1;
    let param = {
      token: $.ctx.tops.goldenCurrencyArea.coinNum * times,
      gold: $.ctx.tops.goldenCurrencyArea.goldNum * times,
      score: Math.floor($.state.score),
      ...(await battleSession.identity($.state.level)),
    };
    return await this.setAccountInfo(param);
    //}
  }

  async setAccountInfo(param) {
    try {
      // console.log('param: ', param);
      const resp: any = await $.http.post(
        $.configs.server[$.configs.testevn] + 'api/setaccountinfo',
        param,
      );
      // console.log('setaccountinfo 响应信息:', resp);
      if (resp.code === 200) {
        $.user.coinAmount = resp.data.coinAmount;
        $.sb.emit('amount-change');
        // console.log('setaccountinfo data:', resp.data);
        if (resp.data && resp.data.award) {
          $.msg('c004', resp.data.award);
        }
        return true;
      } else if (resp.code === 401) {
        $.user.logined = false;
        if (await $.user.login()) {
          return await this.setAccountInfo(param);
        } else {
          $.msg('r' + resp.code);
          $.sb.exec('exit');
          return false;
        }
      } else {
        $.msg('r' + resp.code);
        this.onEnable();
        return false;
      }
    } catch (error) {
      // console.log('setAccountInfo请求错误:', error);
      // this.onEnable();
      $.user.logined = false;
      $.helper.mask();
      return false;
    }
  }

  onDisable() {
    $.helper.resetOnShareCallback();
  }

  onDestroy() {
    $.helper.resetOnShareCallback();
  }
}
