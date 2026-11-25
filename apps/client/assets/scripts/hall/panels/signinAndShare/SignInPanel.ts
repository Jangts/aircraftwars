import * as cc from 'cc';
import * as $ from '../../../util/global';
import DayForSignin from './DayForSignin';
import MyButton from '../../../common/MyButton';
const { ccclass, property } = cc._decorator;

let instance: SignInPanel = null,
  signed: boolean = true,
  shared: boolean = true;

@ccclass('SignInPanel')
export default class SignInPanel extends cc.Component {
  @property(cc.Node)
  signInStateNodeList: cc.Node[] = [];

  // @property(MyButton)
  shareButton: MyButton = null;

  loaded: boolean = false;

  submitted: boolean = false;

  onLoad() {
    instance = this;
    instance.loaded = true;
    instance.shareButton = this.node.getComponentInChildren(MyButton);
    // console.log('loaded sign panel:', instance.shareButton);
    instance.updateStates();
  }

  async onEnable() {
    // console.log('enabled:', this === instance);
    instance.submitted = false;
    $.state.panelStates.sign = true;
    if (await $.user.updateSignInState()) {
      instance.updateStates();
    } else {
      $.msg('c006');
      $.state.panelStates.sign = false;
      this.node.active = false;
    }
  }

  async onShareButtonClick(e: Event, index: string) {
    // console.log('sharedState:', shared);
    if (shared === false) {
      if (await $.helper.share()) {
        // console.log('签到分享双倍回调');
        $.helper.resetOnShareCallback();
        this.onShared();
      }
    }
  }

  async onShared() {
    // console.log('签到分享提交');
    if (shared) {
      return;
    }
    if (signed || instance.submitted) {
      // console.log('share');
      await $.user.signIn('ShareOnly');
    } else {
      // console.log('sign and share');
      instance.submitted = true;
      instance.submitted = await $.user.signIn('SignWithShare');
    }
    await $.user.updateSignInState();
    instance.updateStates();
  }

  updateStates() {
    // console.log('shareButton:', instance.shareButton);
    if (instance.loaded && instance.signInStateNodeList.length && instance.shareButton) {
      // console.log('userSingedState:', JSON.stringify($.user.userSingedState), $.user.userSingedState.sharedState);
      signed = true;
      shared = $.user.userSingedState.sharedState;
      instance.shareButton.clickable = !shared;
      // console.log('sharedState:', shared);
      for (let index = 0; index < 7; index++) {
        const node: cc.Node = instance.signInStateNodeList[index];

        if (node) {
          // console.log(index, node);
          const component: DayForSignin = node.getComponent(DayForSignin);
          const state: signedStateValue = $.user.userSingedState[index];
          component.ctx = instance;
          component.setState(state);

          if (state === 0) {
            signed = false;
            shared = false;
            instance.shareButton.clickable = true;
          }
        } else {
          // console.log('');
        }
      }

      if (!shared) {
        $.helper.setOnShareCallback(this.onShared, this);
      } else {
        $.helper.resetOnShareCallback();
      }
    }
  }

  onDisable() {
    $.helper.resetOnShareCallback();
  }

  onDestroy() {
    $.helper.resetOnShareCallback();
  }
}
