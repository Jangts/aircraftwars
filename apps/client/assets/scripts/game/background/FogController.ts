import { ui } from '../../runtime/ui';
import * as cc from 'cc';
import * as $ from '../../util/global';
import PrefabsController from '../../baseclasses/PrefabsController';
import CloudOrFog from './CloudOrFog';

const { ccclass, property } = cc._decorator;

@ccclass('FogController')
export default class FogController extends PrefabsController {
  @property(cc.Prefab)
  Prefab: cc.Prefab = null;

  @property(cc.SpriteFrame)
  spriteFrames: cc.SpriteFrame[] & { last: number } = [] as cc.SpriteFrame[] & { last: number };

  model: CloudLikeModel;

  onLoad() {
    this.model = $.configs.fog;

    const pool = new cc.NodePool();
    for (let i = 0; i < 6; i++) {
      const node = cc.instantiate(this.Prefab);
      pool.put(node);
    }
    this.pools.cloudsAndFogs = pool;
    this.startAction();
  }

  startAction() {
    this.callbacks.cloudsAndFogs = () => {
      let delay = Math.random() * (this.model.delayMax - this.model.delayMin) + this.model.delayMin;
      // 内存定时器，随机掉落时间
      this.scheduleOnce(() => {
        this.generateParachute();
      }, delay);
    };

    // 外层定时器，循环掉落
    this.schedule(this.callbacks.cloudsAndFogs, this.model.freq);
    // this.callbacks.cloudsAndFogs()
  }

  generateParachute() {
    // console.log('hahahahaha', this.pools);
    // let poolName = parachute.name + 'Pool';
    // console.log(model.name, this.pools.cloudsAndFogs.size());
    if (this.pools.cloudsAndFogs.size()) {
      const node = this.pools.cloudsAndFogs.get();
      const sprite = node.getComponent(cc.Sprite);
      sprite.spriteFrame = getRandomSpriteFrame(this.spriteFrames);

      const pos = this.getPosition(node);
      node.setPosition(pos);
      const component = node.getComponent(CloudOrFog);
      component.ctx = this;
      component.speedMax = this.model.speedMax;
      component.speedMin = this.model.speedMin;

      this.node.addChild(node);
    }
    // console.log(this.node.children);
  }

  //随机生成的位置
  getPosition(node) {
    // 位于上方，先不可见
    let randx = 0;
    let randy = ui(this.node.parent).height / 2 + ui(node).height / 2;
    return cc.v3(randx, randy);
  }

  // 销毁
  destroyItem(node: any) {
    $.helper.rebackNode(this.pools.cloudsAndFogs, node);
  }
}

function getRandomSpriteFrame(spriteFrames: cc.SpriteFrame[] & { last: number }) {
  const max = spriteFrames.length;
  const last = spriteFrames.last;
  let index = Math.floor(Math.random() * max);
  while (index === last) {
    index = Math.floor(Math.random() * max);
  }
  spriteFrames.last = index;
  return spriteFrames[index];
}
