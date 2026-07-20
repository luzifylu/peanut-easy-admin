# 实现计划：[FEATURE]

**分支**：`[###-feature-name]` | **日期**：[DATE] | **规格**：[link]

**输入**：来自 `/specs/[###-feature-name]/spec.md` 的功能规格说明

**说明**：本模板由 `/speckit-plan` 命令填充；其定义描述执行工作流。

## 摘要

[从功能规格提取：主要需求 + 研究得出的技术路线]

## 技术上下文

<!--
  必填：将本节内容替换为本项目的技术细节。
  以下结构仅作指导，用于推进迭代。
-->

**语言/版本**：Java 17（后端）/ TypeScript（前端）[或待澄清]

**主要依赖**：Spring Boot 3.x、MyBatis-Plus、Vue 3 [或待澄清]

**存储**：MySQL 8 + Flyway 迁移 [或待澄清]

**测试**：[例如 JUnit 5 + Spring Boot Test / Vitest + Vue Test Utils，或待澄清]

**目标平台**：企业后台 Web（浏览器 + JVM 服务端）[或待澄清]

**项目类型**：Web 应用（后端 + 前端）

**性能目标**：[领域相关，例如后台列表 p95 < 500ms，或待澄清]

**约束**：统一接口返回；全局异常处理；审计字段；逻辑删除；操作日志；瘦 Controller；Service 编排；仅允许 Flyway DDL [与宪章对齐]

**规模/范围**：[领域相关，例如内部管理员、N 个模块，或待澄清]

## 宪章检查

*门禁：必须在 Phase 0 研究前通过。Phase 1 设计完成后需再次复核。*

对照 `.specify/memory/constitution.md`（Peanut Easy Admin v1.0.1+）逐项核验：

- **I. 统一接口返回结构**：所有新增/变更接口使用标准响应结构
- **II. 统一业务异常处理**：业务失败使用类型化异常 + 全局处理器（禁止临时拼装错误体）
- **III. 审计字段**：新增核心表/实体包含创建/更新审计列
- **IV. 逻辑删除**：删除默认软删除；物理删除须记入复杂度跟踪
- **V. 操作日志**：重要变更（鉴权、核心实体 CRUD、角色/权限变更）须记日志
- **VI. 瘦 Controller**：Controller 仅绑定/校验/委托/返回 — 不含业务逻辑
- **VII. Service 业务编排**：多步骤与事务规则落在 Service 层
- **VIII. Flyway 管理库表**：结构变更仅通过 Flyway 迁移交付

任何有意违反**必须**在下方「复杂度跟踪」中列出。

## 项目结构

### 文档（本功能）

```text
specs/[###-feature]/
├── plan.md              # 本文件（/speckit-plan 输出）
├── research.md          # Phase 0 输出（/speckit-plan）
├── data-model.md        # Phase 1 输出（/speckit-plan）
├── quickstart.md        # Phase 1 输出（/speckit-plan）
├── contracts/           # Phase 1 输出（/speckit-plan）
└── tasks.md             # Phase 2 输出（/speckit-tasks — 非 /speckit-plan 创建）
```

### 源代码（仓库根目录）
<!--
  必填：将下方占位目录树替换为本功能的实际布局。
  删除未使用选项，并用真实路径展开所选结构（例如 apps/admin、packages/...）。
  最终交付的 plan 中不得保留「Option」标签。
-->

```text
# 本仓库默认：Web 应用（Spring Boot + Vue 3）
backend/
├── src/main/java/.../
│   ├── controller/     # 仅瘦 HTTP 层
│   ├── service/        # 业务编排
│   ├── mapper/         # MyBatis-Plus 持久化
│   ├── domain/         # 实体 / DTO
│   └── common/         # 统一响应、异常、审计辅助
├── src/main/resources/
│   ├── db/migration/   # Flyway 脚本（结构变更必填）
│   └── mapper/
└── src/test/

frontend/
├── src/
│   ├── api/
│   ├── views/
│   ├── components/
│   └── types/
└── tests/

# [未使用则删除] 选项：Mobile + API — 非本后台系统默认
```

**结构决策**：优先采用 backend/ + frontend/（或等价单体仓库布局）。
记录所选结构，并引用上方真实目录。

## 复杂度跟踪

> **仅当宪章检查存在必须说明理由的违规时填写**

| 违规项 | 为何需要 | 更简单方案被否决的原因 |
|--------|----------|------------------------|
| [例如第 4 个工程] | [当前需求] | [为何 3 个工程不够] |
| [例如 Repository 模式] | [具体问题] | [为何直接访问 DB 不够] |
