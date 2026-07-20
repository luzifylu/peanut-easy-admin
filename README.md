# Peanut Easy Admin

企业级后台管理系统（管理端）。本仓库采用前后端分离结构，并以项目宪章约束接口、分层、审计与数据库变更等硬性约定。

## 技术栈

| 层级 | 技术 |
|------|------|
| 后端 | Java 17、Spring Boot 3.x、MyBatis-Plus |
| 数据库 | MySQL 8，结构变更经 [Flyway](https://flywaydb.org/) |
| 前端 | Vue 3、TypeScript、Element Plus |

## 仓库结构

```text
peanut-easy-admin/
├── backend/          # 后端工程（Controller → Service → Mapper）
├── frontend/         # 前端工程（api / views / components）
├── database/         # 数据库相关（如 Flyway 脚本归档约定）
├── docs/             # 项目知识库
├── .specify/         # Spec Kit：宪章、模板与工作流
├── Agents.md         # 工程目录与协作约定
└── README.md         # 本文件
```

更细的包/目录说明见 [Agents.md](Agents.md)。

## 文档导航

| 文档 | 说明 |
|------|------|
| [项目宪章](.specify/memory/constitution.md) | 不可协商的开发原则（MUST） |
| [Agents.md](Agents.md) | 目录结构与工程约定 |
| [后端开发规范](docs/development/backend-conventions.md) | 分层、统一响应、异常、Flyway 等 |
| [Git 提交规范](docs/development/git-commit-conventions.md) | Conventional Commits 与分支命名 |
| [docs/](docs/) | 接口、架构、库表、产品、原型等知识库 |

## 宪章原则（摘要）

1. 统一接口返回结构  
2. 统一业务异常处理  
3. 核心表含审计字段  
4. 删除默认逻辑删除  
5. 重要操作记录日志  
6. Controller 不含业务逻辑  
7. Service 负责业务编排  
8. 数据库变更使用 Flyway  

完整条文见 [constitution.md](.specify/memory/constitution.md)。

## 快速开始

前后端工程尚在骨架阶段，初始化完成后按下列方式启动（占位说明，以实际脚本为准）：

### 环境要求

- JDK 17+
- Maven 3.8+
- Node.js 18+（建议 LTS）与 pnpm / npm / yarn 之一
- MySQL 8

### 后端（规划）

```bash
cd backend
# mvn spring-boot:run
```

### 前端（规划）

```bash
cd frontend
# pnpm install && pnpm dev
```

本地配置、环境变量等细节将补充在 [docs/development/](docs/development/)。

## 开发约定（摘要）

- 源码仅放在 `backend/`、`frontend/`，不要堆在仓库根目录。
- 后端：瘦 Controller、Service 编排、Mapper 持久化；schema 只走 Flyway。
- 前端：HTTP 请求统一经 `api/` 封装，组件不直连后端。
- 提交信息遵循 [Git 提交规范](docs/development/git-commit-conventions.md)；在 Cursor 中可调用 skill **`git-commit`** 按规范提交。

```text
feat(user): 新增用户分页查询接口
docs: 补充项目 README
```

## Spec Kit

本项目集成 Spec Kit，可用 `.cursor/skills/speckit-*` 进行规格 → 计划 → 任务 → 实现的流程。治理源头为 `.specify/memory/constitution.md`。

## 许可证

待定（未声明前仅限项目内部使用）。
