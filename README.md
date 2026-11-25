# Aircraft Wars

Jangts 飞机大战，独立的前后端 monorepo。保留原有飞机、敌机、Boss、道具、背景、音效及大厅素材，客户端采用 Cocos Creator 3.8.8，服务端采用 Koa 和 SQLite。官网通过标准 OAuth 2.0 提供账号授权，游戏 API 使用独立 Bearer JWT。

| 目录                  | 职责                                       |
| --------------------- | ------------------------------------------ |
| `apps/client`         | Cocos 项目、场景、预制体、动画及客户端脚本 |
| `apps/server`         | OAuth 消费端、游戏 API、SQLite 事务与测试  |
| `development/scripts` | 资源检查和本机 Creator 构建入口            |
| `.local`              | 本机游戏数据库，Git 忽略                   |

Node.js 使用 24 或更新的 LTS；npm 使用 11。各应用使用根目录唯一的 `package-lock.json`。

```sh
npm ci
npm run check
```

`check` 不需要 Cocos 编辑器，包含客户端类型检查、资源结构检查、服务端编译和隔离回归测试。

## 本机启动

1. 在官网端由站长登记普通 OAuth 客户端，回调精确设为 `http://localhost:3180/auth/callback`。本机与正式环境分别登记，客户端认证为 `none`，不需要 client secret。官网合同见相邻仓库的 `main/docs/api/oauth.md`。
2. 将 `.env.example` 复制为 `.env`，配置官网来源、登记返回的 `OAUTH_CLIENT_ID`、精确回调和至少 32 字符的独立 `JWT_SECRET`。游戏不使用官网 JWT 签名密钥，不读取官网数据库。
3. 安装编辑器后，用 **Cocos Creator 3.8.8** 打开 `apps/client`，以 Hall 为入口构建 Web Mobile；或者设置 `COCOS_CREATOR` 后运行 `npm run build:client`。
4. 从仓库根目录运行 `npm run dev:server`，在浏览器访问 [飞机大战本机入口](http://localhost:3180)。此入口同时提供游戏文件、OAuth 回调和 API。

生产模式先执行 `npm run build`，再执行 `npm start`。默认只监听 `127.0.0.1:3180`。服务器数据库默认位于仓库根 `.local/aircraftwars.sqlite`；可以用绝对路径环境变量 `DATABASE_PATH` 覆盖。

Creator 内的直接预览没有游戏 API。需要登录或检查结算时，应使用由游戏服务端提供的 Web 构建入口。CLI 不会下载或安装编辑器。

## 功能及验证边界

战斗、关卡、道具、签到、飞机升级、游戏结算、全站排行和存档使用游戏独立数据。游戏不提供充值和好友排行，相关入口、脚本及模式已移除。全站排行按最高分排序，同分按账号 ID 稳定排序，并显示当前玩家名次。Potato 登录、平台支付桥接、旧平台分数同步和客户端内置签名密钥均不再使用。

SQLite 使用 WAL、外键、非负余额约束与短事务，适用于当前单机部署。数据文件放在本机磁盘，不在网络共享盘上横向共享写入。游戏以 `(issuer, sub)` 映射官网身份，不自动把同名旧玩家合并为官网账号。

源版本、已执行检查及需要编辑器实机验证的项目见 [迁移记录](docs/migration-progress.md)。认证与数据说明见 [系统设计](docs/architecture.md)。
