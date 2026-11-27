# Aircraft Wars

Jangts 飞机大战是独立的前后端 monorepo，包含大厅、竖版战斗、关卡与 Boss、道具、战机升级、签到和全站排行。客户端工程采用 Cocos Creator 3.8.8，服务端采用 Koa 和 SQLite；官网通过标准 OAuth 2.0 提供账号授权，游戏 API 使用独立 Bearer JWT。游戏不提供充值和好友排行。

未登录可直接开始单机游戏，最近成绩和最高分保存在当前浏览器。登录后可使用在线排行、签到、升级与续关，也可从大厅选择单机游戏。

| 目录                  | 职责                                          |
| --------------------- | --------------------------------------------- |
| `apps/client`         | Cocos 项目、场景、预制体、动画及客户端脚本    |
| `apps/server`         | OAuth 消费端、游戏 API、SQLite 事务与隔离测试 |
| `development/scripts` | 资源检查及本机 Creator 构建入口               |
| `docs`                | 项目参考、开发规范和维护记录                  |
| `.local`              | Git 忽略的本机数据库                          |

## 快速开始

使用 Node.js 24 或更新的 LTS、npm 11，从仓库根目录安装依赖并检查：

```sh
npm ci
npm run check
```

`check` 不需要 Creator，包含客户端类型检查、资源结构检查、服务端编译和隔离回归测试。

运行游戏时，将 `.env.example` 复制为根 `.env`，填写官网来源、登记返回的 client_id、精确回调和独立游戏密钥。示例回调为 `http://localhost:3180/auth/callback`；官网客户端认证为 `none`，不需要 client secret。

用已安装的 **Cocos Creator 3.8.8** 打开 `apps/client`，以 Hall 为入口构建 Web Mobile，然后运行：

```sh
npm run dev:server
```

浏览器访问 [飞机大战本机入口](http://localhost:3180)。游戏文件、OAuth 回调和 API 使用同一来源；Creator 直接预览不提供游戏 API。

完整配置、CLI 构建、生产进程和数据维护见[配置与运行](docs/operations.md)。

## 文档入口

- [文档导航](docs/README.md)：按项目参考、开发规范和维护记录查阅。
- [系统设计](docs/architecture.md)：客户端、服务端、官网和 SQLite 的边界。
- [接口与数据](docs/api.md)：认证、游戏请求、全站排行和数据事务。
- [开发规范](docs/development-standard.md)、[文档规范](docs/documentation-standard.md)、[检查与验收规范](docs/verification-standard.md)。
- [迁移与验收记录](docs/maintenance/migration-record.md)：源版本、历史检查证据与独立联调清单。
