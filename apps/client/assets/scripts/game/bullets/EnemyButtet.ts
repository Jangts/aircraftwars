import { enableCollisions } from '../../runtime/collisions';
import * as cc from 'cc';
import * as $ from '../../util/global';
import Bullet from '../../baseclasses/Bullet';

const { ccclass, property } = cc._decorator;

@ccclass('EnemyButtet')
export default class EnemyButtet extends Bullet {
  onLoad() {
    const { speedMax, speedMin } = $.configs.enemyBullet;
    // console.log(this.node.name);
    if (this.node.name === 'LargeEnemyBullet' || this.node.name === 'BossShotBullet') {
      this.speed = -(Math.random() * (speedMax - speedMin + 1) + speedMin);
    } else {
      if ($.state.level > 33) {
        this.speed = -speedMin * 3;
      } else {
        this.speed = -speedMin - (speedMin * ($.state.level - 1)) / 16;
      }
    }

    enableCollisions(this.node);
  }
}
