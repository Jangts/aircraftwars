# 配置与运行

## 环境与路径

使用 Node.js 24 或更新的 LTS、npm 11。Creator 工程目标为 3.8.8，项目路径是 `apps/client`。依赖安装和 npm 命令从本仓库根目录执行，唯一锁文件为根 `package-lock.json`。

`.env.example` 是配置模板，复制为根 `.env` 后填写自己的值；不要提交 `.env`。服务端 dev/start 脚本加载根 `.env`，构建客户端的脚本读取调用进程的环境变量。

| 变量                 | 必需性、默认值与要求                                                                               |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| `JANGTS_ORIGIN`      | 必需；官网来源，不带 API 路径、查询、账号密码或片段。正式环境 HTTPS，本机允许回环 HTTP             |
| `OAUTH_CLIENT_ID`    | 必需；官网站长登记返回的客户端 ID，不能自行编造                                                    |
| `OAUTH_REDIRECT_URI` | 必需；与官网登记逐字一致的游戏回调地址，例如 `http://localhost:3180/auth/callback`                 |
| `JWT_SECRET`         | 必需；至少 32 字符的独立随机密钥，同时用于游戏 JWT 和官网令牌加密；不要复用官网密钥                |
| `PORT`               | 默认 `3180`；服务端固定监听 `127.0.0.1`                                                            |
| `DATABASE_PATH`      | 可选；默认仓库根 `.local/aircraftwars.sqlite`                                                      |
| `CLIENT_BUILD_PATH`  | 可选；默认 `apps/client/build/web-mobile`                                                          |
| `COCOS_CREATOR`      | 客户端 CLI 构建时必需；已安装 Creator 的可执行文件绝对路径，通过 shell 环境设置，不是仅写入 `.env` |

两个可覆盖的文件路径建议使用绝对路径；相对路径按服务进程工作目录解析，npm workspace 脚本通常在 `apps/server` 执行。默认路径通过源码位置计算，不受调用工作目录影响。

更换 `JWT_SECRET` 会使现有游戏 JWT 无效，并使原密钥加密的官网令牌无法读取。密钥与游戏库一起纳入私有配置维护；轮换必须有明确会话失效处理，不能作为普通重启步骤。

## 登录配置

官网登记普通用户 OAuth 客户端，最小 scope 为 `profile`、客户端认证为 `none`，不需要 client secret。每个客户端只有一个精确回调，本机和正式环境分别登记；`localhost` 与 `127.0.0.1` 不相同，不能随意混用。

示例：本机游戏浏览器入口使用 `http://localhost:3180`，则登记并配置 `http://localhost:3180/auth/callback`。官网允许或拒绝授权后都返回该地址。游戏读写请求有 Origin 校验，因此浏览器入口来源也应与配置保持一致。

官网客户端登记需要真实站长身份。不要直接改官网数据库、借用 MCP 客户端，或将官网用户 JWT 配置为游戏令牌。

## 本机开发

```sh
npm ci
cp .env.example .env
# 编辑 .env：填写官网来源、client_id、回调与独立密钥。
npm run check
```

`check` 不需要 Creator。安装编辑器后，可以在 Creator 中打开 `apps/client`，以 Hall 为入口构建 Web Mobile。命令行构建也会指定并检查 Hall 入口。

也可通过 CLI 构建，下面的可执行路径仅为配置形状示例，须替换为本机实际路径：

```sh
export COCOS_CREATOR='/absolute/path/to/CocosCreator'
npm run build:client
npm run dev:server
```

浏览器访问 `http://localhost:3180`。游戏静态文件、回调与 API 使用同一来源。Creator 的直接预览不提供游戏 API，不能代替这一入口验证登录和结算。构建脚本只调用已有编辑器，不下载安装工具。

## 生产进程与数据维护

```sh
npm run build
npm start
```

`build` 先编译服务端，再调用 Creator 构建客户端；需要包含构建工具的依赖环境。运行进程需持久化 `.local` 和私有配置，服务端收到 SIGINT/SIGTERM 时先停止接收连接，再关闭 SQLite。项目不包含已配置的公网反向代理、证书或自动发布流水线，以上命令本身不代表公网部署。

SQLite 使用本机磁盘。备份采用 SQLite 一致性备份或停服后的完整快照；不要在写入进行时只复制主文件而忽略 WAL。恢复前停止写入并保留现有数据，确认数据库、密钥和来源账号映射相匹配，再恢复运行。普通重启和构建不清库，不自动合并官网与旧玩家身份。

## 故障定位

| 现象                  | 检查位置                                                                   |
| --------------------- | -------------------------------------------------------------------------- |
| 启动提示缺少配置      | 根 `.env`、Node 版本、实际执行的 dev/start 脚本                            |
| CLI 找不到编辑器      | shell 中的 `COCOS_CREATOR` 和可执行文件路径                                |
| 根地址 404、回调 503  | Web Mobile 构建是否存在、`CLIENT_BUILD_PATH` 是否正确                      |
| OAuth 授权失败        | 官网客户端登记、来源、回调逐字一致性、state/issuer、授权有效期             |
| 401                   | 当前游戏会话与对应官网会话是否仍有效；重新发起授权                         |
| 503                   | 官网 userinfo 可用性或客户端构建文件；按响应类型分别定位                   |
| 403                   | 浏览器 Origin 与 `OAUTH_REDIRECT_URI` 的来源是否一致                       |
| 409                   | 游戏余额；失败操作应无部分扣款或升级                                       |
| 429                   | 同一 IP 请求频率；当前服务未信任代理转发头，代理部署需单独设计真实来源策略 |
| 资源引用或旧 API 报错 | `npm run check:assets`、相关 `.meta` 与 Creator 控制台                     |

当前服务诊断输出到标准错误，客户端诊断在浏览器控制台。不记录登录凭据或完整授权 URL；收集排障材料前按[开发规范](development-standard.md)脱敏。界面、真实登录和游戏手感按[验收规范](verification-standard.md)分别验证。
