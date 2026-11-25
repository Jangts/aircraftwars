import * as cc from 'cc';
import * as $ from '../../util/global';
import PassInterface from './PassInterface';
import OverInterface from './OverInterface';
const { ccclass, property } = cc._decorator;

@ccclass('PanelsController')
export default class PanelsController extends cc.Component {
  @property(PassInterface)
  passPanel: PassInterface = null;

  @property(OverInterface)
  overPanel: OverInterface = null;

  onLoad() {
    $.ctx.panels = this;

    $.sb.on('pass', this.showPassPanel, this);
    $.sb.on('continue', this.closePanels, this);
    $.sb.on('suspend', this.showOverPanel, this);
    $.sb.on('over', this.closePanels, this);

    this.node.active = false;
  }

  showPassPanel() {
    $.state.panelStates.pass = true;
    this.node.active = true;
    this.overPanel.node.active = false;
    this.passPanel.node.active = true;
  }

  showOverPanel() {
    $.state.panelStates.over = true;
    this.node.active = true;
    this.passPanel.node.active = false;
    this.overPanel.node.active = true;
  }

  closePanels() {
    $.state.panelStates.pass = false;
    $.state.panelStates.over = false;
    this.node.active = false;
    this.passPanel.node.active = false;
    this.overPanel.node.active = false;
  }
}
