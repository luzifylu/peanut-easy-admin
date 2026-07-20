---
name: "speckit-tasks"
description: "基于可用的设计产物，为功能生成可执行、按依赖排序的 tasks.md。"
compatibility: "需要带有 .specify/ 目录的 spec-kit 项目结构"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/tasks.md"
---


## 用户输入

```text
$ARGUMENTS
```

在继续之前，你 **必须** 考虑用户输入（若不为空）。

## 执行前检查

**检查扩展钩子（任务生成之前）**：
- 检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.before_tasks` 键下的条目
- 若 YAML 无法解析或无效，静默跳过钩子检查并正常继续
- 过滤掉 `enabled` 显式为 `false` 的钩子。没有 `enabled` 字段的钩子默认视为已启用。
- 对每个剩余钩子，**不要** 尝试解释或求值钩子的 `condition` 表达式：
  - 若钩子没有 `condition` 字段，或为 null/空，则将该钩子视为可执行
  - 若钩子定义了非空的 `condition`，则跳过该钩子，将条件求值留给 HookExecutor 实现
- 根据钩子命令名构造斜杠命令时，将点号（`.`）替换为连字符（`-`）。例如：`speckit.git.commit` → `/speckit-git-commit`。
- 对每个可执行钩子，根据其 `optional` 标志输出如下内容：
  - **可选钩子**（`optional: true`）：
    ```
    ## Extension Hooks

    **可选前置钩子**: {extension}
    Command: `/{command}`
    说明: {description}

    提示: {prompt}
    执行方式: `/{command}`
    ```
  - **强制钩子**（`optional: false`）：
    ```
    ## Extension Hooks

    **自动前置钩子**: {extension}
    正在执行: `/{command}`
    EXECUTE_COMMAND: {command}

    等待钩子命令的结果后再继续进入大纲。
    ```
    在输出上述块之后，你 **必须** 实际调用该钩子并等待其完成后再继续。调用方式应与你在本 agent/会话中亲自运行该命令时相同（实际调用可能与上方显示的字面 `{command}` id 不同，例如 skills 模式的 agent 可能以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会运行钩子。
- 若未注册任何钩子或 `.specify/extensions.yml` 不存在，则静默跳过

## 大纲

1. **设置**：从仓库根目录运行 `.specify/scripts/bash/setup-tasks.sh --json`，并解析 FEATURE_DIR、TASKS_TEMPLATE 以及 AVAILABLE_DOCS 列表。提供时 `FEATURE_DIR` 与 `TASKS_TEMPLATE` 必须为绝对路径。`AVAILABLE_DOCS` 是 `FEATURE_DIR` 下可用的文档名/相对路径列表（例如 `research.md` 或 `contracts/`）。对于参数中的单引号（如 "I'm Groot"），使用转义语法：例如 'I'\''m Groot'（或尽可能使用双引号："I'm Groot"）。

2. **加载设计文档**：从 FEATURE_DIR 读取：
   - **必需**：plan.md（技术栈、库、结构）、spec.md（带优先级的用户故事）
   - **可选**：data-model.md（实体）、contracts/（接口契约）、research.md（决策）、quickstart.md（测试场景）
   - **若存在**：加载 `.specify/memory/constitution.md` 以获取项目原则与治理约束
   - 注意：并非所有项目都有全部文档。根据可用内容生成任务。

3. **执行任务生成工作流**：
   - 加载 plan.md 并提取技术栈、库、项目结构
   - 加载 spec.md 并提取带优先级的用户故事（P1、P2、P3 等）
   - 若存在 data-model.md：提取实体并映射到用户故事
   - 若存在 contracts/：将接口契约映射到用户故事
   - 若存在 research.md：提取决策用于设置任务
   - 按用户故事组织生成任务（见下方任务生成规则）
   - 生成展示用户故事完成顺序的依赖图
   - 为每个用户故事创建并行执行示例
   - 校验任务完整性（每个用户故事具备全部所需任务，可独立测试）

4. **生成 tasks.md**：从 TASKS_TEMPLATE（来自上方 JSON 输出）读取任务模板并以其为结构。若 TASKS_TEMPLATE 为空，则回退到 `.specify/templates/tasks-template.md`。填充内容包括：
   - 来自 plan.md 的正确功能名称
   - 阶段 1：设置任务（项目初始化）
   - 阶段 2：基础任务（所有用户故事的阻塞性前置条件）
   - 阶段 3+：每个用户故事一个阶段（按 spec.md 中的优先级顺序）
   - 每个阶段包含：故事目标、独立测试标准、测试（若已请求）、实现任务
   - 最终阶段：打磨与横切关注点
   - 所有任务必须遵循严格的检查清单格式（见下方任务生成规则）
   - 每个任务的清晰文件路径
   - 展示故事完成顺序的依赖章节
   - 每个故事的并行执行示例
   - 实现策略章节（先做 MVP，增量交付）

## 强制执行后钩子

在向用户报告完成之前，你 **必须** 完成本节。

检查项目根目录是否存在 `.specify/extensions.yml`。
- 若不存在，或 `hooks.after_tasks` 下未注册任何钩子，则跳转到完成报告。
- 若存在，读取该文件并查找 `hooks.after_tasks` 键下的条目。
- 若 YAML 无法解析或无效，静默跳过钩子检查并继续进入完成报告。
- 过滤掉 `enabled` 显式为 `false` 的钩子。没有 `enabled` 字段的钩子默认视为已启用。
- 对每个剩余钩子，**不要** 尝试解释或求值钩子的 `condition` 表达式：
  - 若钩子没有 `condition` 字段，或为 null/空，则将该钩子视为可执行
  - 若钩子定义了非空的 `condition`，则跳过该钩子，将条件求值留给 HookExecutor 实现
- 根据钩子命令名构造斜杠命令时，将点号（`.`）替换为连字符（`-`）。例如：`speckit.git.commit` → `/speckit-git-commit`。
- 对每个可执行钩子，根据其 `optional` 标志输出如下内容：
  - **强制钩子**（`optional: false`）——你 **必须** 为每个强制钩子发出 `EXECUTE_COMMAND:`：
    ```
    ## Extension Hooks

    **自动钩子**: {extension}
    正在执行: `/{command}`
    EXECUTE_COMMAND: {command}
    ```
    在输出上述块之后，你 **必须** 实际调用该钩子并等待其完成后再继续。调用方式应与你在本 agent/会话中亲自运行该命令时相同（实际调用可能与上方显示的字面 `{command}` id 不同，例如 skills 模式的 agent 可能以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会运行钩子。
  - **可选钩子**（`optional: true`）：
    ```
    ## Extension Hooks

    **可选钩子**: {extension}
    Command: `/{command}`
    说明: {description}

    提示: {prompt}
    执行方式: `/{command}`
    ```

## 完成报告

输出已生成的 tasks.md 路径与摘要：
- 任务总数
- 每个用户故事的任务数
- 已识别的并行机会
- 每个故事的独立测试标准
- 建议的 MVP 范围（通常仅为用户故事 1）
- 格式校验：确认所有任务遵循检查清单格式（复选框、ID、标签、文件路径）

任务生成上下文：$ARGUMENTS

tasks.md 应可立即执行——每个任务必须足够具体，使 LLM 无需额外上下文即可完成。

## 任务生成规则

**关键**：任务 **必须** 按用户故事组织，以实现独立实现与测试。

**测试为可选**：仅在功能规格中明确请求，或用户要求 TDD 方法时，才生成测试任务。

### 检查清单格式（必需）

每个任务 **必须** 严格遵循此格式：

```text
- [ ] [TaskID] [P?] [Story?] Description with file path
```

**格式组成部分**：

1. **复选框**：始终以 `- [ ]` 开头（markdown 复选框）
2. **任务 ID**：按执行顺序的连续编号（T001、T002、T003...）
3. **[P] 标记**：仅当任务可并行时包含（不同文件、不依赖未完成任务）
4. **[Story] 标签**：仅用户故事阶段任务必需
   - 格式：[US1]、[US2]、[US3] 等（映射到 spec.md 中的用户故事）
   - 设置阶段：无故事标签
   - 基础阶段：无故事标签
   - 用户故事阶段：**必须** 有故事标签
   - 打磨阶段：无故事标签
5. **描述**：带确切文件路径的清晰操作

**示例**：

- ✅ 正确：`- [ ] T001 Create project structure per implementation plan`
- ✅ 正确：`- [ ] T005 [P] Implement authentication middleware in src/middleware/auth.py`
- ✅ 正确：`- [ ] T012 [P] [US1] Create User model in src/models/user.py`
- ✅ 正确：`- [ ] T014 [US1] Implement UserService in src/services/user_service.py`
- ❌ 错误：`- [ ] Create User model`（缺少 ID 与故事标签）
- ❌ 错误：`T001 [US1] Create model`（缺少复选框）
- ❌ 错误：`- [ ] [US1] Create User model`（缺少任务 ID）
- ❌ 错误：`- [ ] T001 [US1] Create model`（缺少文件路径）

### 任务组织

1. **来自用户故事（spec.md）** - 主要组织方式：
   - 每个用户故事（P1、P2、P3...）获得自己的阶段
   - 将所有相关组件映射到其故事：
     - 该故事所需的模型
     - 该故事所需的服务
     - 该故事所需的接口/UI
     - 若请求了测试：该故事专属的测试
   - 标记故事依赖（大多数故事应相互独立）

2. **来自契约**：
   - 将每个接口契约 → 映射到它所服务的用户故事
   - 若请求了测试：每个接口契约 → 在该故事阶段中实现之前的契约测试任务 [P]

3. **来自数据模型**：
   - 将每个实体映射到需要它的用户故事
   - 若实体服务多个故事：放入最早的故事或设置阶段
   - 关系 → 在相应故事阶段中的服务层任务

4. **来自设置/基础设施**：
   - 共享基础设施 → 设置阶段（阶段 1）
   - 基础/阻塞任务 → 基础阶段（阶段 2）
   - 故事专属设置 → 在该故事阶段内

### 阶段结构

- **阶段 1**：设置（项目初始化）
- **阶段 2**：基础（阻塞性前置条件 - **必须** 在用户故事之前完成）
- **阶段 3+**：按优先级顺序的用户故事（P1、P2、P3...）
  - 每个故事内：测试（若已请求）→ 模型 → 服务 → 端点 → 集成
  - 每个阶段应为完整、可独立测试的增量
- **最终阶段**：打磨与横切关注点

## 完成条件

- [ ] 已生成包含所有阶段、任务 ID 与文件路径的 tasks.md
- [ ] 扩展钩子已按上方「强制执行后钩子」中的规则分派或跳过
- [ ] 已向用户报告完成情况，包含任务数、故事分解与 MVP 范围
