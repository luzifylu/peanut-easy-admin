# 数据字典设计

**模块**：系统管理 · 基础配置  
**当前阶段**：以 [`docs/prototype`](../prototype/) 交互原型为主；本文仅作后续 Flyway / 后端落地参考  
**对齐**：项目宪章（审计字段、逻辑删除、统一响应、操作日志）

> 可交互演示请打开原型「基础配置 → 数据字典」双栏页，勿以本文为当前交付物。

---

## 1. 目标与边界

### 1.1 目标

数据字典用于集中维护**可配置的枚举型业务取值**（标签 / 值），供后端校验、前端下拉/标签展示、报表映射复用，避免硬编码散落。

### 1.2 适用

- 状态类：用户状态、账号状态、启用停用等  
- 类型类：账号类型、菜单类型、操作类型等  
- 业务侧可扩展的码表（非强事务主数据）

### 1.3 不适用

- 需要独立生命周期与复杂关联的主数据（如组织树、商品 SKU）→ 独立业务表  
- 仅后端内部使用且永不变更的常量 → Java 枚举即可（可选同步一份只读字典便于运营查看）  
- 国际化文案主库（可后续扩展 `label_i18n`，首期不做）

---

## 2. 概念模型

采用「字典类型 + 字典项」两级结构：

```text
sys_dict（字典类型）
   └── 1 : N
sys_dict_item（字典项）
```

| 概念 | 说明 | 示例 |
|------|------|------|
| 字典类型 | 一组取值的命名空间，全局唯一编码 | `user_status` / 用户状态 |
| 字典项 | 某一类型下的具体选项 | `label=正常, value=1` |

**编码规则**：

- 字典类型 `dict_code`：小写字母 + 下划线，全局唯一，如 `user_status`  
- 字典项 `item_value`：在同一 `dict_code` 下唯一；建议短码或数字字符串，落库字段一般存 **value**，界面展示 **label**

```mermaid
erDiagram
  SYS_DICT ||--o{ SYS_DICT_ITEM : contains
  SYS_DICT {
    bigint id PK
    string dict_name
    string dict_code UK
    string status
    string remark
  }
  SYS_DICT_ITEM {
    bigint id PK
    bigint dict_id FK
    string dict_code
    string item_label
    string item_value
    int sort_no
    string status
  }
```

---

## 3. 表结构设计

字段命名与宪章一致：审计四字段 + 逻辑删除。字符集 `utf8mb4`，引擎 `InnoDB`。

### 3.1 字典类型 `sys_dict`

| 字段 | 类型 | 空 | 说明 |
|------|------|----|------|
| `id` | BIGINT | N | 主键，雪花/自增按项目统一策略 |
| `dict_name` | VARCHAR(64) | N | 字典名称（展示用） |
| `dict_code` | VARCHAR(64) | N | 字典编码，唯一 |
| `status` | TINYINT | N | `1` 正常 / `0` 停用；停用后前端下拉默认不返回 |
| `remark` | VARCHAR(255) | Y | 说明 |
| `created_at` | DATETIME(3) | N | 创建时间 |
| `created_by` | VARCHAR(64) | N | 创建人 |
| `updated_at` | DATETIME(3) | N | 更新时间 |
| `updated_by` | VARCHAR(64) | N | 更新人 |
| `deleted` | TINYINT | N | 逻辑删除：`0` 否 / `1` 是 |

索引：

- `uk_sys_dict_code`：`dict_code`（未删除维度下唯一；若采用「唯一含 deleted」策略，可用 `uk(dict_code, deleted)` 或应用层校验）  
- `idx_sys_dict_status`：`status`

### 3.2 字典项 `sys_dict_item`

