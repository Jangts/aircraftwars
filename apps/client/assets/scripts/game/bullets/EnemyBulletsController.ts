import { collisionGroup } from '../../runtime/collisions';
import { ui } from '../../runtime/ui';
import Bullet from '../../baseclasses/Bullet';
import * as cc from 'cc';
import * as $ from '../../util/global';
import BulletsController from '../../baseclasses/BulletsController';

const { ccclass, property } = cc._decorator;

@ccclass('EnemyBulletsController')
export default class EnemyBulletsController extends BulletsController {
  onLoad() {
    // console.log('onEnemyBulletsControllerLoad');
    $.ctx.bullets.enemy = this;
    $.ctx.bullets.boss = this;

    $.sb.on('continue', this.onContinue, this);
  }

  // onDestroy() {
  //     console.log('onEnemyBulletsControllerDestroy');
  // }

  // onEnable() {
  //     console.log('onEnemyBulletsControllerLoad');
  // }

  // onDisable() {
  //     console.log('onEnemyBulletsControllerDisable');
  // }

  onContinue() {
    this.clearBullets();
  }

  generateBullet(aircraft, type, positions) {
    // console.log(aircraft, type, positions);
    const pool = $.ctx.pools.bulletPools[type];
    const prefab = $.ctx.prefabs.BulletPrefabs[$.configs.bullets[type]];
    // console.log(prefab);
    // console.log('generateBullet:', pool.size(), positions.length);
    if (pool.size() > 1) {
      for (let i = 0; i < positions.length; i++) {
        const node = $.helper.generateNode(pool, prefab);
        const pos = this.getBulletPosition(aircraft, positions[i]);
        node.setPosition(pos);
        if ($.state.mode === 'pass' && node.name === 'LargeEnemyBullet') {
          const bullet = node.getComponent(Bullet);
          const y = (pos.x / (ui(this.node).width - ui(node).width)) * 2;
          const x = Math.asin(y);
          bullet.t = Math.floor((x / Math.PI + i) * 120);
          // console.log(bullet.t);
          if (i) {
            bullet.t = bullet.t * -1;
          }
        }
        // console.log(node);
        if (node.parent !== this.node) {
          this.node.addChild(node);
        }
      }
    } else {
    }
  }

  // 获取子弹位置
  getBulletPosition(aircraft, position: number) {
    // const aircraft = $.ctx.formation.hero;
    const base = aircraft.getPosition();
    // console.log(position, aircraft.name, aircraft);
    if (aircraft.name === 'LargeAircraft' && position === 0) {
      return cc.v3(base.x + position * 1.4, base.y - ui(aircraft).height / 2);
    }
    return cc.v3(base.x + position * 1.4, base.y - 15);
  }

  clearBullets() {
    if (this.node) {
      const nodes = new Array(...this.node.children);
      // console.log(nodes);
      for (let i = 0; i < nodes.length; i++) {
        if (collisionGroup(nodes[i]) === 'EnemyBullet') {
          this.destroyBullet(nodes[i]);
        }
      }
    }
  }
}
