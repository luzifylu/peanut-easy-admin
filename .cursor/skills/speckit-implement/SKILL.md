---
name: "speckit-implement"
description: "通过处理和执行 tasks.md 中定义的所有任务来落实实现计划"
compatibility: "需要带有 .specify/ 目录的 spec-kit 项目结构"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/implement.md"
---


## 用户输入

```text
$ARGUMENTS
```

在继续之前，你 **必须** 考虑用户输入（若非空）。

## 执行前检查

**检查扩展钩子（实现前）**：
- 检查项目根目录是否存在 `.specify/extensions.yml`。
- 若存在，读取该文件并查找 `hooks.before_implement` 键下的条目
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

    在继续到大纲之前，等待钩子命令的结果。
    ```
    输出上述块之后，你 MUST 实际调用该钩子并等待其完成后再继续。调用方式应与你在本代理/会话中亲自运行该命令相同（实际调用形式可能与上方字面 `{command}` id 不同，例如 skills 模式代理会以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会执行钩子。
- 若未注册任何钩子或不存在 `.specify/extensions.yml`，静默跳过

## 大纲

1. 从仓库根目录运行 `.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks`，并解析 FEATURE_DIR 与 AVAILABLE_DOCS 列表。所有路径 **必须** 为绝对路径。对于参数中的单引号（如 "I'm Groot"），使用转义语法：例如 'I'\''m Groot'（或尽可能使用双引号："I'm Groot"）。

2. **检查清单状态**（若存在 FEATURE_DIR/checklists/）：
   - 扫描 checklists/ 目录中的所有清单文件
   - 对每个清单，统计：
     - 总项数：匹配 `- [ ]` 或 `- [X]` 或 `- [x]` 的所有行
     - 已完成项：匹配 `- [X]` 或 `- [x]` 的行
     - 未完成项：匹配 `- [ ]` 的行
   - 创建状态表：

     ```text
     | 清单 | 总计 | 已完成 | 未完成 | 状态 |
     |-----------|-------|-----------|------------|--------|
     | ux.md     | 12    | 12        | 0          | ✓ PASS |
     | test.md   | 8     | 5         | 3          | ✗ FAIL |
     | security.md | 6   | 6         | 0          | ✓ PASS |
     ```

   - 计算总体状态：
     - **PASS**：所有清单的未完成项均为 0
     - **FAIL**：一个或多个清单存在未完成项

   - **若任一清单未完成**：
     - 显示带有未完成项计数的表格
     - **停止**并询问："部分清单尚未完成。是否仍要继续实现？(yes/no)"
     - 在继续前等待用户回复
     - 若用户回答 "no"、"wait" 或 "stop"，停止执行
     - 若用户回答 "yes"、"proceed" 或 "continue"，进入步骤 3

   - **若所有清单均已完成**：
     - 显示表明所有清单已通过的表格
     - 自动进入步骤 3

3. 加载并分析实现上下文：
   - **必需**：读取 tasks.md 以获取完整任务列表与执行计划
   - **必需**：读取 plan.md 以获取技术栈、架构与文件结构
   - **若存在**：读取 data-model.md 以获取实体与关系
   - **若存在**：读取 contracts/ 以获取 API 规范与测试要求
   - **若存在**：读取 research.md 以获取技术决策与约束
   - **若存在**：读取 .specify/memory/constitution.md 以获取治理约束
   - **若存在**：读取 quickstart.md 以获取集成场景

4. **项目设置验证**：
   - **必需**：根据实际项目设置创建/验证 ignore 文件：

   **检测与创建逻辑**：
   - 检查以下命令是否成功，以判断仓库是否为 git 仓库（若是则创建/验证 .gitignore）：

     ```sh
     git rev-parse --git-dir 2>/dev/null
     ```

   - 检查是否存在 Dockerfile* 或 plan.md 中提及 Docker → 创建/验证 .dockerignore
   - 检查是否存在 .eslintrc* → 创建/验证 .eslintignore
   - 检查是否存在 eslint.config.* → 确保配置中的 `ignores` 条目覆盖所需模式
   - 检查是否存在 .prettierrc* → 创建/验证 .prettierignore
   - 检查是否存在 .npmrc 或 package.json → 创建/验证 .npmignore（若需发布）
   - 检查是否存在 terraform 文件（*.tf）→ 创建/验证 .terraformignore
   - 检查是否需要 .helmignore（存在 helm charts）→ 创建/验证 .helmignore

   **若 ignore 文件已存在**：验证其包含必要模式，仅追加缺失的关键模式
   **若 ignore 文件缺失**：按检测到的技术创建完整模式集

   **按技术划分的常见模式**（来自 plan.md 技术栈）：
   - **Node.js/JavaScript/TypeScript**：`node_modules/`、`dist/`、`build/`、`*.log`、`.env*`
   - **Python**：`__pycache__/`、`*.pyc`、`.venv/`、`venv/`、`dist/`、`*.egg-info/`
   - **Java**：`target/`、`*.class`、`*.jar`、`.gradle/`、`build/`
   - **C#/.NET**：`bin/`、`obj/`、`*.user`、`*.suo`、`packages/`
   - **Go**：`*.exe`、`*.test`、`vendor/`、`*.out`
   - **Ruby**：`.bundle/`、`log/`、`tmp/`、`*.gem`、`vendor/bundle/`
   - **PHP**：`vendor/`、`*.log`、`*.cache`、`*.env`
   - **Rust**：`target/`、`debug/`、`release/`、`*.rs.bk`、`*.rlib`、`*.prof*`、`.idea/`、`*.log`、`.env*`
   - **Kotlin**：`build/`、`out/`、`.gradle/`、`.idea/`、`*.class`、`*.jar`、`*.iml`、`*.log`、`.env*`
   - **C++**：`build/`、`bin/`、`obj/`、`out/`、`*.o`、`*.so`、`*.a`、`*.exe`、`*.dll`、`.idea/`、`*.log`、`.env*`
   - **C**：`build/`、`bin/`、`obj/`、`out/`、`*.o`、`*.a`、`*.so`、`*.exe`、`*.dll`、`autom4te.cache/`、`config.status`、`config.log`、`.idea/`、`*.log`、`.env*`
   - **Swift**：`.build/`、`DerivedData/`、`*.swiftpm/`、`Packages/`
   - **R**：`.Rproj.user/`、`.Rhistory`、`.RData`、`.Ruserdata`、`*.Rproj`、`packrat/`、`renv/`
   - **通用**：`.DS_Store`、`Thumbs.db`、`*.tmp`、`*.swp`、`.vscode/`、`.idea/`

   **工具特定模式**：
   - **Docker**：`node_modules/`、`.git/`、`Dockerfile*`、`.dockerignore`、`*.log*`、`.env*`、`coverage/`
   - **ESLint**：`node_modules/`、`dist/`、`build/`、`coverage/`、`*.min.js`
   - **Prettier**：`node_modules/`、`dist/`、`build/`、`coverage/`、`package-lock.json`、`yarn.lock`、`pnpm-lock.yaml`
   - **Terraform**：`.terraform/`、`*.tfstate*`、`*.tfvars`、`.terraform.lock.hcl`
   - **Kubernetes/k8s**：`*.secret.yaml`、`secrets/`、`.kube/`、`kubeconfig*`、`*.key`、`*.crt`

5. 解析 tasks.md 结构并提取：
   - **任务阶段**：Setup、Tests、Core、Integration、Polish
   - **任务依赖**：串行与并行执行规则
   - **任务详情**：ID、描述、文件路径、并行标记 [P]
   - **执行流程**：顺序与依赖要求

6. 按任务计划执行实现：
   - **分阶段执行**：完成每个阶段后再进入下一阶段
   - **尊重依赖**：按顺序运行串行任务，并行任务 [P] 可一并运行
   - **遵循 TDD 方法**：在对应实现任务之前执行测试任务
   - **基于文件的协调**：影响同一文件的任务 **必须** 串行运行
   - **验证检查点**：在继续前验证每个阶段的完成情况

7. 实现执行规则：
   - **先做设置**：初始化项目结构、依赖、配置
   - **先写测试再写代码**：若需为合约、实体与集成场景编写测试
   - **核心开发**：实现模型、服务、CLI 命令、端点
   - **集成工作**：数据库连接、中间件、日志、外部服务
   - **打磨与验证**：单元测试、性能优化、文档

8. 进度跟踪与错误处理：
   - 每完成一个任务后报告进度
   - 若任一非并行任务失败则停止执行
   - 对于并行任务 [P]，继续成功的任务，报告失败的任务
   - 提供带调试上下文的清晰错误信息
   - 若无法继续实现，建议后续步骤
   - **重要**：对已完成的任务，务必在 tasks 文件中将该任务标记为 [X]。

9. 完成验证：
   - 验证所有必需任务已完成
   - 检查已实现功能与原始规格是否一致
   - 验证测试通过且覆盖率满足要求
   - 确认实现遵循技术计划

注意：本命令假定 tasks.md 中已有完整的任务分解。若任务不完整或缺失，建议先运行 `/speckit-tasks` 以重新生成任务列表。

## 强制执行后钩子

**在向用户报告完成之前，你 MUST 完成本节。**

检查项目根目录是否存在 `.specify/extensions.yml`。
- 若不存在，或 `hooks.after_implement` 下未注册任何钩子，跳至完成报告。
- 若存在，读取该文件并查找 `hooks.after_implement` 键下的条目。
- 若 YAML 无法解析或无效，静默跳过钩子检查并继续到完成报告。
- 过滤掉 `enabled` 显式为 `false` 的钩子。将没有 `enabled` 字段的钩子默认视为已启用。
- 对每个剩余钩子，**不要**尝试解释或求值钩子的 `condition` 表达式：
  - 若钩子没有 `condition` 字段，或为 null/空，则将该钩子视为可执行
  - 若钩子定义了非空 `condition`，跳过该钩子，将条件求值留给 HookExecutor 实现
- 从钩子命令名构造斜杠命令时，将点号（`.`）替换为连字符（`-`）。例如：`speckit.git.commit` → `/speckit-git-commit`。
- 对每个可执行钩子，根据其 `optional` 标志输出以下内容：
  - **强制钩子**（`optional: false`）——**你 MUST 为每个强制钩子输出 `EXECUTE_COMMAND:`**：
    ```
    ## 扩展钩子

    **自动钩子**：{extension}
    正在执行：`/{command}`
    EXECUTE_COMMAND: {command}
    ```
    输出上述块之后，你 MUST 实际调用该钩子并等待其完成后再继续。调用方式应与你在本代理/会话中亲自运行该命令相同（实际调用形式可能与上方字面 `{command}` id 不同，例如 skills 模式代理会以 `/skill:speckit-...` 或 `$speckit-...` 运行）。仅输出该块并不会执行钩子。
  - **可选钩子**（`optional: true`）：
    ```
    ## 扩展钩子

    **可选钩子**：{extension}
    Command: `/{command}`
    说明：{description}

    提示：{prompt}
    执行方式：`/{command}`
    ```

## 完成报告

报告最终状态，并附上已完成工作的摘要。

## 完成条件

- [ ] tasks.md 中所有任务已完成并标记为 `[X]`
- [ ] 实现已对照规格、计划与测试覆盖率完成验证
- [ ] 扩展钩子已按上方「强制执行后钩子」中的规则派发或跳过
- [ ] 已向用户报告完成情况并附上已完成工作的摘要
