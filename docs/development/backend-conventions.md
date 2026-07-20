# 后端开发规范

**适用范围**：`backend/` 工程（Java 17 + Spring Boot 3.x + MyBatis-Plus + MySQL 8 + Flyway）  
**权威依据**：[项目宪章](../../.specify/memory/constitution.md)  
**工程约定**：[Agents.md](../../Agents.md)

本文是宪章原则在后端落地的可执行约定。与宪章冲突时，以宪章为准。

---

## 1. 分层与包结构

推荐包结构（包名按实际工程替换）：

```text
.../controller/     # HTTP 入口
.../service/        # 业务编排（接口 + 实现可分 service / service.impl）
.../mapper/         # MyBatis-Plus Mapper
.../domain/         # entity、dto、enums、query 对象
.../common/         # 统一响应、异常、常量、工具、审计填充
```

依赖方向（禁止逆向依赖）：

```text
controller → service → mapper → DB
                ↘ domain / common
```

| 层 | 允许 | 禁止 |
|----|------|------|
| Controller | 参数绑定、Bean Validation、调用 Service、返回统一响应 | 业务规则、`@Transactional`、直接注入 Mapper、拼装业务错误体 |
| Service | 用例编排、事务、领域规则、调用 Mapper / 其他 Service、抛业务异常、写操作日志 | 依赖 HttpServlet*、返回特定 HTTP 状态码细节（由全局异常处理） |
| Mapper | SQL / MyBatis-Plus CRUD | 业务判断、事务边界 |
| domain | 实体、DTO、枚举、查询对象 | 访问 Spring Bean、发起远程调用 |
| common | 横切能力 | 具体业务用例逻辑 |

---

## 2. 命名约定

| 类型 | 约定 | 示例 |
|------|------|------|
| Controller | `*Controller` | `UserController` |
| Service 接口 / 实现 | `*Service` / `*ServiceImpl` | `UserService` / `UserServiceImpl` |
| Mapper | `*Mapper` | `UserMapper` |
| 实体 | 与表对应，避免无意义缩写 | `SysUser` |
| 入参 DTO | `*Request` / `*CreateRequest` / `*UpdateRequest` / `*Query` | `UserCreateRequest` |
| 出参 DTO | `*Response` / `*VO` | `UserResponse` |
| 业务异常 | `*Exception`，继承统一业务异常基类 | `BizException`、`UserNotFoundException` |
| Flyway 脚本 | `V{版本}__{描述}.sql` | `V1__create_sys_user.sql` |
| 包 / 目录 | 小写 | `controller`、`service` |

REST 路径：名词复数、小写中划线或小写；版本如需要放在路径前缀（如 `/api/v1`）。方法语义与 HTTP 动词一致。

---

## 3. 统一接口返回（宪章 I）

所有对外 HTTP 接口**必须**使用项目统一响应信封，不得另起结构。

推荐字段（实现时以 `common` 包中定义为准）：

| 字段 | 说明 |
|------|------|
| `code` | 业务/协议状态码（成功与失败均返回） |
| `message` | 可读提示 |
| `data` | 业务载荷；无数据可为 `null` 或省略（全项目统一一种） |

要求：

- Controller 成功路径通过统一包装返回（如 `R.ok(data)`）。
- 失败路径依赖全局异常处理写入同一信封，**禁止**在 Controller/Service 中手写 `Map` 错误体。
- 分页列表在 `data` 内使用统一分页结构（如 `records` / `total` / `page` / `size`），全项目一致。

---

## 4. 异常处理（宪章 II）

1. 可预期业务失败：抛出类型化业务异常（携带错误码与消息），由 `@RestControllerAdvice`（或等效机制）统一转换。
2. 参数校验失败（`MethodArgumentNotValidException` 等）：映射为统一失败响应，消息可读。
3. 未捕获技术异常：记录错误日志，映射为通用失败码，**不向客户端暴露堆栈**。
4. **禁止**：`catch (Exception e) { return R.fail(...); }` 作为常规业务失败路径；需要转换时重新抛出业务异常或交给全局处理。

错误码建议分区（示例，落地时写入 `docs/api/error-codes.md`）：

- `0` / `20000`：成功（二选一，全项目固定）
- `4xxxx`：客户端 / 业务可预期错误
- `5xxxx`：服务端未预期错误

---

## 5. Controller 规范（宪章 VI）

```text
正确：接收 → 校验 → service.xxx(...) → 统一响应
错误：在 Controller 里写 if 业务规则 / 开事务 / 调 Mapper / 拼错误 Map
```

其他约定：

- 使用构造器注入或必填依赖注入；避免字段 `@Autowired` 随意 mixed。
- 入参使用 DTO + `@Valid` / `@Validated`，不直接暴露实体作为写接口入参（除非只读且已评估）。
- 一个接口一个明确用例；复杂编排下沉 Service。

