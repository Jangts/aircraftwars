/** 2D 尺寸与透明度由 Cocos 3 UI 组件拥有，避免修改 Node 原型。 */
import { Node, UITransform, UIOpacity } from 'cc';
export function ui(node: Node): UITransform {
  return node.getComponent(UITransform) || node.addComponent(UITransform);
}
export function opacity(node: Node): UIOpacity {
  return node.getComponent(UIOpacity) || node.addComponent(UIOpacity);
}
