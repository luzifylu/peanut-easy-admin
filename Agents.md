# Peanut Easy Admin — 工程目录结构及约定

企业级后台管理系统。权威治理规则见 `.specify/memory/constitution.md`。

## 技术栈

- **后端**：Java 17、Spring Boot 3.x、MyBatis-Plus
- **数据库**：MySQL 8，结构变更经 Flyway
- **前端**：Vue 3、TypeScript、Element-UI-PLUS

## 目录结构

```text
peanut-easy-admin/
├── backend/                 # 后端工程
│   └── src/main/
│       ├── java/.../
│       │   ├── controller/  # 瘦 HTTP 层（仅绑定/校验/委托/返回）
│       │   ├── service/     # 业务编排与事务边界
│       │   ├── mapper/      # MyBatis-Plus 持久化
│       │   ├── domain/      # 实体 / DTO
│       │   └── common/      # 统一响应、全局异常、审计辅助
│       └── resources/
│           ├── db/migration/  # Flyway 迁移（结构变更必填）
│           └── mapper/
├── frontend/                # 前端工程
│   └── src/
│       ├── api/             # 统一接口封装（禁止组件直连后端）
│       ├── views/           # 页面级视图
│       ├── components/      # 可复用组件
│       ├── types/           # TypeScript 类型
│       └── assets/          # 静态资源（图片、样式等）
└── docs/                    # 项目知识库
    ├── api/                 # 接口契约、响应结构、错误码
    ├── architecture/        # 分层架构、模块边界、关键决策
    ├── database/            # 表设计、审计/逻辑删除、Flyway
    ├── development/         # 本地启动、环境配置、开发流程
    ├── product/             # 产品需求、范围、业务规则
    └── prototype/           # 原型 / 交互稿索引
```

## 宪章原则（摘要）

实现与评审须遵守八条 MUST 原则：

1. 统一接口返回结构
2. 统一业务异常处理
3. 核心表含审计字段
4. 删除默认逻辑删除
5. 重要操作记录日志
6. Controller 不含业务逻辑
7. Service 负责业务编排
8. 数据库变更使用 Flyway

## 其他约定

- 文件与目录命名用小写字母与中划线/下划线，保持可读。
- 严禁在仓库根目录直接存放源码。
- 前后端接口通信由前端 `api/` 统一封装；后端 Controller 与 Service 分层隔离。
- 规范、流程与开发文档优先写入 `docs/`，建议 Markdown，重要约定及时更新。
- Git 提交遵循 [docs/development/git-commit-conventions.md](docs/development/git-commit-conventions.md)；可用 Cursor skill `git-commit` 按规范执行提交。
- 具体规范以 `docs/` 与项目宪章为准。
