import * as cc from 'cc';
import * as $ from '../../util/global';
// import HeroBullet from './HeroBullet';
import BulletsController from '../../baseclasses/BulletsController';
import Bullet from '../../baseclasses/Bullet';

const { ccclass, property } = cc._decorator;

@ccclass('HeroBulletsController')
export default class HeroBulletsController extends BulletsController {
  // pools: {[type: string]: cc.NodePool} = {}

  callbacks: { [type: string]: Function } = {};

  onLoad() {
    $.ctx.bullets.player = this;

    $.sb.on('start', this.startAction, this);

    $.ctx.pools.bulletPools = {};

    for (let i = 0; i < $.configs.bulletModels.length; i++) {
      const model = $.configs.bulletModels[i];
      const pool = new cc.NodePool();
      const prefab = $.ctx.prefabs.BulletPrefabs[$.configs.bullets[model.name]];
      if (prefab) {
        for (let i = 0; i < model.poolAmount; i++) {
          const node = cc.instantiate(prefab);
          const component = node.getComponent(Bullet);
          // component.ctx = this;
          component.type = model.name;
          component.group = model.belongs;
          component.speed = model.speed;

          pool.put(node);
        }
      }
      $.ctx.pools.bulletPools[model.name] = pool;
    }
    // console.log($.ctx.pools.bulletPools);
  }

  // 发射子弹，定时器
  startAction() {
    this.schedule(this.startShoot, $.configs.aircrafts[$.user.userAircraftLevel].bulletRate);
  }

  pauseAction() {
    this.unschedule(this.startShoot);
  }

  startShoot() {
    // if ($.state.mode === 'pass') {
    //     return;
    // }
    $.helper.audioManager.play('BulletShoot');

    const aircraftConfig = $.configs.aircrafts[$.user.userAircraftLevel];
    let type: string, positions: number[];
    if ($.state.heroBulletStatus.code === 2) {
      // this.pauseAction();
      type = 'LaserBullet';
      positions = [aircraftConfig.mainMuzzle];
    } else if ($.state.heroBulletStatus.code === 1) {
      type = 'FiniteBullet';
      positions = aircraftConfig.muzzles;
    } else {
      type = 'InfiniteBullet';
      positions = [aircraftConfig.mainMuzzle];
    }

    this.generateBullets(type, positions);
  }

  // 生成子弹
  generateBullets(type, positions) {
    // console.log(type, positions);
    if ($.state.additions.Shots) {
      const mid = (positions.length - 1) / 2;
      for (let i = 0; i < positions.length; i++) {
        for (let j = -1; j < 2; j++) {
          this.generateBullet(type, positions[i], ((i - mid + j / 3) * Math.PI) / 8);
        }
      }
    } else {
      this.generateBullet(type, positions[0], 0);
    }
  }

  generateBullet(type, position, angle) {
    if ($.ctx.pools.bulletPools[type].size()) {
      const node = $.helper.generateNode(
        $.ctx.pools.bulletPools[type],
        $.ctx.prefabs.BulletPrefabs[$.configs.bullets[type]],
      );
      const pos = this.getBulletPosition(position);
      const component: Bullet = node.getComponent(Bullet);
      node.setPosition(pos);
      if (node.parent !== this.node) {
        this.node.addChild(node);
        component.angle = angle;
      }
    }
  }

  // 获取子弹位置
  getBulletPosition(position: number) {
    const aircraft = $.ctx.formation.hero;
    const base = aircraft.getPosition();
    return cc.v3(base.x + position, base.y);
  }
}
