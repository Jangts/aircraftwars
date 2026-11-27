import * as cc from 'cc';
import * as $ from '../util/global';

const { ccclass, property } = cc._decorator;

@ccclass('PauseAndExit')
export default class PauseAndExit extends cc.Component {
  @property(cc.Button)
  pauseButton: cc.Button = null;

  @property(cc.Button)
  playButton: cc.Button = null;

  @property(cc.Button)
  exitButton: cc.Button = null;

  state: number = 0;
  exitY: number[] = [50, 170];

  onLoad() {
    $.ctx.pauseAndExit = this;

    $.sb.on('pause', this.onPause, this);
    $.sb.on('resume', this.onResume, this);
    $.sb.on('pass', this.onPass, this);
    $.sb.on('continue', this.onContinue, this);
    $.sb.on('suspend', this.onSuspend, this);

    $.state.pauseState = false;

    this.pauseButton.node.active = true;
    this.playButton.node.active = false;

    this.moveExitButton(this.exitY[this.state]);
  }

  onPauseButtonClick() {
    $.sb.exec('pause');
  }

  onPause() {
    this.state = 1;
    this.pauseButton.node.active = false;
    this.playButton.node.active = true;
  }

  onPass() {
    this.onPause();
    this.moveExitButton(this.exitY[this.state]);
  }

  onPlayButtonClick() {
    if ($.ctx.panels && $.ctx.panels.node.active) {
      $.sb.exec('continue');
    } else {
      $.sb.exec('resume');
    }
  }

  onResume() {
    this.state = 0;
    this.pauseButton.node.active = true;
    this.playButton.node.active = false;
  }

  onContinue() {
    this.node.active = true;
    this.onResume();
  }

  onExitButtonClick() {
    $.sb.exec('resume');
    $.sb.exec('exit');
  }

  private moveExitButton(y: number) {
    const node = this.exitButton.node;
    node.setPosition(node.position.x, y, node.position.z);
  }

  update() {
    const y = this.exitButton.node.position.y;
    const target = this.exitY[this.state];
    if (y !== target) {
      this.moveExitButton(y + Math.sign(target - y) * Math.min(12, Math.abs(target - y)));
    } else {
      if (this.state) {
        cc.director.pause();
      }
    }
  }

  onSuspend() {
    this.node.active = false;
  }
}
