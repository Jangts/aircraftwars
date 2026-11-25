import * as cc from 'cc';
const { ccclass, property } = cc._decorator;

@ccclass('SpriteFramesMap')
export default class SpriteFramesMap extends cc.Component {
  // 地图素材组
  @property(cc.SpriteFrame)
  seasonSpriteFrames: cc.SpriteFrame[] = [];

  // 云素材组
  @property(cc.SpriteFrame)
  cloudSpriteFrames: cc.SpriteFrame[] = [];

  // 雾素材组
  @property(cc.SpriteFrame)
  fogSpriteFrames: cc.SpriteFrame[] = [];

  // 声音开关
  @property(cc.SpriteFrame)
  audioSwitchButtonSpriteFrames: cc.SpriteFrame[] = [];

  // 震动开关
  @property(cc.SpriteFrame)
  vibrateSwitchButtonSpriteFrames: cc.SpriteFrame[] = [];

  @property(cc.SpriteFrame)
  daysSpriteFrames: cc.SpriteFrame[] = [];

  @property(cc.SpriteFrame)
  daysSpriteFramesGray: cc.SpriteFrame[] = [];

  @property(cc.SpriteFrame)
  rankNumbersSpriteFrames: cc.SpriteFrame[] = [];

  // 空投素材
  @property(cc.SpriteFrame)
  parachutesSpriteFrames: cc.SpriteFrame[] = [];

  // 倒计时素材
  @property(cc.SpriteFrame)
  addtionsSpriteFrames: cc.SpriteFrame[] = [];
}
