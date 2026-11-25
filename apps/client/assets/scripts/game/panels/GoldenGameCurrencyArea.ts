import Gold from '../../anim/Gold';
import * as cc from 'cc';
import * as $ from '../../util/global';

const { ccclass, property } = cc._decorator;

@ccclass('GoldenGameCurrencyArea')
export default class GoldenGameCurrencyArea extends cc.Component {
  @property(cc.Label)
  amountLabel: cc.Label = null;

  @property(cc.Node)
  anchorChipToss: cc.Node = null;

  @property(cc.Prefab)
  goldPrefab: cc.Prefab = null;

  goldNum: number = 0;
  coinNum: number = 0;

  initTossedChips(startPos: any) {
    var chip = cc.instantiate(this.goldPrefab);
    this.anchorChipToss.addChild(chip);
    chip.setPosition(startPos);
    chip.getComponent(Gold).play();
  }

  resetTossedChips() {
    this.anchorChipToss.removeAllChildren();
  }

  goldNumSum(type: string) {
    if (type === 'gold') {
      if ($.state.doubleAttack) {
        this.goldNum += $.state.factor.enemyAwardCoefficientOfLevel * 2 * 50;
      } else {
        this.goldNum += $.state.factor.enemyAwardCoefficientOfLevel * 50;
      }
      this.node.getChildByName('AmountLabel').getComponent(cc.Label).string =
        this.goldNum.toString();
    } else if (type === 'coin') {
      this.coinNum++;
      this.node
        .getParent()
        .getChildByName('TokenGameCurrencyArea')
        .getChildByName('AmountLabel')
        .getComponent(cc.Label).string = this.coinNum.toString();
    }
  }

  reset(tokenAward: number = 0) {
    this.goldNum = 0;
    this.coinNum = tokenAward;
    $.ctx.tops.goldenCurrencyAmountLabel.string = '0';
    $.ctx.tops.tokenCurrencyAmountLabel.string = this.coinNum.toString();

    if (tokenAward > 0) {
      setTimeout(() => $.msg('c001', tokenAward), $.configs.msgTimeout);
    }
  }
}
