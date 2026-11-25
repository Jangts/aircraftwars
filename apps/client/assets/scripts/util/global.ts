import * as cc from 'cc';
import Helper from './helper/Helper';
import Contexts from './Contexts';
import User from './state/User';
import GameState from './state/GameState';
import common from '../../configs/common';
import ResouceConfigs from '../../configs/ResouceConfigs';
import BackgroudConfigs from '../../configs/BackgroudConfigs';
import EnemyAircrafts from '../../configs/EnemyAircrafts';
import PlayerAirforce from '../../configs/PlayerAirforce';
import messages from '../../configs/messages';
import StoryBoard from './sb/StoryBoard';
import HttpRequester from './helper/HttpRequester';

export const sb: StoryBoard = new StoryBoard();
export const ctx: Contexts = new Contexts();
export const helper: Helper = new Helper();
export const http: HttpRequester = helper.requester;
export const state: GameState = new GameState();
export const user: User = state.user;
export const configs: IConfigs = {
  ...common,
  ...BackgroudConfigs,
  ...EnemyAircrafts,
  ...PlayerAirforce,
  ...ResouceConfigs,
  cocosConst: {
    hpbarWidths: {
      PlayerAir: 382,
      SmallAir: 50,
      MediumAir: 50,
      LargeAir: 152,
    },
  },
};

export function msg(code, ...values) {
  helper.alert(messages(code, ...values));
}

msg.raw = messages;

cc.game.frameRate = configs.frameRate || 60;

// for (let index = 0; index < 40; index++) {
//     const score = index ? state.factor.scoreNeededOfLevel : 0;
//     state.factor.currentGameLevel = index + 1;
//     const diff = state.factor.scoreNeededOfLevel - score;
//     console.log(
//         'level:', index + 1,
//         ', factor:', state.factor * 1,
//         ', score:', state.factor.scoreNeededOfLevel,
//         ', diff:', diff,
//         ', enemyScore:', state.factor.enemyScoreCoefficientOfLevel.toFixed(1),
//         ', smallAirCount:', Math.ceil(diff / state.factor.enemyScoreCoefficientOfLevel / 5),
//         ', enemyAttract:', state.factor.enemyAttractCoefficientOfLevel,
//         ', enemyHP:', state.factor.enemyHPCoefficientOfLevel.toFixed(2),
//         ', enemyAward:', state.factor.enemyAwardCoefficientOfLevel,
//         ', bossHP:', state.factor.bossHPCoefficientOfLevel,
//         ', playerHP:', state.factor.playerHPCoefficientOfLevel.toFixed(2),
//     );
// }
// state.factor.currentGameLevel = 1;
