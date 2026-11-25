import Gold from '../../anim/Gold';
import { collisionGroup } from '../../runtime/collisions';
import { ui } from '../../runtime/ui';
import GoldenGameCurrencyArea from '../panels/GoldenGameCurrencyArea';
import { enableCollisions } from '../../runtime/collisions';
import * as cc from 'cc';
import * as $ from '../../util/global';

const { ccclass, property } = cc._decorator;
const RADIAN = Math.PI / 180;

@ccclass('Enemy')
export default class Enemy extends cc.Component {
  type: string;
  ctx: import('./EnemiesController').default;
  bulletGroup: bulletGroup;

  @property({
    type: cc.SpriteFrame,
    tooltip: '初始化图像',
  })
  initSpriteFrame: cc.SpriteFrame = null;

  @property(cc.Node)
  hpBar: cc.Node = null;

  speedMax: number = 0;
  speedMin: number = 0;
  speed: number = 0;
  score: number = 0;
  hp: number = 0;
  restHP: number = 0;
  bulletPositions: number[] = [0];
  bulletRate: number = 0.5;

  explodeState: number = 0;

  bulletType: string = '';

  attack: number = 0;

  canHorizontalMove: boolean = false;

  @property(cc.Prefab)
  prefab: cc.Prefab;
  @property(Number)
  rate: number = 0; //发射间隔
  @property(Number)
  speedBoss: number = 0; //移动速度
  @property(Number)
  rotation: number = 0;
  @property(Number)
  spinangle: number = 0;

  startConstruct(aircraft) {
    cc.log('im demo!');
    let self = this;
    self.schedule(() => {
      self.rotation += self.spinangle;
      self.rotation = self.rotation % 360;
      self.construct(self, aircraft);
    }, self.rate);
  }

  construct(self, aircraft) {
    //创建子弹
    let node = cc.instantiate(self.prefab);
    node.parent = aircraft.parent;
    node.position = {
      x: aircraft.position.x,
      y: aircraft.position.y - ui(aircraft).height / 2,
      z: 0,
    };
    // cc.log("rotation",self.rotation)
    node.angle = 180 - self.rotation;
    // cc.log('rotation node', node.rotation);

    //计算终点
    let endPoint = cc.v3();
    endPoint.x = cc.view.getVisibleSize().height * Math.sin(self.rotation * RADIAN);
    endPoint.y = cc.view.getVisibleSize().height * Math.cos(self.rotation * RADIAN);

    //计算飞行持续时间
    let distance = endPoint.subtract(node.position).length();
    let duration = distance / self.speedBoss;
    // cc.log('distance', distance);
    // cc.log('duration', duration);

    cc.tween(node)
      .by(duration, { position: endPoint })
      .call(() => {
        node.removeFromParent();
        node.destroy();
      })
      .start();
  }

  // LIFE-CYCLE CALLBACKS:
  onBeforeLoad() {}

  onLoad() {
    // console.log('onEnemyLoad');
    // 速度随机[speedMax, speedMin]
    this.onBeforeLoad();

    this.speed = Math.random() * (this.speedMax - this.speedMin + 1) + this.speedMin;
    enableCollisions(this.node);
    this.enemyInit();
    if ($.state.mode === 'pass') {
      this.schedule(this.startShoot, $.configs.enemyBullet.rate[this.bulletGroup] / 4);
    } else {
      this.schedule(this.startShoot, $.configs.enemyBullet.rate[this.bulletGroup]);
    }
  }

  // onDestroy() {
  //     console.log('onEnemyDestroy');
  // }

  // onEnable() {
  //     console.log('onEnemyLoad');
  // }

  // onDisable() {
  //     console.log('onEnemyDisable');
  //     this.unschedule(this.startShoot);
  // }

  enemyInit() {
    this.restHP = this.hp;
    // 找到node的Sprite组件
    let nSprite = this.node.getComponent(cc.Sprite);
    // 初始化spriteFrame
    if (nSprite.spriteFrame != this.initSpriteFrame) {
      nSprite.spriteFrame = this.initSpriteFrame;
    }
    if (this.hpBar) {
      this.hpBar.active = true;
      // console.log(this.type);
      ui(this.hpBar).width = $.configs.cocosConst.hpbarWidths[this.type];
    }
  }

  //碰撞检测
  onCollisionEnter(other, self) {
    // console.log('撞', this.explodeState);
    if (!$.state.panelStates.pass && !$.state.panelStates.over && !$.state.pauseState) {
      if (this.explodeState === 0) {
        if (this.node.y < ui(this.node.parent).height / 2) {
          let attack = $.state.playerAttack;
          if (collisionGroup(other.node) === 'Bullet') {
            // console.log('onCollisionEnter', this.restHP, this.hp);
            this.restHP -= attack;
            if ($.state.doubleAttack) {
              this.restHP -= attack;
            }
          } else if (collisionGroup(other.node) === 'Laser') {
            // console.log('onCollisionEnter', this.restHP, this.hp);
            this.restHP -= attack;
          } else if (collisionGroup(other.node) === 'Aircraft') {
            // console.log('>' + collisionGroup(other.node));
            this.restHP -= attack + 5;
          }

          this.beforeUpdateHP();
        }
      }
    }
  }

