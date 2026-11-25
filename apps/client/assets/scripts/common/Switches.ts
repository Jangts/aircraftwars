import * as cc from 'cc';
import * as $ from '../util/global';

const { ccclass, property } = cc._decorator;

@ccclass('NewClass')
export default class NewClass extends cc.Component {
  @property(cc.Button)
  audioSwitchButton: cc.Button & cc.Sprite = null;

  @property(cc.Button)
  vibrateSwitchButton: cc.Button & cc.Sprite = null;

  onLoad() {
    const audioSwitchSprite = this.audioSwitchButton.node.getComponent(cc.Sprite);
    const virbrateSwitchSprite = this.vibrateSwitchButton.node.getComponent(cc.Sprite);

    audioSwitchSprite.spriteFrame =
      $.ctx.spriteFrames.audioSwitchButtonSpriteFrames[$.state.audioState];
    virbrateSwitchSprite.spriteFrame =
      $.ctx.spriteFrames.vibrateSwitchButtonSpriteFrames[$.state.virbrateState];
  }

  onAudioSwitchButtonClick() {
    // console.log('onAudioSwitchButtonClick:', $.state.audioState);
    $.helper.switchAudioState(
      this.audioSwitchButton,
      $.ctx.spriteFrames.audioSwitchButtonSpriteFrames,
    );
  }

  onVibrateSwitchButtonClick() {
    // console.log('onVibrateSwitchButtonClick:', $.state.virbrateState);
    $.helper.switchVibrateState(
      this.vibrateSwitchButton,
      $.ctx.spriteFrames.vibrateSwitchButtonSpriteFrames,
    );
  }
}
