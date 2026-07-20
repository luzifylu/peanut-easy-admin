---
name: "speckit-analyze"
description: "在任务生成之后，对 spec.md、plan.md 与 tasks.md 进行非破坏性的跨产物一致性与质量分析。"
compatibility: "需要带有 .specify/ 目录的 spec-kit 项目结构"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/analyze.md"
---


## 用户输入

```text
$ARGUMENTS
```

在继续之前，你 **必须** 考虑用户输入（若非空）。

## 执行前检查

**检查扩展钩子（分析前）**：
- 检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.before_analyze` 键下的条目
- 若 YAML 无法解析或无效，静默跳过钩子检查并正常继续
- 过滤掉 `enabled` 显式为 `false` 的钩子。将没有 `enabled` 字段的钩子默认视为已启用。
- 对每个剩余钩子，**不要**尝试解释或求值钩子的 `condition` 表达式：
  - 若钩子没有 `condition` 字段，或为 null/空，则将该钩子视为可执行
  - 若钩子定义了非空 `condition`，跳过该钩子，将条件求值留给 HookExecutor 实现
- 从钩子命令名构造斜杠命令时，将点号（`.`）替换为连字符（`-`）。例如：`speckit.git.commit` → `/speckit-git-commit`。
- 对每个可执行钩子，根据其 `optional` 标志输出以下内容：
  - **可选钩子**（`optional: true`）：
    ```
    ## 扩展钩子

    **可选前置钩子**：{extension}
    Command: `/{command}`
    说明：{description}

    提示：{prompt}
    执行方式：`/{command}`
    ```
  - **强制钩子**（`optional: false`）：
    ```
    ## 扩展钩子

    **自动前置钩子**：{extension}
    正在执行：`/{command}`
    EXECUTE_COMMAND: {command}

    在继续到目标之前，等待钩子命令的结果。
    ```
    输出上述块之后，你 MUST 实际调用该钩子并等待其完成后再继续。调用方式应与你在本代理/会话中亲自运行该命令相同（实际调用形式可能与上方字面 `{command}` id 不同，例如 skills 模式代理会以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会执行钩子。
- 若未注册任何钩子或不存在 `.specify/extensions.yml`，静默跳过

## 目标

在实现之前，识别三个核心产物（`spec.md`、`plan.md`、`tasks.md`）之间的不一致、重复、歧义与规格不足项。本命令 MUST 仅在 `/speckit-tasks` 已成功生成完整的 `tasks.md` 之后运行。

## 运行约束

**严格只读**：**不要**修改任何文件。输出结构化分析报告。提供可选的修复计划（用户必须明确批准后，才可手动调用任何后续编辑命令）。

**宪章权威**：项目宪章（`.specify/memory/constitution.md`）在本分析范围内 **不可协商**。宪章冲突自动视为 CRITICAL，需要调整规格、计划或任务——不得稀释、重新解释或静默忽略原则。若原则本身需要变更，必须在 `/speckit-analyze` 之外单独、显式地更新宪章。

## 执行步骤

### 1. 初始化分析上下文

从仓库根目录运行一次 `.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks`，解析 JSON 得到 FEATURE_DIR 与 AVAILABLE_DOCS。推导绝对路径：

- SPEC = FEATURE_DIR/spec.md
- PLAN = FEATURE_DIR/plan.md
- TASKS = FEATURE_DIR/tasks.md

若任一必需文件缺失，以错误消息中止（指示用户运行缺失的前置命令）。
对于参数中的单引号（如 "I'm Groot"），使用转义语法：例如 'I'\''m Groot'（或尽可能使用双引号："I'm Groot"）。

### 2. 加载产物（渐进披露）

仅从每个产物加载必要的最少上下文：

**来自 spec.md：**

- 概述/上下文
- 功能需求
- 成功标准（可度量结果——例如性能、安全、可用性、用户成功、业务影响）
- 用户故事
- 边界情况（若存在）

**来自 plan.md：**

- 架构/技术栈选择
- 数据模型引用
- 阶段
- 技术约束

**来自 tasks.md：**

- 任务 ID
- 描述
- 阶段分组
- 并行标记 [P]
- 引用的文件路径

**来自宪章：**

- 加载 `.specify/memory/constitution.md` 用于原则校验

### 3. 构建语义模型

创建内部表示（输出中不要包含原始产物全文）：

- **需求清单**：对每个功能需求（FR-###）与成功标准（SC-###），记录稳定键。存在显式 FR-/SC- 标识符时将其作为主键，并可选择派生祈使短语 slug 以提高可读性（例如 "User can upload file" → `user-can-upload-file`）。仅包含需要可构建工作的成功标准项（例如负载测试基础设施、安全审计工具），排除上线后结果指标与业务 KPI（例如 "Reduce support tickets by 50%"）。
- **用户故事/动作清单**：带验收标准的离散用户动作
- **任务覆盖映射**：将每个任务映射到一个或多个需求或故事（通过关键词推断 / 显式引用模式，如 ID 或关键短语）
- **宪章规则集**：提取原则名称与 MUST/SHOULD 规范性陈述

### 4. 检测遍次（令牌高效分析）

聚焦高信号发现。总计限制为 50 条；其余汇总到溢出摘要中。

#### A. 重复检测

- 识别近重复需求
- 将质量较低的表述标记为待合并

#### B. 歧义检测

- 标记缺乏可度量标准的模糊形容词（fast、scalable、secure、intuitive、robust）
- 标记未解决的占位符（TODO、TKTK、???、`<placeholder>` 等）

#### C. 规格不足

- 有动词但缺少对象或可度量结果的需求
- 缺少与验收标准对齐的用户故事
- 引用了规格/计划中未定义的文件或组件的任务

#### D. 宪章对齐

- 任何与 MUST 原则冲突的需求或计划要素
- 宪章要求但缺失的章节或质量关卡

#### E. 覆盖缺口

- 零关联任务的需求
- 未映射到需求/故事的任务
- 需要可构建工作的成功标准（性能、安全、可用性）未反映在任务中

#### F. 不一致

- 术语漂移（同一概念在不同文件中命名不同）
- 计划中引用但规格中缺失的数据实体（或反之）
- 任务排序矛盾（例如在无依赖说明的情况下，集成任务早于基础设置任务）
- 冲突的需求（例如一个要求 Next.js，另一个指定 Vue）

### 5. 严重性分配

使用以下启发式规则为发现定优先级：

- **CRITICAL**：违反宪章 MUST、缺失核心规格产物，或零覆盖且阻断基线功能的需求
- **HIGH**：重复或冲突的需求、模糊的安全/性能属性、不可测试的验收标准
- **MEDIUM**：术语漂移、缺失非功能任务覆盖、规格不足的边界情况
- **LOW**：文风/措辞改进、不影响执行顺序的轻微冗余

### 6. 产出精简分析报告

输出 Markdown 报告（不写入文件），结构如下：

## 规格分析报告

| ID | 类别 | 严重性 | 位置 | 摘要 | 建议 |
|----|----------|----------|-------------|---------|----------------|
| A1 | Duplication | HIGH | spec.md:L120-134 | Two similar requirements ... | Merge phrasing; keep clearer version |

（每条发现一行；生成以类别首字母为前缀的稳定 ID。）

**覆盖摘要表：**

| 需求键 | 有任务？ | 任务 ID | 备注 |
|-----------------|-----------|----------|-------|

**宪章对齐问题：**（若有）

**未映射任务：**（若有）

**指标：**

- 需求总数
- 任务总数
- 覆盖率 %（关联 >=1 个任务的需求）
- 歧义计数
- 重复计数
- 严重问题计数

### 7. 提供后续动作

在报告末尾输出简洁的后续动作块：

- 若存在 CRITICAL 问题：建议在 `/speckit-implement` 之前解决
- 若仅为 LOW/MEDIUM：用户可继续，但提供改进建议
- 提供明确的命令建议：例如 "Run /speckit-specify with refinement"、"Run /speckit-plan to adjust architecture"、"Manually edit tasks.md to add coverage for 'performance-metrics'"

### 8. 提供修复建议

询问用户："是否希望我针对前 N 个问题给出具体的修复编辑建议？"（**不要**自动应用。）

### 9. 检查扩展钩子

报告之后，检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.after_analyze` 键下的条目
- 若 YAML 无法解析或无效，静默跳过钩子检查并正常继续
- 过滤掉 `enabled` 显式为 `false` 的钩子。将没有 `enabled` 字段的钩子默认视为已启用。
- 对每个剩余钩子，**不要**尝试解释或求值钩子的 `condition` 表达式：
  - 若钩子没有 `condition` 字段，或为 null/空，则将该钩子视为可执行
  - 若钩子定义了非空 `condition`，跳过该钩子，将条件求值留给 HookExecutor 实现
