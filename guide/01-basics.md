# 第 1 关：四区域模型与日常提交流程

**目标**：建立正确心智模型，熟练完成日常开发中的修改、检查差异、暂存、提交，以及用 `.gitignore` 屏蔽垃圾和敏感文件。

---

## 核心概念：Git 的四个区域

先把这张图记在脑子里，所有命令都只是在把文件从左边推向右边：

```text
+-----------+   git add   +-----------+  git commit  +-----------+  git push  +-----------+
|  工作区   | ----------> |  暂存区   | -----------> |  本地仓库 | ---------> |  远程仓库 |
| (Working) |             | (Staging) |              |  (Local)  |            | (Remote)  |
+-----------+             +-----------+              +-----------+            +-----------+
   平时改代码的地方         准备打包的“购物车”         已生成的历史快照          GitHub / GitLab
```

- **为什么要有“暂存区”？**
  好比网购时的购物车：你今天改了 5 个文件，但其中 3 个属于需求 A，另外 2 个只是顺手修了个错别字。你可以先把那 3 个放进购物车（`git add`），结账生成一次提交（`git commit`）；然后再把另外 2 个放进购物车单独提交，这样提交历史会非常清晰。

## 零基础小贴士（开始前先检查）

1. **Windows 终端引号**：在 PowerShell 里写提交信息，统一使用**双引号**，例如 `git commit -m "chore: ..."`。
2. **防止卡在 Vim**：如果前面还没设置过编辑器，强烈建议先设置一次：
   ```powershell
   git config --global core.editor "code --wait"
   # 若没有装 VS Code，可改为：git config --global core.editor "notepad"
   ```
   > 备忘：万一误入 Vim，按 `Esc` 后输入 `:wq` 回车可保存退出，输入 `:q!` 回车可强制放弃退出。

---

## 任务 1.1：先看现状，再动手

- **做什么**：学会在动手前先看清仓库状态和历史记录。
- **敲什么命令**：
  ```powershell
  git status
  git log --oneline
  git show --stat HEAD
  ```
- **应该看到什么**：
  - `git status` 显示 `On branch master` 和 `nothing to commit, working tree clean`（工作区干干净净）。
  - `git log --oneline` 显示目前有两条初始记录（`Initial commit` 和初始化学习项目的提交）。
  - `git show --stat HEAD` 能看到最新一次提交改动了哪些文件。

---

## 任务 1.2：完成你自己的第一次规范提交

- **做什么**：修改 `src/config.json`，先看差异，再放进暂存区，再对比一次，最后提交。
- **操作步骤**：
  1. 用编辑器打开 `src/config.json`，把 `"owner": "new-hire"` 改成你自己的名字或昵称，例如 `"owner": "xiaoming"`，保存文件。
  2. 依次运行以下命令并观察每次输出的变化：
     ```powershell
     # 1) 查看当前工作区状态（应看到红色的 modified: src/config.json）
     git status

     # 2) 查看具体改了哪一行（红色减号是旧内容，绿色加号是新内容）
     git diff

     # 3) 放入暂存区（放进购物车）
     git add src/config.json

     # 4) 再次查看状态（变成绿色，说明已进暂存区）
     git status

     # 5) 查看“暂存区”与上一次提交的差异（注意：此时直接敲 git diff 是空的，必须加 --staged）
     git diff --staged

     # 6) 正式生成提交（使用规范前缀 chore:）
     git commit -m "chore: 更新项目负责人配置"

     # 7) 检查提交历史
     git log --oneline -n 3
     ```
- **你应该明白**：`git diff` 看的是“工作区 vs 暂存区”，而 `git diff --staged` 看的是“暂存区 vs 本地最新提交”。

---

## 任务 1.3：同时改两个文件，拆成两次提交

