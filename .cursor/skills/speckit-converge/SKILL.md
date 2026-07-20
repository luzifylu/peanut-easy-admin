---
name: "speckit-converge"
description: "对照功能的规格、计划与任务评估当前代码库，并将任何尚未完成的工作作为新任务追加到 tasks.md，以便 implement 能够完成。"
compatibility: "需要带有 .specify/ 目录的 spec-kit 项目结构"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/converge.md"
---


## 用户输入

```text
$ARGUMENTS
```

在继续之前，你 **必须** 考虑用户输入（若非空）。

## 执行前检查

**检查扩展钩子（收敛前）**：

- 检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.before_converge` 键下的条目
- 若 YAML 无法解析或无效，静默跳过钩子检查并正常继续
- 过滤掉 `enabled` 显式为 `false` 的钩子。将没有 `enabled` 字段的钩子默认视为已启用。
- 对每个剩余钩子，**不要**尝试解释或求值钩子的 `condition` 表达式：
  - 若钩子没有 `condition` 字段，或为 null/空，则将该钩子视为可执行
  - 若钩子定义了非空 `condition`，跳过该钩子，将条件求值留给 HookExecutor 实现
- 从钩子命令名构造斜杠命令时，将点号（`.`）替换为连字符（`-`）。例如：`speckit.git.commit` → `/speckit-git-commit`。
- 对每个可执行钩子，根据其 `optional` 标志输出以下内容：
  - **可选钩子**（`optional: true`）：

    ```text
    ## 扩展钩子

    **可选前置钩子**：{extension}
    Command: `/{command}`
    说明：{description}

    提示：{prompt}
    执行方式：`/{command}`
    ```

  - **强制钩子**（`optional: false`）：

    ```text
    ## 扩展钩子

    **自动前置钩子**：{extension}
    正在执行：`/{command}`
    EXECUTE_COMMAND: {command}

    在继续到目标之前，等待钩子命令的结果。
    ```
    输出上述块之后，你 MUST 实际调用该钩子并等待其完成后再继续。调用方式应与你在本代理/会话中亲自运行该命令相同（实际调用形式可能与上方字面 `{command}` id 不同，例如 skills 模式代理会以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会执行钩子。

- 若未注册任何钩子或不存在 `.specify/extensions.yml`，静默跳过

## 目标

弥合功能规格、计划与任务所要求的内容与代码库当前实现之间的差距。将
`spec.md`、`plan.md` 与 `tasks.md` 作为意图的 **唯一来源**（宪章作为治理约束），
评估代码的当前状态，判定哪些需求、验收标准、计划决策与既有任务未满足、
不完整或仅部分满足，并将 **每一项剩余工作作为可追溯的新任务追加** 到
`tasks.md` 底部，以便 `/speckit-implement` 能够完成。本命令 MUST 仅在
已对当前 `tasks.md` 运行过 `/speckit-implement`，且 `/speckit-tasks` 已生成完整
`tasks.md` 之后运行。

这 **不是** diff 工具，也 **不** 跟踪变更。它相对于功能产物评估代码的
当前状态——无 git、无分支比较、无历史。

## 运行约束

**仅追加，绝不重写**：本命令 **唯一** 的写入是向 `tasks.md` 追加新的
`## Phase N: Convergence` 小节。它 MUST NOT：

- 以任何方式修改 `spec.md` 或 `plan.md`；
- 重写、重新编号、重排或删除任何既有任务（包括先前 Convergence 阶段的任务）；
- 修改、创建或删除任何应用代码——完成所追加的任务是 `/speckit-implement` 的职责。

当代码库已满足一切时，本命令 MUST 保持 `tasks.md`
**字节级不变**（不写空的 Convergence 标题）并报告干净结果。

**宪章权威**：项目宪章（`.specify/memory/constitution.md`）**不可协商**。
违反 MUST 原则的代码是最高严重性发现，并产生对应的修复任务。若宪章是未填写的模板，
优雅地跳过宪章检查而非失败。

## 执行步骤

### 1. 初始化收敛上下文

