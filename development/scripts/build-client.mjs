/** 用本机已安装的 Creator 构建 Web 客户端；不下载安装编辑器。 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
const editor = process.env.COCOS_CREATOR;
if (!editor || !existsSync(editor)) {
  console.error(
    '设置 COCOS_CREATOR 为 Cocos Creator 3.8.8 可执行文件，再运行 npm run build:client。无需编辑器的检查使用 npm run check。',
  );
  process.exit(1);
}
const result = spawnSync(
  editor,
  ['--project', resolve('apps/client'), '--build', 'platform=web-mobile;debug=false'],
  { stdio: 'inherit', shell: false },
);
if (result.error) throw result.error;
if (![0, 36].includes(result.status)) process.exit(result.status || 1);
if (!existsSync(resolve('apps/client/build/web-mobile/index.html'))) {
  console.error('Creator 未生成预期的 Web 入口，请检查构建日志。');
  process.exit(1);
}
