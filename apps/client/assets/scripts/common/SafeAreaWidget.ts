import * as cc from 'cc';
import * as $ from '../util/global';
const { ccclass, property } = cc._decorator;

@ccclass('SafeAreaWidget')
export default class SafeAreaWidget extends cc.Component {
  onLoad() {
    // console.log('SafeArea:', this.node.width, this.node.height, this.node.x, this.node.y);
    const position = $.state.safeArea.position;
    const widget = this.node.getComponent(cc.Widget);
    // console.log('SafeArea Position: ', position);
    widget.top = position.top;
    widget.right = position.right;
    widget.bottom = position.bottom;
    widget.left = position.left;
  }
}
