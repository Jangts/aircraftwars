import { ui } from '../../runtime/ui';
import * as cc from 'cc';
import * as $ from '../../util/global';
import PrefabsController from '../../baseclasses/PrefabsController';

const { ccclass, property } = cc._decorator;
let timeout: any = null;

@ccclass('FormationAirSpace')
export default class FormationAirSpace extends PrefabsController {
  @property(cc.Node)
  hpBar: cc.Node = null;

  @property(cc.Label)
  hpLabel: cc.Label = null;

  @property(cc.Node)
  hero: cc.Node = null;

  @property(cc.Node)
  aircraftPlaceholder: cc.Node = null;

  @property(cc.Node)
  shield: cc.Node = null;

  @property(cc.Node)
  wings: cc.Node = null;

  // shieldPool: cc.NodePool = null;
  aircraft: cc.Node = null;
  config: IAircraftConfig;
  aircraftResetPosition: cc.Vec3;
  aircraftStartPosition: cc.Vec3;
  fingerStartPosition: cc.Vec3;

  private _touchID = null;

  onLoad() {
    $.ctx.formation = this;

    $.sb.on('pause', this.onPause, this);
    $.sb.on('resume', this.onResume, this);
    $.sb.on('pass', this.onPass, this);
    $.sb.on('continue', this.onContinue, this);
    $.sb.on('suspend', this.onSuspend, this);
    $.sb.on('revive', this.onRevive, this);
    $.sb.on('user-aircraft-level-change', this.dispatchFighterAircraft, this);
    $.sb.on('start', this.dispatchFighterAircraft, this);

    this.hpBar.active = true;
    this.node.active = true;

    this.config = $.configs.aircrafts[$.user.userAircraftLevel];
    this.config.hp = $.state.hp;

    // 计算血条
    ui(this.hpBar).width = $.configs.cocosConst.hpbarWidths.PlayerAir;
    this.hpLabel.string = `${this.config.hp}/${this.config.hp}`;

    // 隐藏盾牌和翅膀
    this.shield.active = false;
    this.wings.active = false;
  }

  dispatchFighterAircraft() {
    this.aircraftPlaceholder.removeAllChildren();
    this.aircraft = cc.instantiate(
      $.ctx.prefabs.AircraftPrefabs[Number($.user.userAircraftLevel) - 1],
    );
    this.aircraftPlaceholder.addChild(this.aircraft);

    this.aircraftStartPosition = this.aircraftResetPosition = this.hero.getPosition();

    // 监听拖动事件
    this.removeDragListener();
    this.listenDrag();
  }

  addWings() {
    this.wings.active = true;
  }

  removeWings() {
    this.wings.active = false;
  }

  sheldLifeRest: number = 0;

  addShield(duration: number = 0) {
    this.sheldLifeRest = (duration || $.configs.additions['Shield'].life) * $.configs.frameRate;
    this.shield.active = true;
    $.state.shieldState = true;
  }

  removeShield() {
    this.shield.active = false;
    $.state.shieldState = false;
  }

  addHP(value) {
    const hp = $.state.playerHP + value;
    if (hp > $.state.hp) {
      $.state.playerHP = $.state.hp;
    } else {
      $.state.playerHP = hp;
    }
    this.updateHP();
  }

  updateHP() {
    // const total = this.config.hp;
    const total = $.state.hp;
    const rest = $.state.playerHP;
    if (rest > 0) {
      ui(this.hpBar).width = (rest / total) * $.configs.cocosConst.hpbarWidths.PlayerAir;
    }
    this.hpLabel.string = `${rest}/${total}`;
  }

