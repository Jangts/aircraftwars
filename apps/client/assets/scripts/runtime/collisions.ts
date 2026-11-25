/** Cocos 3 2D 接触适配：把引擎事件传给原战斗组件，并维护持续接触。 */
import {
  _decorator,
  Component,
  Collider2D,
  Contact2DType,
  Node,
  PhysicsSystem2D,
  isValid,
} from 'cc';
import { collisionGroups, collisionPairs } from './collision-groups';
const { ccclass } = _decorator;
export function collisionGroup(node: Node): string {
  const value = node.getComponent(Collider2D)?.group;
  return collisionGroups.find((_, i) => 1 << i === value) || 'default';
}
export function enableCollisions(node: Node) {
  const system = PhysicsSystem2D.instance;
  system.enable = true;
  for (let i = 0; i < collisionGroups.length; i++) system.collisionMatrix[1 << i] = 0;
  for (const [a, b] of collisionPairs) {
    const x = 1 << collisionGroups.indexOf(a),
      y = 1 << collisionGroups.indexOf(b);
    system.collisionMatrix[x] |= y;
    system.collisionMatrix[y] |= x;
  }
  if (!node.getComponent(GameContacts)) node.addComponent(GameContacts);
}
type Receiver = Component & {
  onCollisionEnter?: (other: Collider2D, self: Collider2D) => void;
  onCollisionStay?: (other: Collider2D, self: Collider2D) => void;
};
@ccclass('GameContacts')
export class GameContacts extends Component {
  private contacts = new Map<Collider2D, Set<Collider2D>>();
  onLoad() {
    for (const c of this.node.getComponents(Collider2D)) {
      this.contacts.set(c, new Set());
      c.on(Contact2DType.BEGIN_CONTACT, this.begin, this);
      c.on(Contact2DType.END_CONTACT, this.end, this);
    }
  }
  private begin(self: Collider2D, other: Collider2D) {
    this.contacts.get(self)?.add(other);
    for (const c of this.node.getComponents(Component) as Receiver[])
      if (c.enabledInHierarchy) c.onCollisionEnter?.(other, self);
  }
  private end(self: Collider2D, other: Collider2D) {
    this.contacts.get(self)?.delete(other);
  }
  update() {
    for (const [self, others] of this.contacts)
      for (const other of [...others]) {
        if (!isValid(other) || !other.enabledInHierarchy || !other.node.activeInHierarchy) {
          others.delete(other);
          continue;
        }
        for (const c of this.node.getComponents(Component) as Receiver[])
          if (c.enabledInHierarchy) c.onCollisionStay?.(other, self);
      }
  }
  onDisable() {
    for (const set of this.contacts.values()) set.clear();
  }
  onDestroy() {
    for (const c of this.contacts.keys()) {
      if (isValid(c)) {
        c.off(Contact2DType.BEGIN_CONTACT, this.begin, this);
        c.off(Contact2DType.END_CONTACT, this.end, this);
      }
    }
    this.contacts.clear();
  }
}
