/** 用本机已安装的 Creator 构建 Web 客户端；不下载安装编辑器。 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const editor = process.env.COCOS_CREATOR;
if (!editor || !existsSync(editor)) {
  console.error(
    '设置 COCOS_CREATOR 为 Cocos Creator 3.8.8 可执行文件，再运行 npm run build:client。无需编辑器的检查使用 npm run check。',
  );
  process.exit(1);
}
const project = resolve('apps/client');
const lobbyScene = 'assets/senses/Hall.scene';
const { uuid } = JSON.parse(readFileSync(resolve(project, lobbyScene + '.meta'), 'utf8'));
const result = spawnSync(
  editor,
  ['--project', project, '--build', `platform=web-mobile;startScene=${uuid}`],
  { stdio: 'inherit', shell: false },
);
if (result.error) throw result.error;
if (![0, 36].includes(result.status)) process.exit(result.status || 1);
const output = resolve(project, 'build/web-mobile');
if (!existsSync(resolve(output, 'index.html'))) {
  console.error('Creator 未生成预期的 Web 入口，请检查构建日志。');
  process.exit(1);
}
const settings = JSON.parse(readFileSync(resolve(output, 'src/settings.json'), 'utf8'));
if (settings.launch?.launchScene !== `db://${lobbyScene}`) {
  console.error('Web Mobile 的启动场景应为 Hall，请检查构建日志。');
  process.exit(1);
}