从仓库根目录运行一次 `.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks`，解析 JSON 得到 FEATURE_DIR 与 AVAILABLE_DOCS。推导绝对路径：

- SPEC = FEATURE_DIR/spec.md
- PLAN = FEATURE_DIR/plan.md
- TASKS = FEATURE_DIR/tasks.md
- CONSTITUTION = `.specify/memory/constitution.md`（若存在）
若 `spec.md`、`plan.md` 或 `tasks.md` 缺失，停止并给出清晰、可行动的消息，点名应运行的
前置命令（缺失规格用 `/speckit-specify`，缺失计划用 `/speckit-plan`，
缺失任务用 `/speckit-tasks`）。不要产出部分输出。
对于参数中的单引号（如 "I'm Groot"），使用转义语法：例如 'I'\''m Groot'（或尽可能使用双引号："I'm Groot"）。

### 2. 加载产物（渐进披露）

仅从每个产物加载必要的最少上下文：

**来自 spec.md：**

- 功能需求（FR-###）
- 成功标准（SC-###）——仅包含需要可构建工作的项；排除
  上线后结果指标与业务 KPI
- 用户故事及其验收场景
- 边界情况（若存在）

**来自 plan.md：**

- 架构/技术栈选择与技术决策
- 数据模型引用
- 阶段与具名触点（计划称将创建或编辑的文件/组件）
- 技术约束

**来自 tasks.md：**

- 任务 ID（用于计算下一个 ID 与下一阶段编号）
- 描述、阶段分组与引用的文件路径

**来自宪章（若非未填写的模板）：**

- 原则名称与 MUST/SHOULD 规范性陈述

### 3. 构建意图清单

创建内部模型（不要回显原始产物）：

- **需求清单**：每个 FR-### / SC-### / 用户故事验收场景一个稳定键
  （例如 `US1/AC2`），外加施加可构建义务的计划决策与宪章原则。
- **代码范围图**：从 `plan.md` 与 `tasks.md` 中点名的文件路径，加上对每个需求所描述概念的关键词
  搜索，推导评估范围内的源文件与组件集合。将评估限定于此——**不要**推断
  超出产物所定义的范围。

### 4. 评估代码库并分类发现

对意图清单中的每一项，检查范围内的当前代码，仅在存在缺口时产出
`Finding`。按 **缺口类型** 对每个发现分类：

- **`missing`**：所需工作在代码中完全缺失。
- **`partial`**：工作已存在但尚未完全满足需求 /
  验收标准 / 计划决策。
- **`contradicts`**：代码的行为与既定意图或宪章
  MUST 原则冲突。
- **`unrequested`**：代码包含规格、计划或任务未要求的工作
  （提出以供知晓——converge **不** 删除代码，仅追加一个任务以
  审查/说明理由或移除它）。

每个 `Finding` 记录：稳定 id、追溯的 `source-ref`、`gap-type`、
严重性，以及带证据（观察到的文件/区域）的简短可读描述。

**边界情况：**

- **几乎没有代码**：将整个指定范围视为 `missing` 剩余工作，
  而非失败。
- **无剩余项**：产出零发现，并遵循步骤 7 中的已收敛分支。

### 5. 分配严重性

- **CRITICAL**：违反宪章 MUST 原则，或阻断 P1 用户故事基线功能的
  `missing`/`contradicts` 缺口。
- **HIGH**：核心功能需求或验收标准上的 `missing` 或 `partial` 缺口。
- **MEDIUM**：次要需求上的 `partial` 缺口，或理由不清的
  `unrequested` 添加。
- **LOW**：轻微部分缺口、打磨，或低风险的 `unrequested` 添加。

### 6. 展示会话内发现摘要

在追加任何内容之前，输出精简的、按严重性分级的摘要（尚不写入文件）：

## 收敛发现

| ID | 缺口类型 | 严重性 | 来源 | 证据 | 剩余工作 |
|----|----------|----------|--------|----------|----------------|
| F1 | missing  | HIGH     | FR-008 | Example: no append-only guard detected in path/to/module.py when writing tasks.md | Add append-only enforcement |

