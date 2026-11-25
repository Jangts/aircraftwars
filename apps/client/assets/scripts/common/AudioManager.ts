import * as cc from 'cc';
import * as $ from '../util/global';

const { ccclass, property } = cc._decorator;

@ccclass('AudioManager')
export default class AudioManager extends cc.Component {
  @property({ type: cc.AudioClip })
  bgm: cc.AudioClip = null;

  @property({ type: cc.AudioClip })
  onButtonClickSound: cc.AudioClip = null;

  @property({ type: cc.AudioClip })
  onAchieveSound: cc.AudioClip = null;

  @property({ type: cc.AudioClip })
  onResourceReceivedSound: cc.AudioClip = null;

  @property({ type: cc.AudioClip })
  onTNTBombSound: cc.AudioClip = null;

  @property({ type: cc.AudioClip })
  onBulletShootSound: cc.AudioClip = null;

  @property({ type: cc.AudioClip })
  onSmallAirExlodingSound: cc.AudioClip = null;

  @property({ type: cc.AudioClip })
  onMediumAirExlodingSound: cc.AudioClip = null;

  @property({ type: cc.AudioClip })
  onBossFlyingSound: cc.AudioClip = null;

  @property({ type: cc.AudioClip })
  onLargeAirExlodingSound: cc.AudioClip = null;

  @property({ type: cc.AudioClip })
  onGameOverSound: cc.AudioClip = null;

  bossBGMID: number;
  private sources = new Map<number, cc.AudioSource>();
  private sourceId = 0;
  private playClip(clip: cc.AudioClip, loop: boolean, volume: number) {
    const source = this.node.addComponent(cc.AudioSource);
    source.clip = clip;
    source.loop = loop;
    source.volume = volume;
    const id = ++this.sourceId;
    this.sources.set(id, source);
    source.play();
    if (!loop) this.scheduleOnce(() => this.stopClip(id), Math.max(clip.getDuration(), 0.1) + 0.1);
    return id;
  }
  private stopClip(id: number) {
    const source = this.sources.get(id);
    if (source) {
      source.stop();
      source.destroy();
      this.sources.delete(id);
    }
  }

  onLoad() {
    // console.log('Audio Manager Loaded');
    this.stopAll().play();
  }

  play(type = undefined): number | undefined {
    if ($.state.audioState) {
      if (type) {
        if (type === 'BossFlying') {
          if (this.bossBGMID) {
            return;
          }
          return (this.bossBGMID = this.playClip(this.onBossFlyingSound, true, 1));
        }
        if (type === 'BulletShoot') {
          return this.playClip(this.onBulletShootSound, false, 0.3);
        }
        if (this['on' + type + 'Sound']) {
          return this.playClip(this['on' + type + 'Sound'], false, 1);
        }
        return;
      }

      if (cc.director.getScene().name === 'Game') {
        if ($.state.mode === 'pass') {
          if (typeof this.bossBGMID === 'undefined') {
            this.bossBGMID = this.playClip(this.onBossFlyingSound, true, 1);
          }
        }
        return this.playClip(this.bgm, true, 0.5);
      }
    }
  }

  stopBossBGMID() {
    this.stopClip(this.bossBGMID);
    delete this.bossBGMID;
  }

  stopAll() {
    for (const source of this.sources.values()) {
      source.stop();
      source.destroy();
    }
    this.sources.clear();
    delete this.bossBGMID;
    return this;
  }
}
