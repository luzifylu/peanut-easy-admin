# Git 提交规范

**适用范围**：本仓库全部提交  
**关联**：[Agents.md](../../Agents.md)、[后端开发规范](./backend-conventions.md)

采用 [Conventional Commits](https://www.conventionalcommits.org/) 风格，便于生成变更日志与快速定位历史。

---

## 1. 提交信息格式

```text
<type>(<scope>): <subject>

[optional body]

[optional footer]
```

| 部分 | 要求 |
|------|------|
| `type` | 必填，见下表 |
| `scope` | 可选，模块/目录缩写 |
| `subject` | 必填，简洁说明「做了什么 / 为什么」，不超过约 50 字；句末不加句号 |
| `body` | 可选，说明动机、方案、影响面；与 subject 空一行 |
| `footer` | 可选，关联 Issue、破坏性变更说明 |

**语言**：`subject` / `body` 优先使用中文；专有名词（Flyway、API、DTO）可保留英文。

---

## 2. type 一览

| type | 含义 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat(user): 新增用户分页查询接口` |
| `fix` | 缺陷修复 | `fix(auth): 修复刷新令牌过期未清理会话` |
| `docs` | 仅文档 | `docs(development): 补充 Git 提交规范` |
| `style` | 格式（不影响逻辑：空格、导入顺序等） | `style(backend): 统一 Import 顺序` |
| `refactor` | 重构（非功能、非修 bug） | `refactor(service): 抽取角色校验公共方法` |
| `perf` | 性能优化 | `perf(mapper): 用户列表查询增加覆盖索引` |
| `test` | 测试新增或修正 | `test(user): 补充创建用户校验用例` |
| `build` | 构建系统或依赖 | `build(backend): 升级 Spring Boot 至 3.x.y` |
| `ci` | CI 配置 | `ci: 增加后端单元测试流水线` |
| `chore` | 杂项（不影响 src / 测试的工具变动） | `chore: 补充 docs 子目录 .gitkeep` |
| `revert` | 回滚某次提交 | `revert: 回滚 feat(user): 新增用户分页查询接口` |

一次提交只对应一个主 `type`；若同时含功能与文档，以功能为主（`feat`），文档可在 body 中说明。

---

## 3. scope 建议

按改动主要落点选择，保持简短稳定：

| scope | 范围 |
|-------|------|
| `backend` | 后端通用 / 跨模块 |
| `frontend` | 前端通用 / 跨模块 |
| `user` / `auth` / `role` 等 | 具体业务模块 |
| `api` | 接口契约或 `docs/api` |
| `db` / `flyway` | 库表与迁移 |
| `docs` | 文档（也可用 type=`docs` 省略 scope） |
| `specify` | Spec Kit / 宪章 / `.specify` |

无合适 scope 时可省略：`fix: 修复空指针导致登录失败`。

---

## 4. subject 写法

**推荐**：

- `feat(auth): 支持基于角色的菜单权限校验`
- `fix(db): 修正用户表逻辑删除字段默认值`
- `docs: 修订宪章至 v1.0.1 并中文化模板`

**避免**：

- 含糊：`update`、`fix bug`、`改一下`
- 堆砌无关改动：一次提交同时大改前后端无关模块（应拆分）
- 描述实现细节过长：细节放 body

---

## 5. body 与 footer

body 适用于：

- 说明「为什么」而非复述 diff
- 列出破坏性影响、迁移步骤
- 关联多文件时的注意点

footer 常用：

```text
Refs: #123
Closes: #456
BREAKING CHANGE: 统一响应码成功值由 200 改为 0，客户端需同步
```

破坏性变更：`type` 后可加 `!`，并在 footer 写 `BREAKING CHANGE:`：

```text
feat(api)!: 统一成功响应码为 0

BREAKING CHANGE: 原先成功码 200 不再使用，前端拦截器需调整。
```

---

## 6. 提交粒度

- **原子性**：一个提交只做一件完整的事（一个功能点、一个修复、一次文档主题）。
- **可编译**：尽量保证每个提交在当前模块可构建（基础设施未齐前可放宽，但避免明显半截代码长期堆积）。
- **含迁移**：schema 变更与对应实体/Mapper 改动尽量同一提交或紧密相邻提交，并在信息中标明 `flyway` / `db`。
- **禁止**：提交密钥、本地 `.env`、IDE 私有配置、无关大文件。

---

## 7. 分支命名（建议）

与 Spec Kit 功能目录可独立；分支名建议：

```text
feat/<short-name>       # 功能
fix/<short-name>        # 修复
docs/<short-name>       # 文档
chore/<short-name>      # 杂项
```

示例：`feat/user-auth`、`fix/login-timeout`。

合并进主分支前：自测相关路径；涉及宪章 MUST 项时对照 [后端开发规范 §12](./backend-conventions.md) 检查清单。

---

## 8. 示例

```text
feat(user): 新增用户启用/停用接口

停用采用逻辑删除标记位，并写入操作日志。
包含 Flyway V12 迁移。

Refs: #78
```

```text
fix(auth): 修复并发登录时会话覆盖问题

在刷新令牌时按 userId 加锁，避免旧会话覆盖新会话。
```

```text
docs(development): 补充 Git 提交规范
```

```text
chore: 为 docs 空目录补充 .gitkeep
```

---

## 9. 评审时关注点

- [ ] type / subject 是否准确反映改动
- [ ] 是否应拆成多个提交
- [ ] 是否误提交敏感或生成物
- [ ] 含 DB 变更时是否附带 Flyway 脚本说明

**修订记录**：2026-07-20 初稿。
