import { textLabel, ui } from '../runtime/ui';
import * as cc from 'cc';
import {
  battleSession,
  soloAircraft,
  soloScores,
  type BattleMode,
} from '../runtime/battle-session';
import { gameSession } from '../runtime/oauth';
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

  private onlineReady = false;
  private loadingAccount = false;
  private enteringBattle = false;
  private modeLabel: cc.Label;
  private secondaryLabel: cc.Label;
  private secondaryButton: cc.Button;

  onLoad() {
    $.ctx.hall = this;
    $.state.safeArea.resize(this.node);

    $.helper.initSceneCrossedNode(this);
  }

  start() {
    const start = this.bottomButtons.getChildByName('StartGameButton');
    const bottom = start.position.y - ui(start).height / 2;
    this.modeLabel = textLabel(this.bottomButtons, 'BattleMode', '', bottom - 33);

    const action = new cc.Node('BattleModeAction');
    action.layer = this.bottomButtons.layer;
    this.bottomButtons.addChild(action);
    action.setPosition(0, bottom - 100);
    ui(action).setContentSize(300, 54);
    const background = action.addComponent(cc.Graphics);
    background.fillColor = new cc.Color(18, 47, 72, 225);
    background.roundRect(-150, -27, 300, 54, 13);
    background.fill();
    this.secondaryLabel = textLabel(action, 'ActionLabel', '', 0);
    this.secondaryButton = action.addComponent(cc.Button);
    this.secondaryButton.target = action;
    this.secondaryButton.transition = cc.Button.Transition.SCALE;
    action.on(cc.Button.EventType.CLICK, this.onModeActionClick, this);

    cc.director.preloadScene('Game');
    void this.login();
  }

  async login(interactive = false) {
    if (this.loadingAccount || this.enteringBattle) return;
    this.closePanels();

    this.onlineReady = false;
    if (!$.user.logined && !interactive && !gameSession.canRestore) {
      this.showMode();
      return;
    }

    const wasLoggedIn = $.user.logined;
    this.loadingAccount = true;
    this.showMode();
    this.aircraftDisplayer.onUserLogining();
    try {
      if (wasLoggedIn || (await $.user.login(interactive))) {
        this.onlineReady = !!(await this.upgradeInfomationPanel.getAircraftInfo());
        if (this.onlineReady) {
          if (wasLoggedIn) void $.user.updateBanlance();
          else $.msg('c010');
        }
      }
    } finally {
      this.loadingAccount = false;
      if (this.isValid) this.showMode();
    }
  }

  private get canPlayOnline() {
    return this.onlineReady && $.user.logined;
  }

  private showMode() {
    const online = this.canPlayOnline;
    this.showSignInPanelButton.active = online;
    this.bottomButtons.getComponent(cc.Sprite).enabled = online;
    this.bottomButtons.getChildByName('UpgradeAirplaneButton').active = online;
    this.bottomButtons.getChildByName('ShowRankButton').active = online;
    $.ctx.tops.showCurrencies(online);
    this.bottomButtons.getChildByName('StartGameButton').getComponent(cc.Button).interactable =
      !this.loadingAccount;
    this.secondaryButton.interactable = !this.loadingAccount;
    this.modeLabel.string = online ? '在线模式' : `单机模式 · 本机最高分 ${soloScores.read().best}`;
    this.secondaryLabel.string = online ? '开始单机游戏' : '登录并解锁在线模式';

    if (!this.loadingAccount) {
      this.aircraftDisplayer.onUserLoginSucceed();
      this.aircraftDisplayer.switchAircraft(online ? $.user.userAircraftLevel : soloAircraft.level);
    }
  }

  private onModeActionClick() {
    if (this.canPlayOnline) this.enterBattle('solo');
    else void this.login(true);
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
    if (this.canPlayOnline && !$.state.panelStates.sign) {
      $.helper.audioManager.play('ButtonClick');
      this.closePanels();
      $.state.panelStates.sign = true;
      this.signInPanel.node.active = true;
    }
  }

  onShowRankButtonClick() {
    // console.log('onShowRankButtonClick');
    if (this.canPlayOnline && !$.state.panelStates.rank) {
      $.helper.audioManager.play('ButtonClick');
      this.closePanels();
      $.state.panelStates.rank = true;
      this.rankPanel.node.active = true;
    }
  }

  onStartGameButtonClick() {
    this.enterBattle(this.canPlayOnline ? 'online' : 'solo');
  }

  private enterBattle(mode: BattleMode) {
    if (this.loadingAccount || this.enteringBattle) return;
    this.enteringBattle = true;
    battleSession.select(mode);
    $.helper.audioManager.play('ButtonClick');
    this.closePanels();
    $.helper.recoverCrossSceneNode();
    cc.director.loadScene('Game');
  }

  onClosePanelButtonClick(event, data) {
    $.helper.audioManager.play('ButtonClick');
    this.closePanels();
  }

  async onUpgradeAirplaneButtonClick() {
    if (this.canPlayOnline) {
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
