/** 碰撞组及允许接触矩阵：只拥有战斗碰撞，不决定 UI 图层。 */
export const collisionGroups = [
  'default',
  'Bullet',
  'EnemyBullet',
  'Parachute',
  'Aircraft',
  'Enemy',
  'Laser',
] as const;
export const collisionPairs = [
  ['Bullet', 'Enemy'],
  ['EnemyBullet', 'Aircraft'],
  ['EnemyBullet', 'Laser'],
  ['Parachute', 'Aircraft'],
  ['Aircraft', 'Enemy'],
  ['Enemy', 'Laser'],
] as const;
