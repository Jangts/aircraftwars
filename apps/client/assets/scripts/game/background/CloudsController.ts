import { ui } from '../../runtime/ui';
import * as cc from 'cc';
import * as $ from '../../util/global';
import FogController from './FogController';

const { ccclass, property } = cc._decorator;

@ccclass('CloudsController')
export default class CloudsController extends FogController {
  onLoad() {
    this.model = $.configs.cloud;
  }

  //随机生成的位置
  getPosition(node) {
    // 位于上方，先不可见
    const randx = (Math.random() - 0.5) * 2 * (ui(this.node.parent).width / 2);
    const randy = ui(this.node.parent).height / 2 + ui(node).height / 2;
    return cc.v3(randx, randy);
  }
}
