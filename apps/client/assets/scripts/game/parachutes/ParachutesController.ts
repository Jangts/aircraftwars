import { ui } from '../../runtime/ui';
import * as cc from 'cc';
import * as $ from '../../util/global';
import PrefabsController from '../../baseclasses/PrefabsController';
import Parachute from './Parachute';

const { ccclass, property } = cc._decorator;

@ccclass('ParachutesController')
export default class ParachutesController extends PrefabsController {
  // @property(cc.Prefab)
  // Prefab: cc.Prefab = null;

  pools: { [type: string]: cc.NodePool } = {};

  callbacks: { [type: string]: Function } = {};

  onLoad() {
    $.ctx.parachutes = this;

    $.sb.on('start', this.startAction, this);
    $.sb.on('over', this.onOver, this);

    $.ctx.pools.ParachutePools = this.pools;
    for (let i = 0; i < $.configs.parachuteModels.length; i++) {
      const model = $.configs.parachuteModels[i];
      const pool = new cc.NodePool();
      const node = $.helper.generateNode(pool, $.ctx.prefabs.ResourcesPrefabs[0]);
      const sprite = node.getComponent(cc.Sprite);
      const component = node.getComponent(Parachute);
      sprite.spriteFrame = $.ctx.spriteFrames.parachutesSpriteFrames[i];
      component.type = model.name;
      component.speedMax = model.speedMax;
      component.speedMin = model.speedMin;

      pool.put(node);
      this.pools[model.name] = pool;
    }

    // console.log(this.pools);
  }

  startAction() {
    // console.log('开始或复活');

    const models = $.configs.parachuteModels;
    // console.log('parachuteModels:', models);
    // this.callbacks = {};

    for (let i = 0; i < models.length; i++) {
      const model = models[i];

      this.callbacks[model.name] = () => {
        let delay = Math.random() * (model.delayMax - model.delayMin) + model.delayMin;
        // 内存定时器，随机掉落时间
        this.scheduleOnce(() => {
          this.generateParachute(model);
        }, delay);
      };

      // 外层定时器，循环掉落
      this.schedule(this.callbacks[model.name], model.freq);
    }
  }

  stopAction() {
    const models = $.configs.parachuteModels;
    for (let i = 0; i < models.length; i++) {
      const model = models[i];
      this.unschedule(this.callbacks[model.name]);
    }
  }

  generateParachute(model) {
    // let poolName = parachute.name + 'Pool';
    // console.log('Parachute Model:', model.name, this.pools[model.name].size());
    if (this.pools[model.name].size()) {
      const node = this.pools[model.name].get();
      const pos = this.getPosition(node);
      node.setPosition(pos);
      this.node.addChild(node);
    }
    // console.log(this.node.children);
  }

  //随机生成的位置
  getPosition(node) {
    // 位于上方，先不可见
    let randx = (Math.random() - 0.5) * 2 * (ui(this.node.parent).width / 2 - ui(node).width / 2);
    let randy = ui(this.node.parent).height / 2 + ui(node).height / 2;
    return cc.v3(randx, randy);
  }

  // 销毁
  destroyParachute(node: any) {
    // console.log(node);
    const component = node.getComponent(Parachute);
    $.helper.rebackNode(this.pools[component.type], node);
  }

  // onModeSwitch() {
  //     this.stopAction();
  //     if (this.node) {
  //         const nodes = new Array(...this.node.children);
  //         // console.log(nodes);
  //         for (let i = 0; i < nodes.length; i++) {
  //             this.destroyParachute(nodes[i]);
  //         }
  //     }
  // }

  // onContinue() {
  //     this.node.active = true;
  //     this.startAction();
  // }

  onOver() {
    this.stopAction();
    // this.node.active = false;
  }
}
