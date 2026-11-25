import * as cc from 'cc';
import * as $ from '../global';
import Controller from '../../baseclasses/Controller';
import AudioManager from '../../common/AudioManager';
import HallCanvas from '../../hall/HallCanvas';
// import OverCanvas from '../hall/OverCanvas';
import GameCanvas from '../../game/GameCanvas';
import HttpRequester from './HttpRequester';
import PrefabsMap from '../../common/PrefabsMap';
import SpriteFramesMap from '../../common/SpriteFramesMap';

declare const window: Window & { wx?: any };

const crossSceneNodePool = new cc.NodePool();
let audioManager: AudioManager = null;
let prefabsMapNode: cc.Node,
  spriteFramesNode: cc.Node,
  audioManagerNode: cc.Node,
  msgBoxNode: cc.Node,
  netMaskNode: cc.Node;

export default class Helper extends Controller {
  requester: HttpRequester = new HttpRequester();

  get audioManager() {
    return audioManager;
  }

  store(key, value) {
    if (window.wx) {
      window.wx.setStorageSync(key, value);
    } else {
      localStorage.setItem(key, value);
    }
    return value;
  }

  restore(key) {
    if (window.wx) {
      return window.wx.getStorageSync(key);
    } else {
      return localStorage.getItem(key);
    }
  }

  initSceneCrossedNode(canvas: (HallCanvas | GameCanvas) & any) {
    try {
      if (crossSceneNodePool.size()) {
        prefabsMapNode = crossSceneNodePool.get();
        spriteFramesNode = crossSceneNodePool.get();
        audioManagerNode = crossSceneNodePool.get();
        msgBoxNode = crossSceneNodePool.get();
        netMaskNode = crossSceneNodePool.get();
      } else {
        prefabsMapNode = cc.instantiate(canvas.PrefabsMapPrefab);
        const prefabs: PrefabsMap = ($.ctx.prefabs = prefabsMapNode.getComponent(PrefabsMap));

        const [AMPrefab, MSPrefab, SFPrefab, NMPrefab] = prefabs.CrossSceneNodePrefabs;

        spriteFramesNode = cc.instantiate(SFPrefab);
        $.ctx.spriteFrames = spriteFramesNode.getComponent(SpriteFramesMap);

        audioManagerNode = cc.instantiate(AMPrefab);
        msgBoxNode = cc.instantiate(MSPrefab);
        netMaskNode = cc.instantiate(NMPrefab);
      }
      audioManager = audioManagerNode.getComponent(AudioManager);
      canvas.node.addChild(audioManagerNode);
      canvas.node.addChild(msgBoxNode);
      canvas.node.addChild(netMaskNode);
    } catch (error) {
      console.log('initSceneCrossedNode error:', error);
    }

    $.state.root = canvas;
  }

  recoverCrossSceneNode() {
    // console.log('回收', msgBoxNode, audioManagerNode);
    crossSceneNodePool.put(netMaskNode);
    crossSceneNodePool.put(msgBoxNode);
    crossSceneNodePool.put(audioManagerNode);
    crossSceneNodePool.put(spriteFramesNode);
    crossSceneNodePool.put(prefabsMapNode);
  }

  alert: (msg: string) => void = (msg: string) => console.log('msg:', msg);

  mask() {}

  unmask() {}

  // 生成节点
  generateNode(pool: cc.NodePool, prefab: cc.Prefab) {
    // let newNode = null;
    if (pool.size() > 0) {
      // 通过 size 接口判断对象池中是否有空闲的对象
      return pool.get();
    } else {
      // 如果没有空闲对象，也就是对象池中备用对象不够时，我们就用 cc.instantiate 重新创建
      const node = cc.instantiate(prefab);
      pool.put(node);
      return node;
    }
  }

  rebackNode(pool: cc.NodePool, node) {
    pool.put(node);
  }

  // 清空缓冲池
  clearAllPool() {
    // $.ctx.pools.ParachutePools = this.pools;
    Object.keys($.ctx.pools).forEach((namespace) =>
      Object.keys($.ctx.pools[namespace]).forEach((poolname) => {
        const pool = $.ctx.pools[namespace][poolname];
        pool.clear();
      }),
    );
  }

  switchAudioState(audioSwitchButton, audioSwitchButtonSpriteFrames) {
    $.state.audioState = Number(!$.state.audioState);
    audioManager.stopAll().play();
    this.audioManager.play('ButtonClick');
    const audioSwitchSprite = audioSwitchButton.node.getComponent(cc.Sprite);
    audioSwitchSprite.spriteFrame = audioSwitchButtonSpriteFrames[$.state.audioState];
  }

  switchVibrateState(vibrateSwitchButton, vibrateSwitchButtonSpriteFrames) {
    $.state.virbrateState = Number(!$.state.virbrateState);
    this.vibrate();
    const virbrateSwitchSprite = vibrateSwitchButton.node.getComponent(cc.Sprite);
    virbrateSwitchSprite.spriteFrame = vibrateSwitchButtonSpriteFrames[$.state.virbrateState];
  }

  vibrate() {
    if ($.state.virbrateState) {
      // 调用原生振动接口
      window.wx && window.wx.vibrateShort({});
    }
  }

  async share(info: string = '来玩飞机大战') {
    if (!navigator.share) {
      this.alert('当前浏览器不支持分享，请复制页面地址分享');
      return false;
    }
    try {
      await navigator.share({ title: '飞机大战', text: info, url: location.origin });
      return true;
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError'))
        console.error('share_failed', error);
      return false;
    }
  }

  onShare() {
    if (typeof activedOnShareCallback === 'function') {
      if (context) {
        activedOnShareCallback.call(context);
      } else {
        activedOnShareCallback();
      }
    }
  }

  setOnShareCallback(callback, ctx) {
    activedOnShareCallback = callback;
    context = ctx;
  }

  resetOnShareCallback() {
    activedOnShareCallback = defaultOnShareCallback;
  }

  destroyEnemiesAndTheirBullets() {
    $.ctx.enemies.clearEnemies(true);
    $.ctx.bullets.enemy.clearBullets();
  }
}

let defaultOnShareCallback = function () {
    // do nothing
  },
  activedOnShareCallback = defaultOnShareCallback,
  context = window;
