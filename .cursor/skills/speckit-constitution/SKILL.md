---
name: "speckit-constitution"
description: "根据交互式或已提供的原则输入创建或更新项目宪章，并确保所有依赖模板保持同步。"
compatibility: "需要带有 .specify/ 目录的 spec-kit 项目结构"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/constitution.md"
---


## 用户输入

```text
$ARGUMENTS
```

在继续之前，你 **必须** 考虑用户输入（若不为空）。

## 执行前检查

**检查扩展钩子（宪章更新之前）**：
- 检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.before_constitution` 键下的条目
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

你正在更新位于 `.specify/memory/constitution.md` 的项目宪章。该文件是一个包含方括号占位符标记的模板（例如 `[PROJECT_NAME]`、`[PRINCIPLE_1_NAME]`）。你的任务是：(a) 收集/推导具体值，(b) 精确填充模板，以及 (c) 将任何修订传播到依赖产物中。

**注意**：若 `.specify/memory/constitution.md` 尚不存在，它应已在项目设置期间从 `.specify/templates/constitution-template.md` 初始化。若缺失，请先复制模板。

按以下执行流程操作：

1. 加载现有宪章 `.specify/memory/constitution.md`。
   - 识别每一个形如 `[ALL_CAPS_IDENTIFIER]` 的占位符标记。
   **重要**：用户可能需要比模板中更少或更多的原则。若指定了数量，请尊重该数量——遵循通用模板结构。你将相应地更新文档。

2. 为占位符收集/推导值：
   - 若用户输入（对话）提供了值，则使用该值。
   - 否则从现有仓库上下文推断（README、文档、若嵌入则参考先前宪章版本）。
   - 关于治理日期：`RATIFICATION_DATE` 是最初采纳日期（若未知则询问或标记 TODO），若有修改则 `LAST_AMENDED_DATE` 为今天，否则保留先前值。
   - `CONSTITUTION_VERSION` 必须按语义化版本规则递增：
     - MAJOR：向后不兼容的治理/原则删除或重新定义。
     - MINOR：新增原则/章节或实质性扩展指导。
     - PATCH：澄清、措辞、错别字修复、非语义性微调。
   - 若版本提升类型不明确，在最终确定前提出理由。

3. 起草更新后的宪章内容：
   - 将每个占位符替换为具体文本（不得留下方括号标记，除非项目有意保留尚未定义的模板槽位——对任何保留项须明确说明理由）。
   - 保留标题层级；注释在替换后可移除，除非仍能提供澄清性指导。
   - 确保每个原则章节包含：简洁的名称行、捕捉不可协商规则的段落（或项目符号列表），以及在不明显时给出明确理由。
   - 确保治理章节列出修订程序、版本策略和合规审查期望。

4. 一致性传播检查清单（将先前检查清单转为主动校验）：
   - 阅读 `.specify/templates/plan-template.md`，确保任何「宪章检查」（Constitution Check）或规则与更新后的原则一致。
   - 阅读 `.specify/templates/spec-template.md`，核对范围/需求对齐——若宪章新增/移除了强制章节或约束，则更新。
   - 阅读 `.specify/templates/tasks-template.md`，确保任务分类反映新增或移除的原则驱动任务类型（例如可观测性、版本管理、测试纪律）。
   - 阅读你所用 agent 已安装的每个 Spec Kit 命令文件（包括本文件）——命名为 `speckit.*` 或 `speckit-*`（点号或连字符取决于 agent），或以 skills 集成形式布局为 `speckit-<name>/SKILL.md`，例如位于 `.github/agents/`、`.github/skills/`、`.claude/skills/`，或你的 agent 等效命令目录——以核实在需要通用指导时，不残留过时引用（仅限 CLAUDE 或其他 agent 专用名称）。
   - 阅读任何运行时指导文档（例如 `README.md`、`docs/quickstart.md`，或若存在的 agent 专用指导文件）。更新对已变更原则的引用。

5. 生成同步影响报告（更新后作为 HTML 注释前置到宪章文件顶部）：
   - 版本变更：旧 → 新
   - 已修改原则列表（若重命名则为旧标题 → 新标题）
   - 新增章节
   - 移除章节
   - 需要更新的模板（✅ 已更新 / ⚠ 待处理）及文件路径
   - 若有故意推迟的占位符，列出后续 TODO。

6. 最终输出前的校验：
   - 无剩余未解释的方括号标记。
   - 版本行与报告一致。
   - 日期为 ISO 格式 YYYY-MM-DD。
   - 原则应声明式、可测试，且避免模糊用语（"should" → 在适当处以 MUST/SHOULD 及理由替换）。

7. 将完成的宪章写回 `.specify/memory/constitution.md`（覆盖）。

8. 向用户输出最终摘要，包含：
   - 新版本及提升理由。
   - 任何标记为需人工跟进的文件。
   - 建议的提交信息（例如：`docs: amend constitution to vX.Y.Z (principle additions + governance update)`）。

格式与风格要求：

- 使用与模板完全相同的 Markdown 标题（不要降低/提升层级）。
- 对较长的理由行进行换行以保持可读性（理想情况下 <100 字符），但不要用不自然的断行强制执行。
- 各章节之间保留一个空行。
- 避免行尾空白。

若用户仅提供部分更新（例如仅修订一条原则），仍须执行校验与版本决策步骤。

若缺少关键信息（例如批准日期确实未知），插入 `TODO(<FIELD_NAME>): explanation` 并在同步影响报告的推迟项中列出。

不要创建新模板；始终在现有的 `.specify/memory/constitution.md` 文件上操作。

## 执行后检查

**检查扩展钩子（宪章更新之后）**：
检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.after_constitution` 键下的条目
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

    **可选钩子**: {extension}
    Command: `/{command}`
    说明: {description}

    提示: {prompt}
    执行方式: `/{command}`
    ```
  - **强制钩子**（`optional: false`）：
    ```
    ## Extension Hooks

    **自动钩子**: {extension}
    正在执行: `/{command}`
    EXECUTE_COMMAND: {command}
    ```
    在输出上述块之后，你 **必须** 实际调用该钩子并等待其完成后再继续。调用方式应与你在本 agent/会话中亲自运行该命令时相同（实际调用可能与上方显示的字面 `{command}` id 不同，例如 skills 模式的 agent 可能以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会运行钩子。
- 若未注册任何钩子或 `.specify/extensions.yml` 不存在，则静默跳过
