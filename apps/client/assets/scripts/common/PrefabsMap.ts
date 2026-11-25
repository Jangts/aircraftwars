import * as cc from 'cc';
const { ccclass, property } = cc._decorator;

@ccclass('PrefabsMap')
export default class PrefabsMap extends cc.Component {
  @property(cc.Prefab)
  CrossSceneNodePrefabs: cc.Prefab[] = [];

  @property(cc.Prefab)
  AircraftPrefabs: cc.Prefab[] = [];

  @property(cc.Prefab)
  EnemyPrefabs: cc.Prefab[] = [];

  @property(cc.Prefab)
  BulletPrefabs: cc.Prefab[] = [];

  @property(cc.Prefab)
  ResourcesPrefabs: cc.Prefab[] = [];
}
