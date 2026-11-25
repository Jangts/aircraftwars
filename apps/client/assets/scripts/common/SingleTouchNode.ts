import * as cc from 'cc';
const { ccclass } = cc._decorator;

@ccclass('SingleTouchNode')
export default class SingleTouchNode extends cc.Component {
  private _touchID = null;

  private _touchStart(event) {
    // console.log('_touchStart > _touchID:', this._touchID);
    if (this._touchID !== null) {
      event.stopPropagation();
    } else {
      this._touchID = event.getID();
      // console.log('_touchStart > _touchID > setted:', this._touchID);
    }
  }

  private _touchMove(event) {
    // console.log('_touchMove > _touchID:', this._touchID);
    if (this._touchID !== event.getID()) {
      event.stopPropagation();
    }
  }

  private _touchEnd(event) {
    // console.log('_touchEnd > _touchID:', this._touchID, event.simulate);
    if (this._touchID !== event.getID()) {
      event.stopPropagation();
    } else if (!event.simulate) {
      this._touchID = null;
    }
  }

  onEnable() {
    // console.log('onEnable > _touchID:', this._touchID);
    this.node.on(cc.Node.EventType.TOUCH_START, this._touchStart, this, true);
    this.node.on(cc.Node.EventType.TOUCH_MOVE, this._touchMove, this, true);
    this.node.on(cc.Node.EventType.TOUCH_END, this._touchEnd, this, true);
    this.node.on(cc.Node.EventType.TOUCH_CANCEL, this._touchEnd, this, true);
  }

  onDisable() {
    // console.log('onDisable > _touchID:', this._touchID);
    this.node.off(cc.Node.EventType.TOUCH_START, this._touchStart, this, true);
    this.node.off(cc.Node.EventType.TOUCH_MOVE, this._touchMove, this, true);
    this.node.off(cc.Node.EventType.TOUCH_END, this._touchEnd, this, true);
    this.node.off(cc.Node.EventType.TOUCH_CANCEL, this._touchEnd, this, true);
  }
}
