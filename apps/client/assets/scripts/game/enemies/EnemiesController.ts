import { collisionGroup } from '../../runtime/collisions';
import { ui } from '../../runtime/ui';
import Boss from './Boss';
import * as cc from 'cc';
import * as $ from '../../util/global';
import Enemy from './Enemy';
// import Bullet from '../bullets/Bullet';
import PrefabsController from '../../baseclasses/PrefabsController';

const { ccclass, property } = cc._decorator;

@ccclass('EnemiesController')
export default class EnemiesController extends PrefabsController {
  // pools: {[type: string]: cc.NodePool} = {}

  callbacks: { [type: string]: Function } = {};

  boss: cc.Node;

  onLoad() {
    $.ctx.enemies = this;

    $.sb.on('start', this.startAction, this);
    $.sb.on('mode-change', this.onModeSwitch, this);
  }

  onEnable() {
    this.enemyPools();
  }

  enemyPools() {
    $.ctx.pools.enemyPools = {};
    // 根据关卡升级敌机血量
    for (let i = 0; i < $.configs.enemyModels.length; i++) {
      const model = $.configs.enemyModels[i];
      const pool = new cc.NodePool();
      for (let j = 0; j < model.poolAmount; j++) {
        if ($.ctx.prefabs.EnemyPrefabs[i]) {
          const node = cc.instantiate($.ctx.prefabs.EnemyPrefabs[i]);
          const component = node.getComponent(Enemy);
          // component.ctx = this;
          component.type = model.name;
          component.speedMax = model.speedMax;
          component.speedMin = model.speedMin;
          component.score = model.score;
          component.hp = Math.floor(
            model.hpBase + model.hpIncrement * $.state.factor.enemyHPCoefficientOfLevel,
          );
          component.bulletPositions = model.bulletPositions;
          component.bulletType = model.bulletType;
          component.bulletGroup = model.bulletGroup;

          pool.put(node);
        } else {
        }
      }

      $.ctx.pools.enemyPools[model.name] = pool;
    }
  }

  // 敌机出动
  startAction() {
    // console.log($.ctx.pools.enemyPools);

    // 每组敌机都需要设置定时器
    const models = $.configs.enemyModels;
    // this.callbacks = {};
    for (let i = 0; i < 2; i++) {
      // console.log('startAction:', i)
      const model = models[i];

      this.callbacks[model.name] = () => {
        this.generateEnemy(model);
      };

      this.schedule(this.callbacks[model.name], model.freq);
    }
  }

  stopAction() {
    const models = $.configs.enemyModels;
    for (let i = 0; i < 2; i++) {
      // console.log('startAction:', i)
      const model = models[i];
      this.unschedule(this.callbacks[model.name]);
    }
  }

  onModeSwitch() {
    // console.log();
    if ($.state.mode === 'pass') {
      // console.log('闯关模式');
      this.stopAction();
      this.clearEnemies();
      $.ctx.bullets.enemy.clearBullets();

      this.dispatchBoss();

      this.enemyPools();
    } else {
      this.startAction();
    }
  }

  // 生成敌机
  generateEnemy(model) {
    if ($.ctx.pools.enemyPools[model.name].size()) {
      const node = $.helper.generateNode(
        $.ctx.pools.enemyPools[model.name],
        this[model.name + 'Prefab'],
      );
      const pos = this.getPosition(node);
      const enemy = node.getComponent(Enemy);
      node.setPosition(pos);
      enemy.ctx = this;
      enemy.explodeState = 0;
      // console.log(node.parent);
      if (node.parent !== this.node) {
        const r = Math.ceil(Math.random() * 10);
        if (r % 3) {
          enemy.canHorizontalMove = true;
          const r = Math.ceil(Math.random() * 2);
          if (r) {
            enemy.t++;
          } else {
            enemy.t--;
          }
        } else {
          enemy.canHorizontalMove = false;
        }
        // console.log('Random Number:', r, enemy.canHorizontalMove);
        this.node.addChild(node);
      }
      // 初始化敌机状态
      node.getComponent(Enemy).enemyInit();
    }
  }

  //敌机随机生成的位置
  getPosition(node) {
    //位于上方，先不可见
    // console.log(node, this.node.parent);
    let randx = (Math.random() - 0.5) * 2 * (ui(this.node.parent).width / 2 - ui(node).width / 2);
    let randy = ui(this.node.parent).height / 2 + ui(node).height / 2;
    return cc.v3(randx, randy);
  }

  dispatchBoss() {
    const model = $.configs.enemyModels[2];
    if ($.ctx.pools.enemyPools[model.name].size()) {
      const node = $.helper.generateNode(
        $.ctx.pools.enemyPools[model.name],
        this[model.name + 'Prefab'],
      );
      const pos = this.getPosition(node);
      node.setPosition(pos);
      const component = node.getComponent(Boss);
      // component.hp += 100;
      // component.hp *= 2;
      component.hp = Math.round(model.hpBase * $.state.factor.bossHPCoefficientOfLevel);
      if ($.state.level > 1) {
        component.hp *= 2;
      }

      component.explodeState = 0;
      // console.log(node.parent);
      if (node.parent !== this.node) {
        this.node.addChild(node);
      }
      // 初始化敌机状态
      node.getComponent(Boss).enemyInit();
      this.boss = node;
      $.helper.audioManager.play('BossFlying');
    }
  }

  destroyBoss() {
    if (this.boss) {
      this.destroyEnemy(this.boss);
      delete this.boss;
      if (typeof $.helper.audioManager.bossBGMID === 'number') {
        $.helper.audioManager.stopBossBGMID();
      }
      $.ctx.tops.onScoreChange();
    }
  }

  // 销毁
  destroyEnemy(node, score = 0) {
    const component = node.getComponent(Enemy);
    // console.log('enemyPool:', component.type, $.ctx.pools.enemyPools[component.type]);
    $.helper.rebackNode($.ctx.pools.enemyPools[component.type], node);
    if (score) {
      $.state.storage = [score];
      $.sb.exec('change-score');
    }
  }

  clearEnemies(explode: boolean = false) {
    if (this.node) {
      const nodes = new Array(...this.node.children);
      // console.log(nodes);
      for (let i = 0; i < nodes.length; i++) {
        if (collisionGroup(nodes[i]) === 'Enemy') {
          if (explode) {
            const component: Enemy = nodes[i].getComponent(Enemy);
            // console.log('Enemy Component:', component);
            component.hideHPDisplayer();
            component.explodingAnim();
          } else {
            this.destroyEnemy(nodes[i]);
          }
        }
      }
    }
  }
}
