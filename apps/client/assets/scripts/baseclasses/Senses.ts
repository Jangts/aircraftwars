import * as cc from 'cc';
import * as $ from '../util/global';
import AssetsMap from './AssetsMap';

const { ccclass } = cc._decorator;

@ccclass('Senses')
export default class Senses extends AssetsMap implements ISenses {
  onLoad() {
    $.state.safeArea.resize(this.node);

    $.helper.initSceneCrossedNode(this);

    this.init();
  }

  init() {
    console.error('Must implement a self init method.');
  }
}
