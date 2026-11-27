import * as cc from 'cc';
import * as $ from '../util/global';
import GoldenGameCurrencyArea from '../game/panels/GoldenGameCurrencyArea';
const { ccclass, property } = cc._decorator;

@ccclass('TopInfosDisplayer')
export default class TopInfosDisplayer extends cc.Component {
  @property(cc.Node)
  goldenCurrencyIcon: cc.Node = null;

  @property(GoldenGameCurrencyArea)
  goldenCurrencyArea: GoldenGameCurrencyArea = null;

  @property(cc.Label)
  goldenCurrencyAmountLabel: cc.Label = null;

  @property(cc.Node)
  tokenCurrencyIcon: cc.Node = null;

  @property(cc.Label)
  tokenCurrencyAmountLabel: cc.Label = null;

  @property(cc.Label)
  levelLabel: cc.Label = null;

  @property(cc.Node)
  scoreDisplayer: cc.Node = null;

  @property(cc.Label)
  scoreLabel: cc.Label = null;

  @property(cc.Label)
  levelScoreLabel: cc.Label = null;

  // get level() {
  //     return level + 1;
  // }

  // get target() {
  //     return scores[level];
  // }

  onScoreChange() {
    if (this.levelLabel) {
      const score = $.state.score;
      const target = $.state.factor.scoreNeededOfLevel;

      let isWillSwitchToPassMode: boolean = false;

      if (score) {
        if (score >= target) {
          isWillSwitchToPassMode = true;
          $.state.factor.currentGameLevel++;
        }
      } else {
        $.state.factor.currentGameLevel = 1;
      }

      if (isWillSwitchToPassMode) {
        const level = $.state.factor.last.l;
        this.scoreLabel.string = String($.state.score);
        this.levelScoreLabel.string = String(target);
        this.levelLabel.string = level > 9 ? String(level) : '0' + level;
      } else {
        const level = $.state.factor.currentGameLevel;
        this.scoreLabel.string = String($.state.score);
        this.levelScoreLabel.string = String($.state.factor.scoreNeededOfLevel);
        this.levelLabel.string = level > 9 ? String(level) : '0' + level;
      }
    } else {
      // console.log('大厅没有分数展示');
    }
  }

  get score() {
    return $.state.score;
  }

  showCurrencies(visible: boolean) {
    this.goldenCurrencyAmountLabel.node.parent.active = visible;
    this.tokenCurrencyAmountLabel.node.parent.active = visible;
  }

  onModeSwitch() {
    const nodes = [...this.scoreDisplayer.children];
    if ($.state.mode === 'pass') {
      nodes.forEach((node) => {
        node.active = false;
      });
    } else {
      nodes.forEach((node) => {
        node.active = true;
      });
    }
  }

  onLoad() {
    $.ctx.tops = this;

    $.sb.on(
      'amount-change',
      () => {
        // console.log('coinAmount:', $.user.coinAmount);
        if (cc.director.getScene().name === 'Hall') {
          this.goldenCurrencyAmountLabel.string = String($.user.coinAmount.gold);
          this.tokenCurrencyAmountLabel.string = String($.user.coinAmount.token);
        }
      },
      this,
    );

    $.state.storage = [$.state.score];
    $.sb.exec('change-score');
    $.sb.emit('amount-change');
  }

  onExit() {
    console.log('on top Exit');
    $.state.factor.currentGameLevel = 1;
  }
}