- **做什么**：模拟工作里同时改了“功能代码”和“文档”，练习精准控制每次提交只包含相关的文件。
- **操作步骤**：
  1. 打开 `src/app.js`，在 `tasks` 数组里新增第 3 条任务（注意上一行末尾要加逗号 `,`）：
     ```javascript
     const tasks = [
       { id: 1, title: "熟悉 Git 四区域模型", done: false },
       { id: 2, title: "完成第一次独立分支合并", done: false },
       { id: 3, title: "练习拆分独立提交", done: false }
     ];
     ```
  2. 再打开 `src/changelog.md`，在末尾新增一行：
     ```markdown
     - 新增第 3 条默认示例任务
     ```
  3. 此时运行 `git status`，两个文件都是红色。现在不要用 `git add .` 全部打包，而是**分两次提交**：
     ```powershell
     # 第一次：只暂存并提交代码文件
     git add src/app.js
     git commit -m "feat: 新增第三条默认示例任务"

     # 第二次：再暂存并提交文档文件
     git add src/changelog.md
     git commit -m "docs: 更新变更日志"
     ```
  4. 运行 `git log --oneline -n 5`，查看干净的提交历史。

> **进阶技巧预告（`git add -p`）**：如果同一个文件里改了两处不相关的内容，以后可以用 `git add -p <文件名>` 按代码块（hunk）交互式选择只暂存其中一部分（按 `y` 暂存当前块，`n` 跳过，`q` 退出）。

---

## 任务 1.4：亲手创建 `.gitignore` 屏蔽敏感与临时文件

- **为什么刻意没提前建好 `.gitignore`？** 因为只有亲眼看到垃圾文件消失，才会记住它有多重要！工作中最怕把本地密码 `.env`、日志 `*.log` 或庞大的 `node_modules/` 传到公司仓库。
- **操作步骤**：
  1. 在项目根目录新建两个文件（可以用编辑器新建，也可以用下面 PowerShell 命令创建空/UTF-8 测试文件）：
     ```powershell
     Set-Content -Path debug.log -Value "local debug log" -Encoding UTF8
     Set-Content -Path .env -Value "API_SECRET=123456" -Encoding UTF8
     ```
  2. 运行 `git status`，你会看到 `Untracked files` 里出现了 `debug.log` 和 `.env`。
  3. 用你的编辑器（如 VS Code 或记事本）在项目根目录新建一个名为 `.gitignore` 的文件，写入以下两行并保存为 **UTF-8 编码**：
     ```text
     *.log
     .env
     ```
     > ⚠️ **Windows PowerShell 避坑**：不要用 `echo "*.log" > .gitignore` 或 `Out-File` 直接生成 `.gitignore`！PowerShell 5.1 默认会保存成 UTF-16LE 编码，可能导致 Git 无法正确识别规则。建议直接在编辑器里新建并保存为 UTF-8。
  4. 再次运行 `git status`：
     - 应该看到 `debug.log` 和 `.env` **瞬间从待跟踪列表里消失了**！
     - 此时只剩一个未跟踪文件 `.gitignore`。
  5. 把 `.gitignore` 提交到仓库（注意：`.gitignore` 本身必须提交，这样全团队成员才能共享忽略规则）：
     ```powershell
     git add .gitignore
     git commit -m "chore: 添加 .gitignore 忽略日志与环境变量文件"
     ```

---

## 关底验收清单

完成第 1 关后，执行 `git status` 和 `git log --oneline -n 6` 自检：
- [x] `git status` 显示工作区完全干净（`nothing to commit, working tree clean`）
- [x] 根目录存在 `debug.log` 和 `.env`（或任意 `.log` 测试文件），但它们**没有**被提交进历史，也不会出现在 `git status` 里
- [x] `git log --oneline` 新增了至少 4 条语义清晰的提交（改配置、改 `app.js`、改 `changelog.md`、加 `.gitignore`）

👉 做完后，在对话里发送 **“检查第 1 关”**，我会帮你检查提交记录是否达标；接着可以进入第 2 关：[02-branches-and-conflicts.md](02-branches-and-conflicts.md)。
