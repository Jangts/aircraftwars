import * as cc from 'cc';
import * as $ from '../util/global';

const { ccclass, property } = cc._decorator;

@ccclass('Gold')
export default class Gold extends cc.Component {
  @property(cc.Animation)
  anim: cc.Animation = null;

  onAnimStop() {
    this.node.destroy();
    this.node.removeFromParent();
  }

  play() {
    this.anim.play('Gold');
    this.anim.once(cc.Animation.EventType.FINISHED, this.onAnimStop, this);
  }
}
