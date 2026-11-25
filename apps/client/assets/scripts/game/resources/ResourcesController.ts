import * as cc from 'cc';
import * as $ from '../../util/global';
import GameCanvas from '../GameCanvas';

const { ccclass, property } = cc._decorator;

@ccclass('ResourcesController')
export default class ResourcesController extends cc.Component {
  ctx: GameCanvas = null;

  @property(cc.Label)
  shieldCountLable: cc.Label = null;

  @property(cc.Label)
  bombCountLable: cc.Label = null;

  @property(cc.Button)
  useShieldButton: cc.Button = null;

  @property(cc.Button)
  useBombButton: cc.Button = null;

  onLoad() {
    // console.log('Loaded ResourcesController:', this);
    $.ctx.resources = this;

    $.sb.on('start', this.initStatus, this);
    $.sb.on('mode-change', this.onModeSwitch, this);
    $.sb.on('suspend', this.onSuspend, this);
    $.sb.on('continue', this.onContinue, this);
    $.sb.on('over', this.onOver, this);
  }

  initStatus() {
    // console.log('ResourcesController Context:', this, $.ctx.resources);
    if (this.node) {
      this.shieldCountLable.string = String($.state.shieldCount);
      this.bombCountLable.string = String($.state.bombCount);
    }
  }

  receiveBomb() {
    if ($.state.bombCount < 99) {
      this.bombCountLable.string = String(++$.state.bombCount);
    }
  }

  receiveShield() {
    if ($.state.shieldCount < 99) {
      this.shieldCountLable.string = String(++$.state.shieldCount);
    }
  }

  // receiveMedicalPackage() {
  //     $.ctx.formation.addHP($.configs.play.medicationRecovery.hp);
  // }

  // 双倍奖励金币
  receiveAcceleration() {
    $.ctx.additions.append('Acceleration');
    $.state.additions.Acceleration = true;
    this.receiveShots();
  }

  receiveShots() {
    $.ctx.additions.append('Shots');
    // if($.state.heroBulletStatus.code === 0){
    //     $.state.updateBulletStatus('Shots');
    // }
    $.state.additions.Shots = true;
  }

  receiveLaserBullet() {
    $.ctx.additions.append('LaserBullet');
    $.state.additions.LaserBullet = true;
    // $.state.updateBulletStatus('LaserBullet');
  }

  useShield() {
    if ($.state.shieldCount > 0) {
      this.shieldCountLable.string = String(--$.state.shieldCount);
      // this.ctx.additionsController.append('Shield');
      $.ctx.formation.addShield();
    }
  }

  useBomb() {
    if ($.state.bombCount > 0) {
      this.bombCountLable.string = String(--$.state.bombCount);
      $.helper.audioManager.play('TNTBomb');
      $.helper.destroyEnemiesAndTheirBullets();
    }
  }

  onModeSwitch() {
    this.node.active = false;
  }

  onContinue() {
    if ($.state.mode === 'integral') {
      this.node.active = true;
    }
  }

  onSuspend() {
    this.node.active = false;
  }

  onOver() {
    console.log('on rc Exit');
    // 暂时不需要
    // $.state.shieldCount = 0;
    // $.state.bombCount = 0;
    // this.initStatus();
  }
}
