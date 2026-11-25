import { opacity } from '../../../runtime/ui';
import * as cc from 'cc';
import * as $ from '../../../util/global';
import SignInPanel from './SignInPanel';

const { ccclass, property } = cc._decorator;

@ccclass('DayForSignin')
export default class DayForSignin extends cc.Component {
  // @property(SignInPanel)
  ctx: SignInPanel = null;

  // @property(cc.SpriteFrame)
  // spriteFrames: cc.SpriteFrame[] = [];

  @property(cc.Node)
  outLineNode: cc.Node = null;

  clickable: boolean = false;

  setState(state: signedStateValue) {
    if (state) {
      this.clickable = false;
      this.outLineNode.active = false;
      // const sprite = this.node.getComponent(cc.Sprite);
      if (state === 1) {
        // sprite.spriteFrame = this.spriteFrames[1];
        opacity(this.node).opacity = 128;
      } else {
        // sprite.spriteFrame = this.spriteFrames[0];
        opacity(this.node).opacity = 255;
      }
    } else {
      this.clickable = true;
      this.outLineNode.active = true;
      opacity(this.node).opacity = 255;
    }
  }

  async onClick() {
    if (this.clickable && !this.ctx.submitted) {
      console.log('sign');
      this.ctx.submitted = true;
      this.ctx.submitted = await $.user.signIn('SignOnly');
      await $.user.updateSignInState();
      this.ctx.updateStates();
    }
  }
}
