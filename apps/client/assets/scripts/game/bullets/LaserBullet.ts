import * as cc from 'cc';
import * as $ from '../../util/global';
import Bullet from '../../baseclasses/Bullet';

const { ccclass, property } = cc._decorator;

@ccclass('LaserBullet')
export default class LaserBullet extends Bullet {
  onCollisionEnter(other, self) {}

  update(dt) {
    // console.log(dt);
    if ($.state.additions.LaserBullet) {
      const pos = $.ctx.formation.hero.getPosition();
      pos.y += 150;
      this.node.setPosition(pos);
    } else {
      $.ctx.bullets[this.group].destroyBullet(this.node);
    }
  }
}
