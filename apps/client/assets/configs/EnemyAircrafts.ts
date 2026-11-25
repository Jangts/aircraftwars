enum enemies {
  SmallAir,
  MediumAir,
  LargeAir,
}

let e = 0;

export default {
  enemies,
  enemyModels: [
    {
      name: enemies[e++] as enemytype,
      freq: 0.9, // 飞机刷新率
      poolAmount: 14, // 同屏最大值
      score: 5, // 飞机被击/撞毁时奖励玩家的得分
      hpBase: 2, // 飞机的血量
      hpIncrement: 2,
      speedMax: 200, // 飞机行进的最大速度
      speedMin: 150, // 飞机行进的最小速度
      bulletPositions: [0], // 飞机的炮台X坐标，发射孔坐标数组
      bulletType: 'SmallEnemyBullet',
      bulletGroup: 'enemy' as bulletGroup,
    },
    {
      name: enemies[e++] as enemytype,
      freq: 2.1,
      poolAmount: 6,
      score: 10,
      hpBase: 6,
      hpIncrement: 4,
      speedMax: 150,
      speedMin: 100,
      bulletPositions: [-50, 50],
      bulletType: 'MediumEnemyBullet',
      bulletGroup: 'enemy' as bulletGroup,
    },
    {
      name: enemies[e++] as enemytype,
      freq: 20,
      poolAmount: 1,
      score: 0,
      hpBase: 100,
      speedMax: 120,
      speedMin: 80,
      bulletPositions: [-90, 90],
      bulletType: 'LargeEnemyBullet',
      bulletGroup: 'boss' as bulletGroup,
    },
  ],
  enemyBullet: {
    rate: {
      enemy: 0.6,
      boss: 3,
    },
    speedMax: 1200,
    speedMin: 500,
  },
};
