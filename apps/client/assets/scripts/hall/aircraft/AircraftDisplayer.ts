import * as cc from 'cc';
import * as $ from '../../util/global';

const { ccclass, property } = cc._decorator;

@ccclass('AircraftDisplayer')
export default class AircraftDisplayer extends cc.Component {
  @property(cc.Sprite)
  currentAircraft: cc.Sprite = null;

  currentAircraftIndex: number = 0;
  animation: cc.Animation = null;

  @property(cc.Label)
  loggingLabel: cc.Label = null;

  onLoad() {
    if ($.user.logined) {
      this.onUserLoginSucceed();
    } else {
      this.loggingLabel.node.active = true;
      this.currentAircraft.node.active = false;
    }
    this.animation = this.currentAircraft.node.getComponent(cc.Animation);
  }

  onUserLogining() {
    this.loggingLabel.node.active = true;
    this.loggingLabel.string = 'Logining';
  }

  onFetchingAirInfo() {
    this.loggingLabel.node.active = true;
    this.loggingLabel.string = 'Fetching Aircraft Infomation';
  }

  onUserLoginSucceed() {
    this.loggingLabel.node.active = false;
  }

  onUserLoginFailed() {
    this.loggingLabel.node.active = true;
    this.loggingLabel.string = 'Login Failed';
  }

  onFetchAircraftInfoFailed() {
    this.loggingLabel.node.active = true;
    this.loggingLabel.string = 'Fetch Aircraft Information Failed';
  }

  switchAircraft() {
    // console.log($.user.userAircraftLevel);
    this.currentAircraft.node.active = true;
    this.animation.play('Flying' + $.user.userAircraftLevel);
    // console.log('Flying' + $.user.userAircraftLevel);
  }
}
