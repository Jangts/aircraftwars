import { collisionGroup } from '../../runtime/collisions';
import { ui } from '../../runtime/ui';
import * as cc from 'cc';
import * as $ from '../../util/global';
import Enemy from './Enemy';
// import EnemiesAirSpace from './EnemiesAirSpace';

const { ccclass, property } = cc._decorator;

@ccclass('Boss')
export default class Boss extends Enemy {
  t: number = 0;

  onBeforeLoad() {
    $.ctx.boss = this;

    $.sb.on('revive', this.onRevive, this);

    super.startConstruct(this.node);
    super.startConstruct(this.node);
  }

  update(dt) {
    // console.log(this.node.y, this.node.parent.height);
    this.node.x =
      ((ui(this.node.parent).width - ui(this.node).width) / 2) * Math.sin((this.t / 60) * Math.PI);
    // 高于某一高度，持续下降
    if (this.node.y > ui(this.node.parent).height / 2 - ui(this.node).height + 100) {
      this.node.y -= dt * this.speed;
    }

    // this.t += (Math.random() * Math.PI / 2);
    this.t++;
  }

  //碰撞检测
  onCollisionEnter(other, self) {
    // console.log('撞', this.explodeState);
    if (!$.state.panelStates.pass && !$.state.panelStates.over && !$.state.pauseState) {
      if (this.explodeState === 0) {
        if (this.node.y < ui(this.node.parent).height / 2) {
          let attack = $.state.playerAttack;
          if (collisionGroup(other.node) === 'Bullet') {
            // console.log('onCollisionEnter', this.restHP, this.hp);
            this.restHP -= attack;
            if ($.state.doubleAttack) {
              this.restHP -= attack;
            }
          } else if (collisionGroup(other.node) === 'Laser') {
            // console.log('onCollisionEnter', this.restHP, this.hp);
            this.restHP -= attack;
          } else if (collisionGroup(other.node) === 'Aircraft') {
            this.restHP -= attack + 5;
          }

          this.beforeUpdateHP();
        }
      }
    }
  }

  onHandleDestroy() {
    // Demo中零时使用，后续要使用对象池，参考bullet
    // console.log('消失', this.explodeState);
    $.ctx.enemies.destroyBoss();
    $.helper.vibrate();
    $.sb.exec('pass');
  }

  startShoot() {
    //$.ctx.bullets.boss.generateBullet(this.node, this.bulletType, this.bulletPositions);
    //$.ctx.bullets.boss.generateBullet(this.node, 'LargeEnemyMainBullet', [0]);
  }

  onRevive() {
    if ($.state.mode === 'pass' && this.restHP <= 0) {
      $.sb.exec('pass');
    }
  }
}