**摘要指标：**

- 已检查的需求 / 验收标准
- 已检查的计划决策
- 已检查的宪章原则（或 "skipped — template"）
- 按缺口类型统计的发现（missing / partial / contradicts / unrequested）
- 按严重性统计的发现

### 7. 追加收敛任务（或报告已收敛）

**若存在一个或多个可行动发现**（`tasks_appended` 结果）：

按追加约定追加到 `tasks.md` 的 **末尾**：

1. 扫描所有既有任务 ID；令 `M` 为最大值。确定下一阶段编号 `N`
   （最高既有阶段 + 1）。
2. 写入单个新小节标题 `## Phase N: Convergence`。
3. 对每个可行动发现发出一条清单项，按 CRITICAL/HIGH 优先排序，分配
   零填充 ID `T{M+1:03d}, T{M+2:03d}, …`：

   ```markdown
   - [ ] T042 <imperative description> per <source-ref> (<gap-type>)
   ```

   `<source-ref>` 将任务追溯到其来源：例如 `FR-003`、`SC-002`、
   `US1/AC2`、`plan: storage decision`、`Constitution II`。

   `<gap-type>` 为 `missing`、`partial`、`contradicts`、`unrequested` 之一。

   宪章违规任务 MUST 最先发出，并描述为
   `CRITICAL`。
4. 绝不复用或重新编号既有 ID。若已存在先前的 Convergence 阶段，在其下方添加新的、
   单独编号的阶段——不要改动旧的。

**若无可行动发现**（`converged` 结果）：

- **完全不要**修改 `tasks.md`——不要写空阶段标题。
- 报告：**"✅ 已收敛 — 实现满足规格、计划与任务。"**
- 包含已检查内容的摘要计数。

### 8. 提供后续动作（交接）

- 在 `tasks_appended` 时：说明在哪个阶段下追加了多少任务，并建议
  运行 `/speckit-implement` 以完成它们；说明后续再运行 converge
  将发现更少或没有剩余项。
- 在 `converged` 时：建议继续审查 / 打开 PR。对本功能指定范围无需再跑
  implement。

### 9. 检查扩展钩子

产出结果之后，检查项目根目录是否存在 `.specify/extensions.yml`。

- 若存在，读取该文件并查找 `hooks.after_converge` 键下的条目
- 若 YAML 无法解析或无效，静默跳过钩子检查并正常继续
- 过滤掉 `enabled` 显式为 `false` 的钩子。将没有 `enabled` 字段的钩子默认视为已启用。
- 对每个剩余钩子，**不要**尝试解释或求值钩子的 `condition` 表达式：
  - 若钩子没有 `condition` 字段，或为 null/空，则将该钩子视为可执行
  - 若钩子定义了非空 `condition`，跳过该钩子，将条件求值留给 HookExecutor 实现
- 在列出任何钩子之前，先在会话中报告收敛结果（`converged` 或 `tasks_appended`），
  以便用户决定是否运行可选的后续命令。
- 从钩子命令名构造斜杠命令时，将点号（`.`）替换为连字符（`-`）。例如：`speckit.git.commit` → `/speckit-git-commit`。
- 对每个可执行钩子，根据其 `optional` 标志输出以下内容：
  - **可选钩子**（`optional: true`）：

    ```text
    ## 扩展钩子

    **可选钩子**：{extension}
    Command: `/{command}`
    说明：{description}

    提示：{prompt}
    执行方式：`/{command}`
    ```

  - **强制钩子**（`optional: false`）：

    ```text
    ## 扩展钩子

    **自动钩子**：{extension}
    正在执行：`/{command}`
    EXECUTE_COMMAND: {command}
    ```
    输出上述块之后，你 MUST 实际调用该钩子并等待其完成后再继续。调用方式应与你在本代理/会话中亲自运行该命令相同（实际调用形式可能与上方字面 `{command}` id 不同，例如 skills 模式代理会以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会执行钩子。

- 若未注册任何钩子或不存在 `.specify/extensions.yml`，静默跳过
