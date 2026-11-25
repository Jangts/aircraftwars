import { collisionGroup, enableCollisions } from '../../runtime/collisions';
import * as cc from 'cc';
import * as $ from '../../util/global';
import Parachute from '../parachutes/Parachute';
import Enemy from '../enemies/Enemy';

const { ccclass, property } = cc._decorator;

@ccclass('Aircraft')
export default class Aircraft extends cc.Component {
  onLoad() {
    // 获取碰撞检测系统
    enableCollisions(this.node);
  }

  // 碰撞组件
  onCollisionEnter(other, self) {
    // if ($.state.mode === 'pass') {
    //     return;
    // }
    // console.log('onCollisionEnter', other.node.name);
    // 根据关卡升级敌机攻击力
    if (!$.state.panelStates.pass && !$.state.panelStates.over && !$.state.pauseState) {
      //console.log('HP:', $.state.playerHP, $.state.hp);
      if (collisionGroup(other.node) === 'Parachute') {
        const component = other.node.getComponent(Parachute);
        $.ctx.resources['receive' + component.type]();
      } else if (
        collisionGroup(other.node) === 'Enemy' ||
        collisionGroup(other.node) === 'EnemyBullet'
      ) {
        // console.log(collisionGroup(other.node));
        if (collisionGroup(other.node) === 'Enemy') {
          // console.log('----------------------------------------------------------------');
          // console.log('招到撞击 AAA');
          const component = other.node.getComponent(Enemy);
          if (component.explodeState === 1) {
            return;
          } else if (component.explodeState === -1) {
            component.explodeState = 1;
          }
          // console.log(other.node.name, Math.ceil($.ctx.formation.config.oncollide[Number($.state.shieldState)]));
          // console.log('招到撞击 BBB');
          $.state.playerHP -= Math.ceil(
            $.ctx.formation.config.oncollide[Number($.state.shieldState)],
          );
          $.helper.vibrate();
          this.onCollide();
        } else if (other.node.name === 'LargeEnemyMainBullet') {
          $.state.playerHP -= Math.ceil(
            $.ctx.formation.config.onshot[Number($.state.shieldState)] *
              $.state.factor.enemyAttractCoefficientOfLevel *
              3,
          );
          this.onCollide();
        } else {
          // console.log('$.state.level:', $.state.level);
          if (!$.state.shieldState && $.state.level > 1) {
            // console.log('大于第一关');
            $.state.playerHP--;
          }
          $.state.playerHP -= Math.ceil(
            $.ctx.formation.config.onshot[Number($.state.shieldState)] *
              $.state.factor.enemyAttractCoefficientOfLevel,
          );
        }

        this.onHPChange();
      }
    }
  }

  // 碰撞组件
  onCollisionStay(other, self) {
    // console.log('onCollisionEnter', other.node.name);
    // 根据关卡升级敌机攻击力
    if (!$.state.panelStates.pass && !$.state.panelStates.over && !$.state.pauseState) {
      if (collisionGroup(other.node) === 'Enemy') {
        // console.log('持续碰撞中 AAA');
        const component = other.node.getComponent(Enemy);
        if (component.explodeState === 1) {
          return;
        } else if (component.explodeState === -1) {
          component.explodeState = 1;
        }
        // console.log('持续碰撞中 BBB');
        $.state.playerHP -= Math.ceil(
          $.ctx.formation.config.oncollide[Number($.state.shieldState)] / 2,
        );
        // }

        this.onHPChange();
      }
    }
  }

  onHPChange() {
    if ($.state.playerHP > 0) {
      $.ctx.formation.updateHP();
    } else {
      $.state.playerHP = 0;
      $.ctx.formation.updateHP();
      const anim = this.getComponent(cc.Animation);
      const animName = 'Exploding' + $.user.userAircraftLevel;
      anim.play(animName);
      anim.on(cc.Animation.EventType.FINISHED, () => $.sb.exec('suspend'), $.sb);
    }
  }

  onCollide() {
    const anim = this.getComponent(cc.Animation);
    const animName = 'OnCollide' + $.user.userAircraftLevel;
    anim.play(animName);
    anim.on(cc.Animation.EventType.FINISHED, () => {
      const animName = 'Flying' + $.user.userAircraftLevel;
      anim.play(animName);
    });
  }
}
