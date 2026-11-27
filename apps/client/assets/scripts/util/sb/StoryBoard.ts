import * as cc from 'cc';
import * as $ from '../global';
import SBTaskManager from './SBTaskManager';
import SBEventManager from './SBEventManager';
import observeScreen from './observeScreen';
import { battleSession, soloScores } from '../../runtime/battle-session';

const taskMgr = new SBTaskManager();
const eventMgr = new SBEventManager();

console.log(eventMgr);

/**
 * 故事板(sb) + 上下文与组件(ctx & com) + 全局状态(state)，组件注册上下文和事件监听，sb统一控制state，并改变组件状态。
 */
export default class StoryBoard {
  constructor() {
    observeScreen(this);
    createTasks();
    createEvents();
  }

  on(event, cb, ctx) {
    eventMgr.listenEvent(event, cb, ctx);
  }

  off(event, ctx) {
    if (typeof event === 'string') {
      eventMgr.removeListener(event, ctx);
    } else {
      eventMgr.removeListeners(event);
    }
  }

  emit(event) {
    eventMgr.dispatchEvent(event);
  }

  exec(task) {
    // console.log('task:', task);
    taskMgr.executeTask(task, this, eventMgr);
  }
}

function createTasks() {
  taskMgr.addTask('start', start);
  // taskMgr.addTask('destroyEnemiesAndTheirBullets', destroyEnemiesAndTheirBullets);
  taskMgr.addTask('pause', pause);
  taskMgr.addTask('resume', resume);
  taskMgr.addTask('change-score', changeScore);
  taskMgr.addTask('switch-mode', switchMode);
  taskMgr.addTask('pass', pass);
  taskMgr.addTask('continue', _continue);
  taskMgr.addTask('suspend', suspend);
  taskMgr.addTask('revive', revive);
  taskMgr.addTask('exit', exit);
}

function createEvents() {
  [
    'start',
    'score',
    'amount-change',
    'mode-change',
    'pass',
    'next',
    'award',
    'pause',
    'resume',
    'suspend',
    'revive',
    'continue',
    'over',
    'exit',
  ].forEach((event) => eventMgr.regEvent(event));
}

function start() {
  // console.log('start:');
  eventMgr.dispatchEvent('start');
  $.helper.audioManager.play();
}

function pause() {
  $.state.pauseState = true;
  eventMgr.dispatchEvent('pause');
  $.helper.audioManager.stopAll();
}

function resume() {
  cc.director.resume();
  $.state.pauseState = false;
  eventMgr.dispatchEvent('resume');
  $.helper.audioManager.play();
}

function changeScore() {
  const level = $.state.level;
  $.state.score += $.state.storage[0];
  eventMgr.dispatchEvent('score');
  if (level < $.state.level) {
    switchMode('pass');
  }
}

function switchMode(mode: gameMode = 'pass') {
  $.state.mode = mode;
  eventMgr.dispatchEvent('mode-change');
  $.ctx.tops.onModeSwitch();
}

function pass() {
  if ($.state.playerHP > 0) {
    const hp = $.state.hp;
    $.state.hp = Math.floor($.state.aircraftBaseHP * $.state.factor.playerHPCoefficientOfLevel);
    $.state.hpIncreasement = $.state.hp - hp;

    switchMode('integral');
    eventMgr.dispatchEvent('pass');
    // 因为要适配尺寸，所以暂停要在下一帧开始
    requestAnimationFrame(() => cc.director.pause());
  }
}

function _continue() {
  this.exec('resume');
  eventMgr.dispatchEvent('continue');
}

function suspend() {
  if ($.state.playerHP <= 0) {
    if (battleSession.mode === 'solo') soloScores.save($.state.score);
    eventMgr.dispatchEvent('suspend');
    $.helper.vibrate();
  }
}

function revive() {
  this.exec('continue');
  eventMgr.dispatchEvent('revive');
}

function exit() {
  if (cc.director.getScene().name === 'Game') {
    if (!battleSession.finish()) return;
    $.helper.clearAllPool();
    if (battleSession.mode === 'solo') {
      soloScores.save($.state.score);
    } else {
      void $.http.postScore().catch((error) => console.error('score_submit_failed', error));
    }
    $.state.reset();
    $.ctx.tops.onExit();
    eventMgr.dispatchEvent('over');
  }

  if (cc.director.getScene().name != 'Hall') {
    $.helper.audioManager.stopAll();
    $.helper.recoverCrossSceneNode();
    eventMgr.dispatchEvent('exit');
    eventMgr.clear();
    cc.director.loadScene('Hall', () => {
      $.helper.audioManager.play('GameOver');
    });
  }
}
