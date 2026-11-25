import { ui } from '../../runtime/ui';
import * as cc from 'cc';
import PrefabModel from '../../baseclasses/PrefabModel';
import FogController from './FogController';

const { ccclass, property } = cc._decorator;

@ccclass('CloudOrFog')
export default class CloudOrFog extends PrefabModel {
  // ctx: FogController;

  speedMax: number = 0;
  speedMin: number = 0;
  speed: number;

  onLoad() {
    const sprite = this.node.getComponent(cc.Sprite);
    const size = sprite.spriteFrame.getOriginalSize();
    // console.log(size);
    ui(this.node).setContentSize(size);

    this.speed = Math.random() * (this.speedMax - this.speedMin + 1) + this.speedMin;
  }

  // called every frame, uncomment this function to activate update callback
  update(dt) {
    // console.log('111111111111111111111', this.speed);
    this.node.y -= dt * this.speed;
    //出屏幕后
    if (this.node.y < (ui(this.node.parent).height + ui(this.node).height) / -2) {
      // this.ctx.destroyItem(this.node);
    }
  }
}
