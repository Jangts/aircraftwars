import { collisionGroup } from '../../runtime/collisions';
import { ui } from '../../runtime/ui';
import { enableCollisions } from '../../runtime/collisions';
import * as cc from 'cc';
import * as $ from '../../util/global';

const { ccclass, property } = cc._decorator;

@ccclass('Parachute')
export default class Parachute extends cc.Component {
  type: string;
  speedMax: number = 0;
  speedMin: number = 0;
  speed: number;

  onLoad() {
    // 速度随机[speedMax, speedMin]
    this.speed = Math.random() * (this.speedMax - this.speedMin + 1) + this.speedMin;

    enableCollisions(this.node);
  }

  //碰撞检测
  onCollisionEnter(other, self) {
    $.helper.audioManager.play('ResourceReceived');
    if (collisionGroup(other.node) === 'Aircraft') {
      $.ctx.parachutes.destroyParachute(this.node);
    }
  }

  // called every frame, uncomment this function to activate update callback
  update(dt) {
    this.node.y -= dt * this.speed;
    //出屏幕后
    if (this.node.y < (ui(this.node.parent).height + ui(this.node).height) / -2) {
      $.ctx.parachutes.destroyParachute(this.node);
    }
  }
}
