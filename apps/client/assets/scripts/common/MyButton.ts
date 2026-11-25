import { opacity } from '../runtime/ui';
import * as cc from 'cc';
const { ccclass, property } = cc._decorator;

@ccclass('MyButton')
export default class MyButton extends cc.Component {
  private _clickable: boolean = true;

  set clickable(value: boolean) {
    window.requestAnimationFrame(() => {
      this._clickable = !!value;
      if (this._clickable) {
        opacity(this.node).opacity = 255;
      } else {
        opacity(this.node).opacity = 128;
      }
    });
  }

  get clickable(): boolean {
    return this._clickable;
  }

  onLoad() {
    this.node['component'] = this;
  }

  t: ReturnType<typeof setTimeout>;

  onClick() {
    // console.log('_clickable', this._clickable);
    if (this._clickable) {
      this.node.setScale(1.1, 1.1, 1);
      this.t && clearTimeout(this.t);
      this.t = setTimeout(() => {
        this.node.setScale(1, 1, 1);
      }, 1000 / 6);
    }
  }

  onDestroy() {
    this.t && clearTimeout(this.t);
  }
}
