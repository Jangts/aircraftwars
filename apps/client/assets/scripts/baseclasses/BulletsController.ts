import * as cc from 'cc';
import * as $ from '../util/global';
import PrefabsController from './PrefabsController';
import Senses from './Senses';
import Bullet from './Bullet';

const { ccclass, property } = cc._decorator;

@ccclass('BulletsController')
export default class BulletsController extends PrefabsController {
  ctx: Senses = null;

  pools: { [type: string]: cc.NodePool } = {};

  callbacks: { [type: string]: Function } = {};

  // 销毁子弹
  destroyBullet(node) {
    const component = node.getComponent(Bullet);
    // console.log(component.type);
    $.helper.rebackNode($.ctx.pools.bulletPools[component.type], node);
  }
}
