/** 2D 尺寸与透明度由 Cocos 3 UI 组件拥有，避免修改 Node 原型。 */
import { Color, Label, Node, UITransform, UIOpacity } from 'cc';
export function ui(node: Node): UITransform {
  return node.getComponent(UITransform) || node.addComponent(UITransform);
}
export function opacity(node: Node): UIOpacity {
  return node.getComponent(UIOpacity) || node.addComponent(UIOpacity);
}

export function textLabel(parent: Node, name: string, text: string, y: number): Label {
  const node = new Node(name);
  node.layer = parent.layer;
  parent.addChild(node);
  node.setPosition(0, y);
  const label = node.addComponent(Label);
  label.string = text;
  label.fontSize = 32;
  label.lineHeight = 42;
  label.enableOutline = true;
  label.outlineColor = new Color(13, 32, 53);
  label.outlineWidth = 3;
  return label;
}
