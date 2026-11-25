import * as cc from 'cc';
import * as $ from '../../util/global';
const { ccclass, property } = cc._decorator;

@ccclass('BackgroundManager')
export default class BackgroundManager extends cc.Component {
  // 上片地图
  @property(cc.Sprite)
  spriteA: cc.Sprite = null;

  // 下片地图
  @property(cc.Sprite)
  spriteB: cc.Sprite = null;

  currentSpriteIndex: number = 0;

  onLoad() {
    $.ctx.bm = this;

    $.sb.on('mode-change', this.switcSeason, this);
    $.sb.on('exit', this.onExit, this);
  }

  switcSeason() {
    if (this.currentSpriteIndex > 2) {
      // this.currentSpriteIndex: 3 -> 0
      this.currentSpriteIndex = 0;
    } else {
      this.currentSpriteIndex++;
    }

    this.spriteA.spriteFrame = this.spriteB.spriteFrame =
      $.ctx.spriteFrames.seasonSpriteFrames[this.currentSpriteIndex];
  }

  onExit() {
    console.log('on bm Exit');
    this.currentSpriteIndex = 0;
    this.spriteA.spriteFrame = this.spriteB.spriteFrame =
      $.ctx.spriteFrames.seasonSpriteFrames[this.currentSpriteIndex];
  }
}
