# Aircraft Wars 协作约定

本目录是 Jangts 组织中的独立仓库。操作前同时遵守上级组织约定；依赖安装、Git、构建和测试在本仓库内执行，保留其他项目、原始游戏工程、既有改动、暂存状态与私有配置。

## 阅读入口

- 产品与运行：[README](README.md)、[文档导航](docs/README.md)、[配置与运行](docs/operations.md)。
- 设计与合同：[系统设计](docs/architecture.md)、[接口与数据](docs/api.md)。
- 修改规则：[开发规范](docs/development-standard.md)、[文档规范](docs/documentation-standard.md)、[检查与验收规范](docs/verification-standard.md)。
- 来源与验证证据：[迁移与验收记录](docs/maintenance/migration-record.md)。记录中的历史结果不等于当前修改已通过验证。

## 工程边界

前后端使用根 npm workspaces 和唯一 `package-lock.json`。Node.js 使用 24+，Creator 工程目标为 3.8.8。客户端运行代码与资源归 `apps/client`，服务端归 `apps/server`，构建和检查工具归 `development/scripts`；不跨项目导入实现或借用 node_modules。

可枚举的路由、碰撞组、状态和策略优先集中声明，由实际装配和校验消费。调整接口、命名、默认值或功能时，同步客户端、服务端、资源引用、合同、例子及相关检查，不能只改界面标签。

## 产品、身份与数据

游戏范围包含全站排行，不恢复充值或好友排行。引擎、平台和玩法的变更以当前用户指令为准，保留已有素材与操作语义；源码迁移不等于画面和手感已通过验收。

应用登录使用普通 JWT，通过 `Authorization: Bearer` 认证，不创建 Cookie 登录，不在 URL 传登录 JWT。官网 OAuth 仅用于普通账号 profile 授权，使用 PKCE、一次性 state、可信 issuer 和精确回调；不得借用 MCP/owner 授权、官网密码或官网 JWT 签名密钥。

SQLite 以 `(issuer, sub)` 映射账号，操作账号来自服务端会话，不信任客户端 uid 或账号余额。扣款、奖励、升级和存档保持事务，结算保持所属账号与幂等校验。现有单机结果校验不构成竞技防作弊。普通启动不清库，不通过昵称合并旧玩家和官网身份。

## 资源、日志与检查

Cocos 资源与 `.meta` 一起维护，不无故重建稳定 UUID；组件名和序列化引用须同步。节点尺寸、透明度和碰撞分别使用对应 Cocos 3 所有者，不修改 Node 原型恢复旧接口。

日志只保留诊断所需的事件、阶段、技术消息、堆栈与限制信息；不输出密钥、认证头、JWT、OAuth 令牌、授权码或 verifier。玩家提示与诊断分别维护，失败信息符合实际原因。

全面代码检查使用全局 `$comprehensive-code-review`，加载上文的游戏检查与验收规范。根据改动选择最小有效检查。纯文档整理检查格式、链接和合同，不自动运行全量测试或启动应用。无需编辑器的组合检查为 `npm run check`；Creator 构建和真实官网浏览器联调分别记录。不能将替身测试或结构检查说成真实运行通过。

临时输出放 `.tmp/`，本机配置和数据放 `.local/`，不提交凭据和构建产物。未经当前用户授权，不提交、推送、公开、创建远端或部署；不操作官网运行库或登记生产客户端。用户指令优先于本文件的一般工作约定。