  // 添加拖动监听
  listenDrag() {
    this.node.on(cc.Node.EventType.TOUCH_START, this.onHandleNodeStart, this, true);
    (this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onHandleNodeMove, this), true);
    this.node.on(cc.Node.EventType.TOUCH_END, this.onHandleNodeEnd, this, true);
    this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.onHandleNodeEnd, this, true);
    this._touchID = null;
  }

  // 去掉拖动监听
  removeDragListener() {
    this.node.off(cc.Node.EventType.TOUCH_START, this.onHandleNodeStart, this, true);
    this.node.off(cc.Node.EventType.TOUCH_MOVE, this.onHandleNodeMove, this, true);
    this.node.off(cc.Node.EventType.TOUCH_END, this.onHandleNodeEnd, this, true);
    this.node.off(cc.Node.EventType.TOUCH_CANCEL, this.onHandleNodeEnd, this, true);
    this._touchID = null;
  }

  onPause() {
    this.removeDragListener();
    this.hpBar.parent.active = false;
  }

  onResume() {
    this.listenDrag();
    this.hpBar.parent.active = true;
  }

  onPass(diff) {
    if (diff) {
      this.addHP(diff);
    }
  }

  onContinue() {
    if ($.state.mode === 'integral') {
      this.addShield(2);
    }
  }

  onRevive() {
    this.hpBar.active = true;
    this.node.active = true;
    this.aircraftStartPosition = this.aircraftResetPosition;
    $.state.playerHP = $.state.hp;
    this.updateHP();
    this.hero.setPosition(this.aircraftStartPosition);
    this.hero.active = true;
    this.listenDrag();
    this.hpBar.parent.active = true;
    let anim = this.aircraft.getComponent(cc.Animation);
    let animName = 'Flying' + $.user.userAircraftLevel;
    anim.play(animName);
  }

  onHandleNodeStart(event: cc.Touch & any) {
    // console.log('_touchStart > _touchID:', this._touchID);
    if (this._touchID === null) {
      this._touchID = event.getID();
      this.fingerStartPosition = event.getLocation();
    } else {
      event.stopPropagation();
    }
  }

  onHandleNodeMove(event: cc.Touch & any) {
    if (this._touchID === event.getID()) {
      if (this.fingerStartPosition) {
        const fingerPosition = event.getLocation();
        const move = {
          X: fingerPosition.x - this.fingerStartPosition.x,
          Y: fingerPosition.y - this.fingerStartPosition.y,
        };

        const position = {
          x: this.aircraftStartPosition.x + move.X,
          y: this.aircraftStartPosition.y + move.Y,
          z: this.hero.position.z,
        };
        this.checkHeroPosition(position as cc.Vec3);
        this.hero.setPosition(position as cc.Vec3);

        this.fingerStartPosition = fingerPosition;
        this.aircraftStartPosition = this.hero.getPosition();
      } else {
        this.fingerStartPosition = event.getLocation();
      }
    } else {
      event.stopPropagation();
    }
  }

  onHandleNodeEnd(event: cc.Touch & any) {
    // console.log('_touchEnd > _touchID:', this._touchID, event.simulate);
    if (this._touchID === event.getID()) {
      if (!event.simulate) {
        this._touchID = null;
      }
    } else {
      event.stopPropagation();
    }
  }

  checkHeroPosition(position: cc.Vec3) {
    const stageSize = ui(this.node).contentSize;
    // console.log(stageSize);

    if (position.x > stageSize.width / 2) {
      position.x = stageSize.width / 2;
    }

    if (position.x < -stageSize.width / 2) {
      position.x = -stageSize.width / 2;
    }

    if (position.y > stageSize.height / 2) {
      position.y = stageSize.height / 2;
    }

    if (position.y < -stageSize.height / 2) {
      position.y = -stageSize.height / 2;
    }
  }

  onHandleDestroy() {
    // 暂停正在运行的场景，该暂停只会停止游戏逻辑执行，但是不会停止渲染和 UI 响应
    this.removeDragListener();
    this.hero.active = false;
  }

  onSuspend() {
    this.hpBar.active = false;
    this.node.active = false;
  }

  update(dt) {
    // console.log(dt);
    // console.log(this.sheldLifeRest, '/', this._lifeLength)
    if (this.node.active) {
      if ($.state.shieldState) {
        // console.log($.state.shieldState);
        if (this.sheldLifeRest > 0) {
          this.sheldLifeRest--;
        } else {
          this.removeShield();
        }
      }
    }
  }
}
