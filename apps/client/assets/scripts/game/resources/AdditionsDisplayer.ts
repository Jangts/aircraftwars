import { ui } from '../../runtime/ui';
import * as cc from 'cc';
import * as $ from '../../util/global';
import Addition from './Addition';

const { ccclass, property } = cc._decorator;

const pool = new cc.NodePool();
const additionMap: { [index: string]: Addition } = {};

console.log(additionMap);

@ccclass('AdditionsDisplayer')
export default class AdditionsDisplayer extends cc.Component {
  onLoad() {
    $.ctx.additions = this;

    $.sb.on('suspend', this.onSuspend, this);
    $.sb.on('revive', this.onRevive, this);

    const types = Object.keys($.configs.additions);
    for (let i = 0; i < types.length; i++) {
      const type = types[i];
      const addtion = $.configs.additions[type];
      const node = cc.instantiate($.ctx.prefabs.ResourcesPrefabs[1]);

      additionMap[type] = node.getComponent(Addition);
      // additionMap[type].lifeLength = addtion.life;
      additionMap[type].type = type;
      additionMap[type].name = type + 'Addition';

      additionMap[type].src.spriteFrame = $.ctx.spriteFrames.addtionsSpriteFrames[i];
      pool.put(node);
    }
  }

  append(type) {
    // console.log(type);
    if (additionMap[type]) {
      $.ctx.formation.addWings();
      additionMap[type].lifeLength = $.configs.additions[type].life;
      if (!additionMap[type].active) {
        additionMap[type].active = true;
        this.node.addChild(additionMap[type].node);
        this.updatePostion();
      }
    }
  }

  remove(type: addtion) {
    if (additionMap[type]) {
      pool.put(additionMap[type].node);
      additionMap[type].active = false;
      $.state.additions[type] = false;
      this.node.removeChild(additionMap[type].node);
      this.updatePostion();
      const nodes = new Array(...this.node.children);
      if (nodes.length === 0) {
        $.ctx.formation.removeWings();
      }
    }
  }

  clear() {
    if (this.node) {
      const nodes = new Array(...this.node.children);
      $.ctx.formation.removeWings();
      // console.log(nodes);
      for (let i = 0; i < nodes.length; i++) {
        const component: Addition = nodes[i].getComponent(Addition);
        this.remove(component.type as addtion);
      }
    }
  }

  updatePostion() {
    const nodes = this.node.children;
    // console.log(nodes);
    ui(this.node).height = nodes.length * 160;
    nodes.forEach((node, i) => {
      const component: Addition = node.getComponent(Addition);
      component.position = [i, nodes.length];
    });
  }

  onSuspend() {
    this.clear();
    this.node.active = false;
  }

  onRevive() {
    this.node.active = true;
  }
}
