import * as cc from 'cc';
import * as $ from '../util/global';
import Senses from './Senses';
import Bullet from './Bullet';

const { ccclass, property } = cc._decorator;

@ccclass('PrefabsController')
export default class PrefabsController extends cc.Component {
  ctx: Senses = null;

  pools: { [type: string]: cc.NodePool } = {};

  callbacks: { [type: string]: Function } = {};
}