---

## 6. Service 规范（宪章 VII）

- 事务加在 Service 方法上（`@Transactional`），默认回滚 `RuntimeException`；只读查询可用 `readOnly = true`。
- 跨多个写操作的用例放在同一事务边界内，避免 Controller 串联多次写调用而无事务。
- 领域规则（唯一性、状态机、权限相关业务判断）写在 Service，不散落到 Mapper XML。
- 需要复用的规则抽私有方法或领域服务，避免复制粘贴。

---

## 7. 持久化、审计与逻辑删除（宪章 III、IV）

### 7.1 实体与表

核心业务表**必须**包含至少：

| 字段 | 说明 |
|------|------|
| `created_at` | 创建时间 |
| `created_by` | 创建人 |
| `updated_at` | 更新时间 |
| `updated_by` | 更新人 |
| 逻辑删除字段 | 如 `deleted`（全项目统一一种） |

通过 MyBatis-Plus 元对象处理器（或等效机制）自动填充审计字段，**禁止**在每个业务 SQL 里手工零散赋值。

### 7.2 删除

- 默认逻辑删除；查询默认过滤已删除数据。
- 物理 `DELETE` 仅允许临时表、缓存表或合规清理等场景，并在功能计划中书面说明。

### 7.3 Mapper

- 优先 MyBatis-Plus 提供的 CRUD；复杂 SQL 使用 XML 或注解，SQL 保持可读。
- 禁止在 XML 中写业务分支堆砌到难以维护；复杂条件在 Service 组装 Wrapper 或明确文档化。

---

## 8. Flyway（宪章 VIII）

- 所有 DDL（建表、改表、索引、初始化必要数据若需版本化）放入：  
  `backend/src/main/resources/db/migration/`
- 命名：`V{n}__{snake_case_description}.sql`，版本单调递增，已发布脚本**禁止修改**（只能新增版本）。
- 禁止对共享环境手工改库导致与脚本不一致。
- 评审 PR 时必须核对迁移文件是否齐全、顺序是否正确。

---

## 9. 操作日志（宪章 V）

下列操作**必须**记录结构化操作日志（谁、何时、做了什么、结果、业务主键等）：

- 登录 / 登出、认证失败（按安全策略）
- 用户 / 角色 / 权限变更
- 核心业务实体的创建、更新、删除
- 其他安全敏感或不可轻易回滚的操作

实现方式（注解切面 / 显式调用）由基础设施统一提供后，业务侧优先复用，避免各模块自建格式不一致的日志。

应用运行日志（info/warn/error）与操作审计日志职责分离：前者排障，后者合规与追溯。

---

## 10. 校验、安全与配置

- 写接口入参必须校验；敏感字段不落日志明文（密码、令牌等）。
- 权限校验在网关或统一鉴权组件中完成；Service 对越权访问做必要防护（按资源归属校验）。
- 配置分环境（`application-{profile}.yml`）；密钥不进仓库，使用环境变量或密钥管理。
- 对外 API 注意幂等（尤其支付/审批类；后台普通 CRUD 按业务需要）。

---

## 11. 测试建议

工程初始化后建议至少覆盖：

| 类型 | 关注点 |
|------|--------|
| 单元测试 | Service 核心规则、异常分支 |
| Web 测试 | Controller 契约、统一响应与校验错误 |
| 迁移抽检 | 新库执行 Flyway 能否干净升级 |

测试非宪章硬性门禁，但涉及统一响应、异常、审计与删除行为的变更，评审时应可说明如何验证。

---

## 12. 代码评审检查清单

提交 / Review 后端改动时核对：

- [ ] 接口是否统一响应信封，无临时 JSON 结构
- [ ] 业务失败是否走类型化异常 + 全局处理
- [ ] Controller 是否无业务逻辑、无直接 Mapper、无事务
- [ ] 多步骤写操作是否在 Service 事务内
- [ ] 新核心表是否含审计字段与逻辑删除
- [ ] 是否有对应 Flyway 脚本（若改 schema）
- [ ] 重要写操作是否记操作日志
- [ ] 入参是否校验；敏感信息是否脱敏

---

## 13. 相关文档

| 文档 | 说明 |
|------|------|
| [项目宪章](../../.specify/memory/constitution.md) | 不可协商的 MUST 原则 |
| [Agents.md](../../Agents.md) | 仓库目录与协作约定 |
| [docs/api/](../api/) | 接口契约与错误码（待充实） |
| [docs/database/](../database/) | 表设计与 Flyway 说明（待充实） |
| [docs/architecture/](../architecture/) | 架构决策（待充实） |

**修订记录**：2026-07-20 初稿，对齐宪章 v1.0.1。
