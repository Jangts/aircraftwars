import * as cc from 'cc';
import * as $ from '../../util/global';
import MyButton from '../../common/MyButton';

const { ccclass, property } = cc._decorator;

@ccclass('OverInterface')
export default class OverInterface extends cc.Component {
  // @property(cc.Label)
  // cutDownLabel: cc.Label = null;

  @property(cc.Label)
  continuePriceLabel: cc.Label = null;

  @property(MyButton)
  continueButton: MyButton = null;

  @property(MyButton)
  skipButton: MyButton = null;

  // seconds: number = 15;

  loaded: boolean = false;

  submitted: boolean = false;

  onEnable() {
    $.ctx.formation.removeDragListener();
    $.ctx.formation.hpBar.parent.active = false;
    $.ctx.pauseAndExit.node.active = false;

    this.continueButton.clickable = true;
    this.skipButton.clickable = true;
    this.submitted = false;
    // this.seconds = 15;
    // this.cutDownLabel.string = '15';
    this.continuePriceLabel.string = String(Math.abs($.user.priceconfigs.actions.buy_continue));
    // this.schedule(this.cutDown, 1);
  }

  onSkipButtonClick() {
    this.skipButton.clickable = false;
    $.sb.exec('exit');
  }

  onContinueButtonClick() {
    if (this.submitted) {
      return $.msg('c002');
    }
    this.continueButton.clickable = false;
    this.submitted = true;
    // this.unschedule(this.cutDown);
    this.applyContinue();
  }

  async applyContinue() {
    try {
      const resp: any = await $.http.post($.configs.server[$.configs.testevn] + 'api/continue', {});
      if (resp.code === 200) {
        $.user.coinAmount = resp.data.coinAmount;
        $.sb.emit('amount-change');
        $.msg('c003');
        this.submitted = false;
        this.node.active = false;
        $.sb.exec('revive');
      } else if (resp.code === 401) {
        $.user.logined = false;
        if (await $.user.login()) {
          this.applyContinue();
        } else {
          $.msg('r' + resp.code);
          this.submitted = false;
          $.sb.exec('exit');
        }
      } else {
        // $.msg('r1004');
        $.msg('r' + resp.code);
        this.submitted = false;
        $.sb.exec('exit');
      }
    } catch (error) {
      // console.log('applyContinue ERR:', error);
      this.submitted = false;
      $.user.logined = false;
      $.helper.mask();
    }
  }
}
