<!--
同步影响报告（Sync Impact Report）
- 版本变更：1.0.0 → 1.0.1
- 原则变更：无（仅全文中文化，语义不变）
  - I. 统一接口返回结构（Unified API Response）
  - II. 统一业务异常处理（Unified Exception Handling）
  - III. 核心表审计字段（Audit Fields on Core Tables）
  - IV. 默认逻辑删除（Logical Delete by Default）
  - V. 重要操作日志（Operation Logging）
  - VI. 瘦 Controller（Thin Controllers）
  - VII. Service 业务编排（Service Orchestration）
  - VIII. Flyway 管理库表变更（Flyway-Managed Schema Changes）
- 新增章节：无
- 删除章节：无
- 需同步的模板：
  - ✅ .specify/templates/plan-template.md（已中文化）
  - ✅ .specify/templates/spec-template.md（已中文化）
  - ✅ .specify/templates/tasks-template.md（已中文化）
  - ✅ .specify/templates/constitution-template.md（已中文化）
  - ✅ .specify/templates/checklist-template.md（已中文化）
  - ⚠ README.md / docs/quickstart.md（尚不存在，待项目文档创建后补充）
- 后续 TODO：无
-->

# Peanut Easy Admin 项目宪章

## 核心原则

### I. 统一接口返回结构
所有 HTTP API 接口**必须**返回项目统一的响应结构（例如 code、message、data）。
Controller **不得**自行约定临时响应形态，也**不得**在成功或失败路径上绕过统一包装。
**理由**：前端与调用方依赖单一契约；不一致的响应结构会破坏错误处理、拦截器与 API 文档。

### II. 统一业务异常处理
所有业务异常**必须**表示为类型化的领域/应用异常，并由全局异常处理器（或等效的集中机制）统一处理。
对可预期的业务失败，Controller 与 Service **不得**自行 catch 后拼装原始错误体返回。
未捕获的技术异常也**必须**映射到统一响应结构。
**理由**：集中处理可保证错误码、提示文案与 HTTP 状态映射一致且可审计。

### III. 核心表必须包含审计字段
每张核心业务表**必须**包含标准审计字段（至少：created_at、created_by、updated_at、updated_by）。
新增实体与 Flyway 迁移**必须**通过框架约定（例如 MyBatis-Plus 元对象处理器）维护这些字段，
而不是在各查询中临时赋值。
**理由**：企业级后台需要可追溯「谁在何时改了什么」。

### IV. 删除默认使用逻辑删除
核心业务数据的删除**必须**默认使用逻辑删除（软删除，例如 deleted / deleted_at 标记）。
物理 DELETE **仅**在有明确理由时允许（例如临时缓存表、合规要求的彻底清除），
且**必须**在功能实现计划中文档化说明。
**理由**：软删除便于后台恢复数据，并保留历史完整性。

### V. 重要操作必须记录日志
重要操作**必须**以结构化操作/审计日志记录（谁、何时、做了什么、结果，以及相关业务标识）。
「重要」至少包括：认证/授权变更、核心实体的增删改、权限/角色变更，以及其他安全敏感操作。
**理由**：后台系统需要事后排查与合规举证能力。

### VI. Controller 不允许包含业务逻辑
Controller **仅**可处理 HTTP 相关职责：参数绑定、校验注解/入口校验、调用 Service、返回统一响应。
Controller **不得**包含业务规则、事务边界、多步骤编排或直接访问持久层。
**理由**：保持 API 层瘦薄、可测试，并避免业务逻辑重复。

### VII. Service 负责业务编排
Service **必须**承担业务编排：用例流程、事务边界、领域规则，以及跨 Mapper/仓储与其他 Service 的协调。
复杂流程**必须**落在 Service（或领域）层，而不是 Controller 或前端 UI 代码中。
**理由**：清晰分层可防止逻辑散落，并让规则可在多种入口复用。

### VIII. 数据库变更必须使用 Flyway 管理
所有数据库结构变更**必须**通过 Flyway 迁移脚本执行。
禁止对共享环境手工执行未纳入版本管理的 DDL，也禁止无文档的 schema 漂移。
迁移脚本**必须**可版本化、可评审，并在 Flyway 语义要求处保持幂等。
**理由**：可复现的 schema 历史是多环境企业交付的硬性要求。

## 技术栈

本项目为企业级后台管理系统。除非某功能计划明确记录并论证偏离，实现**必须**使用：

- **后端**：Java 17、Spring Boot 3.x、MyBatis-Plus
- **数据库**：MySQL 8，结构变更通过 Flyway
- **前端**：Vue 3、TypeScript

技术栈升级或替换需要修订本宪章，或在功能计划的「复杂度跟踪」中获批并说明迁移影响。

## 架构与质量门禁

- 合并前，接口响应与错误处理**必须**满足原则 I、II。
- 新增核心表/实体**必须**满足原则 III、IV（审计字段 + 逻辑删除），除非「复杂度跟踪」记录了例外。
- 变更重要业务或安全状态的功能**必须**满足原则 V（操作日志）。
- 代码评审**必须**拒绝 Controller 中的业务逻辑（VI），以及多步骤用例缺少 Service 编排（VII）。
- 涉及 schema 变更的 PR **必须**包含 Flyway 迁移（VIII）；评审者**必须**确认迁移文件存在且顺序正确。

## 治理

本宪章优先于相互冲突的非正式惯例与临时约定。修订**必须**：

1. 更新 `.specify/memory/constitution.md`，并按语义化版本 bump
   （MAJOR：删除/重定义原则；MINOR：新增或实质性扩展；PATCH：措辞澄清）。
2. 将变更同步到 Spec Kit 模板（`plan`、`spec`、`tasks`），并在同步影响报告注释中说明影响。
3. 将 **Last Amended（最后修订）** 设为修订当日（ISO 格式 `YYYY-MM-DD`）。

合规审查期望：

- `/speckit-plan` 的宪章检查**必须**以全部八条原则作为门禁。
- `/speckit-analyze` 与 `/speckit-converge` 将 MUST 违规视为 CRITICAL。
- 拉取请求与实现评审**必须**核验原则合规；无正当理由的复杂度**必须**记入计划的复杂度跟踪表。

**Version**: 1.0.1 | **Ratified**: 2026-07-20 | **Last Amended**: 2026-07-20
