import { battleSession } from '../runtime/battle-session';
import * as cc from 'cc';
import * as $ from '../util/global';
import Senses from '../baseclasses/Senses';

const { ccclass, property } = cc._decorator;

@ccclass('GameCanvas')
export default class GameCanvas extends Senses {
  enemiesAirSpace: any;

  @property(cc.Prefab)
  PrefabsMapPrefab: cc.Prefab = null;

  onLoad() {
    $.ctx.game = this;

    $.state.safeArea.resize(this.node);

    cc.director.pause();
    cc.director.resume();
    $.helper.initSceneCrossedNode(this);
  }

  async onEnable() {
    try {
      await battleSession.start();
      if (!this.isValid) return;
      $.state.prepareBattle();
      $.ctx.tops.showCurrencies(battleSession.mode === 'online');
      $.sb.exec('start');
    } catch (error) {
      console.error('battle_start_failed', error);
      $.helper.alert('战斗未能开始，请返回大厅重试');
    }
  }
}
