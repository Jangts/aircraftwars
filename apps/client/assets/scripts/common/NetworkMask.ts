import * as cc from 'cc';
import * as $ from '../util/global';
const { ccclass, property } = cc._decorator;

let timeout: number;

@ccclass('NetworkMask')
export default class NetworkMask extends cc.Component {
  @property(cc.Label)
  label: cc.Label = null;

  onLoad() {
    // console.log('Network Mask Loaded');
    this.label.string = $.msg.raw('c017');
    this.node.active = false;

    $.helper.mask = () => {
      if ($.user.logined === false) {
        $.sb.exec('exit');
        $.state.mask = true;
        $.helper.alert('');
        // console.error('谁调的');
        this.node.active = true;
      }
    };

    $.helper.unmask = () => {
      $.state.mask = false;
      this.node.active = false;
    };
  }
}