- 从钩子命令名构造斜杠命令时，将点号（`.`）替换为连字符（`-`）。例如：`speckit.git.commit` → `/speckit-git-commit`。
- 对每个可执行钩子，根据其 `optional` 标志输出以下内容：
  - **可选钩子**（`optional: true`）：
    ```
    ## 扩展钩子

    **可选钩子**：{extension}
    Command: `/{command}`
    说明：{description}

    提示：{prompt}
    执行方式：`/{command}`
    ```
  - **强制钩子**（`optional: false`）：
    ```
    ## 扩展钩子

    **自动钩子**：{extension}
    正在执行：`/{command}`
    EXECUTE_COMMAND: {command}
    ```
    输出上述块之后，你 MUST 实际调用该钩子并等待其完成后再继续。调用方式应与你在本代理/会话中亲自运行该命令相同（实际调用形式可能与上方字面 `{command}` id 不同，例如 skills 模式代理会以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会执行钩子。
- 若未注册任何钩子或不存在 `.specify/extensions.yml`，静默跳过

## 运行原则

### 上下文效率

- **最少高信号令牌**：聚焦可行动发现，而非穷尽式文档
- **渐进披露**：增量加载产物；不要把全部内容倾倒进分析
- **令牌高效输出**：发现表限制为 50 行；汇总溢出部分
- **确定性结果**：在无变更时重新运行应产生一致的 ID 与计数

### 分析指南

- **绝不修改文件**（这是只读分析）
- **绝不臆造缺失章节**（若不存在，准确报告）
- **优先处理宪章违规**（这些始终为 CRITICAL）
- **用示例而非穷尽规则**（引用具体实例，而非泛化模式）
- **零问题时优雅报告**（发出带覆盖统计的成功报告）

## 上下文

$ARGUMENTS
