enum parachutes {
  Bomb,
  Shots,
  LaserBullet,
  Acceleration,
  Shield,
  // MedicalPackage,
}

enum bullets {
  FiniteBullet,
  InfiniteBullet,
  LargeEnemyBullet,
  LargeEnemyMainBullet,
  LaserBullet,
  MediumEnemyBullet,
  SmallEnemyBullet,
}

let p = 0,
  b = 0;

export default {
  parachutes,
  parachuteModels: [
    {
      name: parachutes[p++] as resource,
      freq: 120, // 降落伞资源刷新时间
      poolAmount: 1, // 同屏最大数量
      delayMax: 30, // 延迟时间区间最大值
      delayMin: 0, // 延迟时间区间最小值，和最大值一起计算出降落伞首次掉落的时间，之后按周期掉落
      speedMax: 100, // 掉落最大速度
      speedMin: 50, // 掉落最小速度
    },
    {
      name: parachutes[p++] as resource,
      freq: 40,
      poolAmount: 1,
      delayMax: 20,
      delayMin: 0,
      speedMax: 100,
      speedMin: 50,
    },
    {
      name: parachutes[p++] as resource,
      freq: 70,
      poolAmount: 1,
      delayMax: 20,
      delayMin: 0,
      speedMax: 100,
      speedMin: 50,
    },
    {
      name: parachutes[p++] as resource,
      freq: 60,
      poolAmount: 1,
      delayMax: 40,
      delayMin: 10,
      speedMax: 100,
      speedMin: 50,
    },
    {
      name: parachutes[p++] as resource,
      freq: 80,
      poolAmount: 1,
      delayMax: 20,
      delayMin: 0,
      speedMax: 100,
      speedMin: 50,
    },
    // {
    //     name: parachutes[p++] as resource,
    //     freq: 30,
    //     poolAmount: 2,
    //     delayMax: 20,
    //     delayMin: 10,
    //     speedMax: 100,
    //     speedMin: 50,
    // }
  ],
  bullets,
  bulletModels: [
    {
      name: bullets[b++],
      belongs: 'player' as bulletGroup,
      poolAmount: 300,
      speed: 1500,
    },
    {
      name: bullets[b++],
      belongs: 'player' as bulletGroup,
      poolAmount: 20,
      speed: 1500,
    },
    {
      name: bullets[b++],
      belongs: 'enemy' as bulletGroup,
      poolAmount: 50,
    },
    {
      name: bullets[b++],
      belongs: 'boss' as bulletGroup,
      poolAmount: 20,
      speed: 1500,
    },
    {
      name: bullets[b++],
      belongs: 'player' as bulletGroup,
      poolAmount: 1,
      speed: 1500,
    },
    {
      name: bullets[b++],
      belongs: 'enemy' as bulletGroup,
      poolAmount: 30,
    },
    {
      name: bullets[b++],
      belongs: 'enemy' as bulletGroup,
      poolAmount: 30,
    },
  ],
  additions: {
    // 双倍
    Acceleration: {
      life: 12,
    },
    // 散弹
    Shots: {
      life: 12,
    },
    // 镭射弹
    LaserBullet: {
      life: 4,
    },
    // 防护盾
    Shield: {
      life: 6,
    },
  },
};
