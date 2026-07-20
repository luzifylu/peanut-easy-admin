---
name: "speckit-plan"
description: "使用计划模板执行实现规划工作流，以生成设计产物。"
compatibility: "需要带有 .specify/ 目录的 spec-kit 项目结构"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/plan.md"
---


## 用户输入

```text
$ARGUMENTS
```

在继续之前，你 **必须** 考虑用户输入（若不为空）。

## 执行前检查

**检查扩展钩子（规划之前）**：
- 检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.before_plan` 键下的条目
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

1. **设置**：从仓库根目录运行 `.specify/scripts/bash/setup-plan.sh --json`，并解析 JSON 以获取 FEATURE_SPEC、IMPL_PLAN、SPECS_DIR、BRANCH。对于参数中的单引号（如 "I'm Groot"），使用转义语法：例如 'I'\''m Groot'（或尽可能使用双引号："I'm Groot"）。

2. **加载上下文**：读取 FEATURE_SPEC 与 `.specify/memory/constitution.md`。加载 IMPL_PLAN 模板（已复制）。

3. **执行计划工作流**：遵循 IMPL_PLAN 模板中的结构以：
   - 填写技术上下文（Technical Context）（将未知项标记为 "NEEDS CLARIFICATION"）
   - 根据宪章填写宪章检查（Constitution Check）章节
   - 评估门禁（若违规且无正当理由则 ERROR）
   - 阶段 0：生成 research.md（解决所有 NEEDS CLARIFICATION）
   - 阶段 1：生成 data-model.md、contracts/、quickstart.md
   - 设计完成后重新评估宪章检查（Constitution Check）

## 强制执行后钩子

在向用户报告完成之前，你 **必须** 完成本节。

检查项目根目录是否存在 `.specify/extensions.yml`。
- 若不存在，或 `hooks.after_plan` 下未注册任何钩子，则跳转到完成报告。
- 若存在，读取该文件并查找 `hooks.after_plan` 键下的条目。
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

命令在阶段 1 设计结束后结束。报告分支、IMPL_PLAN 路径以及已生成的产物。

## 阶段

### 阶段 0：大纲与研究

1. **从上方技术上下文（Technical Context）提取未知项**：
   - 对每个 NEEDS CLARIFICATION → 研究任务
   - 对每个依赖 → 最佳实践任务
   - 对每个集成 → 模式任务

2. **生成并分派研究 agent**：

   ```text
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **在 `research.md` 中汇总发现**，使用格式：
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**输出**：research.md，且所有 NEEDS CLARIFICATION 已解决

### 阶段 1：设计与契约

**前置条件：** `research.md` 已完成

1. **从功能规格提取实体** → `data-model.md`：
   - 实体名称、字段、关系
   - 来自需求的验证规则
   - 若适用，状态转换

2. **定义接口契约**（若项目有外部接口）→ `/contracts/`：
   - 识别项目向用户或其他系统暴露的接口
   - 按项目类型记录合适的契约格式
   - 示例：库的公共 API、CLI 工具的命令模式、Web 服务的端点、解析器的语法、应用的 UI 契约
   - 若项目纯属内部（构建脚本、一次性工具等）则跳过

3. **创建快速入门验证指南** → `quickstart.md`：
   - 记录可运行的验证场景，以证明功能端到端可用
   - 包含前置条件、设置命令、测试/运行命令以及预期结果
   - 使用指向契约与数据模型细节的链接或引用，而非重复它们
   - 不要包含完整实现代码、模型/服务/控制器主体、迁移或完整测试套件
   - 将该产物保持为验证/运行指南；实现细节属于 `tasks.md` 与实现阶段

**输出**：data-model.md、/contracts/*、quickstart.md

## 关键规则

- 文件系统操作使用绝对路径；文档中的引用使用项目相对路径
- 门禁失败或澄清未解决时 ERROR

## 完成条件

- [ ] 计划工作流已执行且设计产物已生成
- [ ] 扩展钩子已按上方「强制执行后钩子」中的规则分派或跳过
- [ ] 已向用户报告完成情况，包含分支、计划路径与已生成产物