| 字段 | 类型 | 空 | 说明 |
|------|------|----|------|
| `id` | BIGINT | N | 主键 |
| `dict_id` | BIGINT | N | 所属字典类型 ID |
| `dict_code` | VARCHAR(64) | N | 冗余编码，便于按 code 批量查询（与 `sys_dict.dict_code` 同步） |
| `item_label` | VARCHAR(64) | N | 展示标签 |
| `item_value` | VARCHAR(64) | N | 存储值 |
| `sort_no` | INT | N | 排序，越小越靠前，默认 `0` |
| `css_class` | VARCHAR(64) | Y | 可选：前端标签样式（如 `success` / `danger`） |
| `list_class` | VARCHAR(64) | Y | 可选：扩展样式 |
| `is_default` | TINYINT | N | 是否默认项：`0/1`，同一字典最多一个默认 |
| `status` | TINYINT | N | `1` 正常 / `0` 停用 |
| `remark` | VARCHAR(255) | Y | 说明 |
| `created_at` | DATETIME(3) | N | 审计 |
| `created_by` | VARCHAR(64) | N | 审计 |
| `updated_at` | DATETIME(3) | N | 审计 |
| `updated_by` | VARCHAR(64) | N | 审计 |
| `deleted` | TINYINT | N | 逻辑删除 |

索引：

- `idx_dict_item_dict_id`：`dict_id`  
- `idx_dict_item_code`：`dict_code`  
- `uk_dict_item_code_value`：`(dict_code, item_value)`（未删除范围内唯一）

### 3.3 示例 DDL（Flyway 草案）

落地时放入 `backend/src/main/resources/db/migration/`，版本号按序递增。

```sql
-- V__create_sys_dict.sql（示例，版本号实施时替换）

CREATE TABLE sys_dict (
  id          BIGINT       NOT NULL PRIMARY KEY,
  dict_name   VARCHAR(64)  NOT NULL,
  dict_code   VARCHAR(64)  NOT NULL,
  status      TINYINT      NOT NULL DEFAULT 1,
  remark      VARCHAR(255) NULL,
  created_at  DATETIME(3)  NOT NULL,
  created_by  VARCHAR(64)  NOT NULL,
  updated_at  DATETIME(3)  NOT NULL,
  updated_by  VARCHAR(64)  NOT NULL,
  deleted     TINYINT      NOT NULL DEFAULT 0,
  UNIQUE KEY uk_sys_dict_code (dict_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE sys_dict_item (
  id          BIGINT       NOT NULL PRIMARY KEY,
  dict_id     BIGINT       NOT NULL,
  dict_code   VARCHAR(64)  NOT NULL,
  item_label  VARCHAR(64)  NOT NULL,
  item_value  VARCHAR(64)  NOT NULL,
  sort_no     INT          NOT NULL DEFAULT 0,
  css_class   VARCHAR(64)  NULL,
  list_class  VARCHAR(64)  NULL,
  is_default  TINYINT      NOT NULL DEFAULT 0,
  status      TINYINT      NOT NULL DEFAULT 1,
  remark      VARCHAR(255) NULL,
  created_at  DATETIME(3)  NOT NULL,
  created_by  VARCHAR(64)  NOT NULL,
  updated_at  DATETIME(3)  NOT NULL,
  updated_by  VARCHAR(64)  NOT NULL,
  deleted     TINYINT      NOT NULL DEFAULT 0,
  KEY idx_dict_item_dict_id (dict_id),
  KEY idx_dict_item_code (dict_code),
  UNIQUE KEY uk_dict_item_code_value (dict_code, item_value)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## 4. 业务规则

1. **删除**：类型与项均逻辑删除；删除类型时须同时逻辑删除其下全部字典项（同一事务）。  
2. **停用类型**：该类型下项对「业务下拉接口」不可见；管理端列表仍可查看。  
3. **停用字典项**：下拉不返回；历史业务数据仍按原 value 展示（通过翻译接口或本地缓存 map）。  
4. **修改 `dict_code`**：原则上禁止；若必须变更，需迁移脚本 + 评估业务表引用。  
5. **修改 `item_value`**：原则上禁止（已落库引用会断裂）；允许改 `item_label` / `sort_no` / 样式。  
6. **内置字典**：`is_system=1`（可选字段，首期可用 `remark` 或编码白名单标识）不允许删除编码，仅允许改名称/排序/部分项标签。  
7. **操作日志**：字典类型与字典项的增删改、启停均记操作日志（宪章 V）。

---

## 5. 内置字典（初始化数据）

与当前原型对齐，建议首期种子数据：

| dict_code | dict_name | 字典项（label / value） |
|-----------|-----------|-------------------------|
| `user_status` | 用户状态 | 正常/`1`，停用/`0` |
| `account_type` | 账号类型 | 用户名密码/`password`，手机号/`mobile`，邮箱/`email`，第三方/`oauth` |
| `menu_type` | 菜单类型 | 目录/`dir`，菜单/`menu`，按钮/`button` |
| `operation_type` | 操作类型 | 新增/`create`，修改/`update`，删除/`delete`，查询/`query`，导出/`export`，授权/`auth` |
| `common_status` | 通用状态 | 正常/`1`，停用/`0`（配置/角色等复用） |

种子数据通过 Flyway `V__seed_sys_dict.sql` 插入，禁止手工改共享库。

---

## 6. 接口约定（草案）

统一响应信封；路径前缀示例 `/api/system/dicts`。

| 方法 | 路径 | 说明 | 权限建议 |
|------|------|------|----------|
| GET | `/api/system/dicts` | 分页查询字典类型 | `system:dict:list` |
| POST | `/api/system/dicts` | 新增类型 | `system:dict:add` |
| PUT | `/api/system/dicts/{id}` | 修改类型（不含 code） | `system:dict:edit` |
| PUT | `/api/system/dicts/{id}/status` | 启停 | `system:dict:edit` |
| DELETE | `/api/system/dicts/{id}` | 逻辑删除类型及项 | `system:dict:remove` |
| GET | `/api/system/dicts/{id}/items` | 管理端：某类型下全部项 | `system:dict:list` |
| POST | `/api/system/dicts/{id}/items` | 新增项 | `system:dict:edit` |
| PUT | `/api/system/dicts/items/{itemId}` | 修改项 | `system:dict:edit` |
| DELETE | `/api/system/dicts/items/{itemId}` | 逻辑删除项 | `system:dict:edit` |
| GET | `/api/system/dict-data/{dictCode}` | **业务下拉**：仅正常未删除项，按 sort_no | 登录即可或 `system:dict:query` |

`GET /dict-data/{dictCode}` 返回示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    { "label": "正常", "value": "1", "cssClass": "success", "default": true },
    { "label": "停用", "value": "0", "cssClass": "danger", "default": false }
  ]
}
```

