import { opacity } from '../runtime/ui';
import * as cc from 'cc';
import * as $ from '../util/global';
import Senses from '../baseclasses/Senses';
import AircraftDisplayer from './aircraft/AircraftDisplayer';
import SignInPanel from './panels/signinAndShare/SignInPanel';
import RankPanel from './panels/rank/RankPanel';
import UpgradeInfomationPanel from './aircraft/UpgradeInfomationPanel';

const { ccclass, property } = cc._decorator;

@ccclass('HallCanvas')
export default class HallCanvas extends Senses {
  @property(cc.Prefab)
  PrefabsMapPrefab: cc.Prefab = null;

  @property(cc.Node)
  showSignInPanelButton: cc.Node = null;

  @property(cc.Node)
  bottomButtons: cc.Node = null;

  @property(SignInPanel)
  signInPanel: SignInPanel = null;

  @property(RankPanel)
  rankPanel: RankPanel = null;

  @property(UpgradeInfomationPanel)
  upgradeInfomationPanel: UpgradeInfomationPanel = null;

  @property(AircraftDisplayer)
  aircraftDisplayer: AircraftDisplayer = null;

  onLoad() {
    console.log('HallCanvas');
    $.ctx.hall = this;
    $.state.safeArea.resize(this.node);

    $.helper.initSceneCrossedNode(this);

    this.login();
  }

  async login() {
    this.closePanels();

    if ($.user.logined) {
      this.getAircraftInfo();
      $.user.updateBanlance();
    } else {
      opacity(this.showSignInPanelButton).opacity = 128;
      opacity(this.bottomButtons).opacity = 128;

      // 预先加载场景
      cc.director.preloadScene('Game');

      // 登录
      this.aircraftDisplayer.onUserLogining();
      if (await $.user.login()) {
        this.getAircraftInfo(true);
      } else {
        this.aircraftDisplayer.onUserLoginFailed();
      }
    }
  }

  async getAircraftInfo(notice: boolean = false) {
    this.upgradeInfomationPanel.node.active = true;
    this.aircraftDisplayer.onFetchingAirInfo();
    if (await this.upgradeInfomationPanel.getAircraftInfo()) {
      this.disableButtons(true);
      opacity(this.showSignInPanelButton).opacity = 255;
      opacity(this.bottomButtons).opacity = 255;
      notice && $.msg('c010');
      this.aircraftDisplayer.onUserLoginSucceed();
    } else {
      this.disableButtons(false);
      this.upgradeInfomationPanel.node.active = false;
      opacity(this.showSignInPanelButton).opacity = 128;
      opacity(this.bottomButtons).opacity = 128;
      this.aircraftDisplayer.onFetchAircraftInfoFailed();
    }
  }

  disableButtons(type: boolean) {
    this.bottomButtons.getChildByName('StartGameButton').getComponent(cc.Button).interactable =
      type;
    this.bottomButtons
      .getChildByName('UpgradeAirplaneButton')
      .getComponent(cc.Button).interactable = type;
    this.bottomButtons.getChildByName('ShowRankButton').getComponent(cc.Button).interactable = type;
    this.showSignInPanelButton.getComponent(cc.Button).interactable = type;
  }

  closePanels() {
    $.state.panelStates.sign = false;
    $.state.panelStates.rank = false;
    $.state.panelStates.upgrade = false;

    this.signInPanel.node.active = false;
    this.rankPanel.node.active = false;
    this.upgradeInfomationPanel.node.active = false;
  }

  onShowSignButtonClick() {
    // console.log('onShowSignButtonClick');
    if ($.user.logined && !$.state.panelStates.sign) {
      $.helper.audioManager.play('ButtonClick');
      this.closePanels();
      $.state.panelStates.sign = true;
      this.signInPanel.node.active = true;
    }
  }

  onShowRankButtonClick() {
    // console.log('onShowRankButtonClick');
    if ($.user.logined && !$.state.panelStates.rank) {
      $.helper.audioManager.play('ButtonClick');
      this.closePanels();
      $.state.panelStates.rank = true;
      this.rankPanel.node.active = true;
    }
  }

  onStartGameButtonClick() {
    // console.log('onStartGameButtonClick');
    if ($.user.logined) {
      $.helper.audioManager.play('ButtonClick');
      this.closePanels();
      // 转场
      $.helper.recoverCrossSceneNode();
      cc.director.loadScene('Game');
    }
  }

  onClosePanelButtonClick(event, data) {
    $.helper.audioManager.play('ButtonClick');
    this.closePanels();
  }

  async onUpgradeAirplaneButtonClick() {
    if ($.user.logined) {
      $.helper.audioManager.play('ButtonClick');
      if ($.state.panelStates.upgrade) {
        $.state.panelStates.upgrade = false;
        this.upgradeInfomationPanel.node.active = false;
      } else {
        this.closePanels();
        $.state.panelStates.upgrade = true;
        this.upgradeInfomationPanel.node.active = true;
      }
    }
  }
}
