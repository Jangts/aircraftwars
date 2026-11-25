import AircraftDisplayer from './AircraftDisplayer';
import * as cc from 'cc';
import * as $ from '../../util/global';

const { ccclass, property } = cc._decorator;

@ccclass('UpgradeInfomationPanel')
export default class UpgradeInfomationPanel extends cc.Component {
  @property(cc.Label)
  attackTypeLabel: cc.Label = null;
  @property(cc.Label)
  bloodTypeLabel: cc.Label = null;
  @property(cc.Label)
  attackLabel: cc.Label = null;
  @property(cc.Label)
  bloodLabel: cc.Label = null;

  // 封装战机属性
  private initLabelString(data: any) {
    const attack = data.attack;
    const blood = data.blood;
    this.attackTypeLabel.string = $.msg.raw('c019', data.attack_level, attack);
    this.bloodTypeLabel.string = $.msg.raw('c020', data.blood_level, blood);
    this.attackLabel.string = data.upgrade_attack_coin;
    this.bloodLabel.string = data.upgrade_blood_coin;
    let playerAttack = attack;
    let playerHP = blood;
    $.user.userAircraftLevel = data.aircraft_level;
    $.sb.emit('user-aircraft-level-change');
    $.state.playerAttack = playerAttack;
    $.configs.aircrafts[$.user.userAircraftLevel].hp = $.state.hp = $.state.playerHP = playerHP;
    const aircraftDisplayer = cc.find('Canvas/AircraftDisplayer').getComponent(AircraftDisplayer);
    aircraftDisplayer.switchAircraft();
    // $.state.updateInitStatus();
  }

  // 获取飞机属性信息
  async getAircraftInfo() {
    // console.log('getAircraftInfo ', $.user.logined);
    //if ($.user.logined) {
    $.helper.audioManager.play('ButtonClick');
    try {
      const resp: any = await $.http.post(
        $.configs.server[$.configs.testevn] + 'api/aircraft_info',
        {},
      );
      // console.log('响应信息:', resp);
      if (resp.code === 200) {
        this.initLabelString(resp.data[0]);
        return true;
      } else if (resp.code === 401) {
        $.user.logined = false;
        $.msg('c016');
        $.ctx.hall.login();
      } else {
        $.msg('r' + resp.code);
        return false;
      }
    } catch (error) {
      // console.log('请求错误:', error);
      // return false;
      $.user.logined = false;
      $.helper.mask();
    }
    //}
  }

  // 飞机升级
  async saveUpgradeAircraft(event: any, customEventData: string) {
    // console.log('saveUpgradeAircraft ', event);
    //if ($.user.logined) {
    let button = event.target.getComponent(cc.Button);
    button.interactable = false;
    $.helper.audioManager.play('ButtonClick');
    try {
      const resp: any = await $.http.post(
        $.configs.server[$.configs.testevn] + 'api/upgrade_aircraft',
        {
          attribute_type: customEventData,
          aircraft_type: 1,
        },
      );
      button.interactable = true;
      // console.log('upgrade_aircraft响应信息: ', resp);
      if (resp.code === 200) {
        // console.log(resp.data);
        $.msg('c018');
        $.user.updateBanlance();
        this.initLabelString(resp.data);
      } else if (resp.code === 401) {
        $.user.logined = false;
        $.msg('c016');
        $.ctx.hall.login();
      } else {
        $.msg('r' + resp.code);
      }
    } catch (error) {
      button.interactable = true;
      // console.log('升级请求错误:', error);
      $.user.logined = false;
      $.helper.mask();
    }
  }
}
