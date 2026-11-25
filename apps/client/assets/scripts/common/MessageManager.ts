import * as cc from 'cc';
import * as $ from '../util/global';
const { ccclass, property } = cc._decorator;

let timeout: number;

@ccclass('MessageManager')
export default class MessageManager extends cc.Component {
  @property(cc.Label)
  label: cc.Label = null;

  onLoad() {
    // console.log('Message Manager Loaded');
    this.node.active = false;
    $.helper.alert = (msg: string) => {
      if (msg && $.state.mask === false) {
        this.label.string = String(msg);
        this.node.active = true;
        if (timeout) {
          clearTimeout(timeout);
        }
        timeout = setTimeout(() => {
          this.label.string = '';
          this.node.active = false;
        }, $.configs.msgTimeout);
      } else {
        if (timeout) {
          clearTimeout(timeout);
        }
        this.label.string = '';
        this.node.active = false;
      }
    };
    this.node.active = false;
  }
}