  onCollisionStay(other, self) {
    // console.log('撞', this.explodeState);
    if (!$.state.panelStates.pass && !$.state.panelStates.over && !$.state.pauseState) {
      if (this.explodeState === 0) {
        if (this.node.y < ui(this.node.parent).height / 2) {
          let attack = $.state.playerAttack;
          if (collisionGroup(other.node) === 'Laser') {
            this.restHP -= attack;
          }

          this.beforeUpdateHP();
        }
      }
    }
  }

  beforeUpdateHP() {
    if (this.restHP > 0) {
      this.updateHP();
    } else {
      this.restHP = 0;
      this.updateHP();
      this.explodingAnim();
    }
  }

  updateHP() {
    if (this.hpBar) {
      const total = this.hp;
      const rest = this.restHP;
      if (rest > 0) {
        ui(this.hpBar).width = (rest / total) * $.configs.cocosConst.hpbarWidths[this.type];
      }
    }
  }

  hideHPDisplayer() {
    if (this.hpBar) {
      this.hpBar.active = false;
    }
  }

  explodingAnim() {
    // 播放爆炸音效

    // console.log('炸前', this.explodeState);
    this.explodeState = -1;
    if (this.hpBar) {
      this.hpBar.active = false;
    }
    // console.log('炸后', this.explodeState);
    $.helper.audioManager.play(this.type + 'Exloding');
    let anim = this.getComponent(cc.Animation);
    let animName = this.type + 'Exploding';
    anim.play(animName);
    anim.on(cc.Animation.EventType.FINISHED, this.onHandleDestroy, this);

    // 摧毁后获得金币或代币
    this.addGoldOrCoin();
  }

  // 摧毁后获得金币或代币
  addGoldOrCoin() {
    let self = this;
    // var startPos = cc.v3((Math.random() - 0.5) * 2 * 50, (Math.random() - 0.5) * 2 * 50);
    // 随机一个数字
    let randNumber = Math.round(Math.random() * 100);
    let loadPrefab = '';
    let amountLabel = cc
      .find('Canvas/SafeArea/TopArea/GoldenGameCurrencyArea')
      .getComponent(GoldenGameCurrencyArea);
    if (randNumber < 10) {
      loadPrefab = '/anim/coinPrefab';
      amountLabel.goldNumSum('coin');
    } else {
      loadPrefab = '/anim/goldPrefab';
      amountLabel.goldNumSum('gold');
    }
    cc.resources.load(loadPrefab.replace(/^\//, ''), cc.Prefab, function (err, prefab) {
      if (err == null && prefab) {
        // let startPos = cc.v3(anchorChipToss.x,anchorChipToss.y);
        let gold = self.node;
        if (gold) {
          let node: cc.Node = cc.instantiate(prefab);
          if (node) {
            gold.addChild(node);
            // node.setPosition(startPos);
            node.getComponent(Gold).play();
          }
        }
      } else {
        cc.warn(err + 'prefab load error');
      }
    });
  }

  t: number = 0;
  update(dt) {
    if (this.restHP > 0) {
      // console.log(this.node.y, this.node.parent.height);
      if (this.canHorizontalMove) {
        this.node.x =
          ((ui(this.node.parent).width - ui(this.node).width) / 2) *
          Math.sin((this.t / 120) * Math.PI);
        // 高于某一高度，持续下降
        if (this.t > 0) {
          this.t++;
        } else {
          this.t--;
        }
      }

      if (this.node.y > ui(this.node.parent).height / 200 - ui(this.node).height + 100) {
        this.node.y -= dt * this.speed;
      }
      this.node.y -= dt * this.speed * 2;

      //出屏幕后 回收节点
      if (this.node.y < (ui(this.node.parent).height + ui(this.node).height) / -2) {
        $.ctx.enemies.destroyEnemy(this.node);
      }
    }
  }

  onHandleDestroy() {
    // Demo中零时使用，后续要使用对象池，参考bullet
    // console.log('消失', this.explodeState);
    $.ctx.enemies.destroyEnemy(
      this.node,
      Math.round(this.score * $.state.factor.enemyScoreCoefficientOfLevel),
    );
    if (this.node.name === 'MediumAir') {
      $.helper.vibrate();
    }
  }

  startShoot() {
    $.ctx.bullets.enemy.generateBullet(this.node, this.bulletType, this.bulletPositions);
  }
}
