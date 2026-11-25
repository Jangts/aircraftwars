import * as cc from 'cc';
import PrefabsController from './PrefabsController';

const { ccclass, property } = cc._decorator;

@ccclass('PrefabModel')
export default class PrefabModel extends cc.Component {
  ctx: PrefabsController = null;
}
