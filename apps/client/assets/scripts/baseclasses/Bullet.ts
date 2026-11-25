import { collisionGroup } from '../runtime/collisions';
import { ui } from '../runtime/ui';
import { enableCollisions } from '../runtime/collisions';
import * as cc from 'cc';
import * as $ from '../util/global';

const { ccclass } = cc._decorator;

@ccclass('Bullet')
export default class Bullet extends cc.Component {
  type: string;

  group: string;

  speed: number = 1500;

  angle: number = 0;

  onLoad() {
    enableCollisions(this.node);
  }

  //碰撞检测
  onCollisionEnter(other, self) {
    // console.log(self.node.name);
    if (
      self.node.name === 'LargeEnemyMainBullet' ||
      self.node.name === 'InfiniteBullet' ||
      self.node.name === 'FiniteBullet'
    )
      return;
    $.ctx.bullets[this.group].destroyBullet(self.node);
  }

  //碰撞检测
  onCollisionStay(other, self) {
    // console.log(self.node.name);
    if (collisionGroup(other.node) === 'Laser') {
      $.ctx.bullets[this.group].destroyBullet(self.node);
    }
  }

  // isRightSide: boolean = false;
  t: number = 0;
  // called every frame, uncomment this function to activate update callback
  update(dt) {
    // console.log(dt, this.speed);
    if (this.angle) {
      this.node.x += dt * this.speed * Math.tan(this.angle);
    } else if ($.state.mode === 'pass' && this.node.name === 'LargeEnemyBullet') {
      // console.log('我是boss');
      this.node.x =
        ((ui(this.node.parent).width - ui(this.node).width) / 2) *
        Math.sin((this.t / 120) * Math.PI);
      // 高于某一高度，持续下降
      if (this.t > 0) {
        this.t++;
      } else {
        this.t--;
      }
    }

    this.node.y += dt * this.speed;
    if (
      this.node.x > ui(this.node.parent).width / 2 + ui(this.node).width ||
      this.node.x < -ui(this.node.parent).width / 2 - ui(this.node).width
    ) {
      // if ($.state.mode === 'pass') {
      //     // console.log('我是boss');
      // }
      // else {
      //     $.ctx.bullets[this.group].destroyBullet(this.node);
      // }
      $.ctx.bullets[this.group].destroyBullet(this.node);
    } else if (
      this.node.y > ui(this.node.parent).height / 2 + ui(this.node).height ||
      this.node.y < -ui(this.node.parent).height / 2 - ui(this.node).height
    ) {
      $.ctx.bullets[this.group].destroyBullet(this.node);
    }
  }
}
