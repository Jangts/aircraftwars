export default {
  play: {
    passAward: {
      hp: 50,
    },
    medicationRecovery: {
      hp: 25,
    },
    // shieldLift: 20
  },
  aircrafts: {
    '1': {
      code: 1,
      muzzles: [0], // 我机炮台X坐标，发射孔坐标数组
      mainMuzzle: 0, // 我机主炮台X坐标，单发弹和镭射弹的单靠发射孔
      bulletRate: 0.1, // 我机子弹刷新率
      // hp: 160,
      oncollide: [19, 0], // 我机招到撞击的损耗，[裸机, 带盾]，BOSS主力弹射击使用撞击的参数
      onshot: [1, 0], // 我机招到射击的损耗，[裸机, 带盾]
    },
    '2': {
      code: 2,
      muzzles: [-63, 0, 63],
      mainMuzzle: 0,
      bulletRate: 0.1,
      // hp: 180,
      oncollide: [18, 0],
      onshot: [1, 0],
    },
    '3': {
      code: 3,
      muzzles: [-50, 0, 50],
      mainMuzzle: 0,
      bulletRate: 0.08,
      // hp: 200,
      oncollide: [17, 0],
      onshot: [1, 0],
    },
    '4': {
      code: 4,
      muzzles: [-90, -50, 0, 50, 90],
      mainMuzzle: 0,
      bulletRate: 0.08,
      // hp: 240,
      oncollide: [16, 0],
      onshot: [2, 0],
    },
    '5': {
      code: 5,
      muzzles: [-90, -50, 0, 50, 90],
      mainMuzzle: 0,
      bulletRate: 0.08,
      // hp: 300,
      oncollide: [15, 0],
      onshot: [2, 0],
    },
  },
};