---

## 7. 缓存与性能

- 按 `dict_code` 缓存下拉结果（本地 Caffeine / Redis，按项目统一缓存组件）。  
- 类型或项发生写操作后：**精确失效**该 `dict_code` 缓存。  
- 管理端列表可不走缓存或短 TTL，保证后台所见即所得。

---

## 8. 前端约定

- 列表页展示类型；「字典项」进入抽屉/子页维护项（与原型一致）。  
- 表单下拉统一通过 `dict-data/{code}` 加载，禁止页面硬编码选项（演示原型除外）。  
- 表格状态列：用 value → label 翻译；样式可映射 `css_class`。  
- TypeScript 类型建议：

```ts
interface DictItemOption {
  label: string
  value: string
  cssClass?: string
  default?: boolean
}
```

---

## 9. 后端落地检查清单

- [ ] Flyway：建表 + 种子数据  
- [ ] 实体含审计字段与 `@TableLogic`  
- [ ] Service：删类型级联删项；code/value 唯一校验  
- [ ] 写操作记操作日志  
- [ ] 下拉接口与管理接口权限分离  
- [ ] 缓存失效单测 / 手工验证  

---

## 10. 相关文档

| 文档 | 说明 |
|------|------|
| [项目宪章](../../.specify/memory/constitution.md) | 审计、逻辑删除、日志、Flyway |
| [后端开发规范](../development/backend-conventions.md) | 分层与接口约定 |
| [原型说明](../prototype/README.md) | 交互示意 |

**修订记录**：2026-07-20 初稿。
