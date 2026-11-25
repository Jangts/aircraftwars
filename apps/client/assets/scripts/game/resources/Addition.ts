import * as cc from 'cc';
import * as $ from '../../util/global';
const { ccclass, property } = cc._decorator;

@ccclass('Addition')
export default class Addition extends cc.Component {
  @property(cc.Sprite)
  lifeCycle: cc.Sprite = null;

  @property(cc.Sprite)
  src: cc.Sprite = null;

  public type: string = 'Addition';
  public additionName: string = 'UnnamedAddition';
  public active: boolean = false;

  private _lifeLength: number = 10 * $.configs.frameRate;
  private _lifeRest: number = 10 * $.configs.frameRate;
  private _y: number = 0;

  set lifeLength(value) {
    value = Number(value) || 10;
    this._lifeLength = this._lifeRest = value * $.configs.frameRate;
  }

  set life(value) {
    // console.log(value);
    this.lifeCycle.fillRange = value;
  }

  get lifeRest(): number {
    return this._lifeRest / $.configs.frameRate;
  }

  set position([index, length]) {
    const mid = (length - 1) / 2;
    this._y = (mid - index) * 160;
  }

  update(dt) {
    // console.log(dt);
    // console.log(this._lifeRest, '/', this._lifeLength)
    if (this.active) {
      if (this._lifeRest > 0) {
        this._lifeRest--;
        this.life = this._lifeRest / this._lifeLength;
      } else {
        // console.log('结束');
        // console.log(new Date());
        $.ctx.additions.remove(this.type as addtion);
      }

      if (this.node.y > this._y) {
        this.node.y -= 8;
      } else if (this.node.y < this._y) {
        this.node.y += 8;
      }
    }
  }
}
