# 第 2 关：分支开发、合并冲突与 Stash 救场

**目标**：掌握工作中“每个人开独立分支写需求”的协作方式；遇到代码冲突不再慌张；遇到紧急插队需求会用 `git stash` 暂存现场。

---

## 核心概念：分支到底是什么？

- **分支不是复制整个文件夹**，它本质上只是一个**指向某次提交（Commit）的轻量指针**，切换分支只需毫秒级。
- **主分支保护意识**：在公司团队里，`master`（或 `main`）代表稳定可发布的代码，通常禁止直接往上面写新功能。标准做法是：**从主分支切出功能分支 → 开发并提交 → 合并回主分支 → 删除旧功能分支**。

> 小对照：现代 Git 推荐用 `git switch` 切分支（`git switch -c 分支名` 新建并切换），你如果看到老教程里用 `git checkout -b 分支名`，它们效果完全一样，认识即可。

---

## 任务 2.1：第一次开分支并完成“快进合并”

- **做什么**：新建 `feat/welcome` 分支增加一个欢迎语函数，合并回 `master` 后删除该分支。
- **操作步骤**：
  ```powershell
  # 1) 确保当前在 master 且工作区干净
  git status
  git switch -c feat/welcome
  ```
  打开 `src/app.js`，在文件末尾新增一个函数：
  ```javascript
  function getWelcomeMessage(userName) {
    return `欢迎 ${userName} 使用 ${APP_TITLE}！`;
  }
  ```
  保存后提交并合并回 `master`：
  ```powershell
  git add src/app.js
  git commit -m "feat: 新增用户欢迎语函数"

  # 切回主分支并合并
  git switch master
  git merge feat/welcome

  # 合并完删除已完成的功能分支
  git branch -d feat/welcome
  ```
- **应该看到什么**：合并时会提示 `Fast-forward`。因为在你开发期间 `master` 没有任何新提交，Git 只需把 `master` 指针直接往前移一格就完成了合并。

---

## 任务 2.2：亲手制造并解决一次合并冲突（重点）

**为什么会有冲突？** 两个分支修改了**同一个文件的同一处位置**，Git 不敢替你决定留谁的代码，只能停下来把两份代码都标出来，交给你手动拍板。

- **操作步骤**：
  1. 先开第一个分支 `feat/theme-dark`，修改 `src/config.json` 的 `"theme"`：
     ```powershell
     git switch -c feat/theme-dark
     ```
     把 `"theme": "light"` 改为 `"theme": "dark"`，保存并提交：
     ```powershell
     git add src/config.json
     git commit -m "feat: 将默认主题改为深色模式"
     ```
  2. **切回 `master`**，再开第二个分支 `feat/theme-blue`（注意：一定要先回 `master` 再切新分支，这样两个分支才基于同一个起点分叉）：
     ```powershell
     git switch master
     git switch -c feat/theme-blue
     ```
     同样修改 `src/config.json`，把 `"theme": "light"` 改为 `"theme": "ocean-blue"`，保存并提交：
     ```powershell
     git add src/config.json
     git commit -m "feat: 将默认主题改为海洋蓝"
     ```
  3. 切回 `master`，先合并第一个分支（不会冲突），再合并第二个分支（**触发冲突**）：
     ```powershell
     git switch master
     git merge feat/theme-dark
     git merge feat/theme-blue
     ```
- **应该看到什么**：终端输出 `CONFLICT (content): Merge conflict in src/config.json` 与 `Automatic merge failed; fix conflicts and then commit the result.`。
- **如何看懂冲突标记**：打开 `src/config.json`，你会看到类似下面的内容：
  ```text
  <<<<<<< HEAD
    "theme": "dark",
  =======
    "theme": "ocean-blue",
  >>>>>>> feat/theme-blue
  ```
  - `<<<<<<< HEAD` 到 `=======` 之间：当前所在分支（即 `master`，刚合并了 `dark`）的代码。
  - `=======` 到 `>>>>>>> feat/theme-blue` 之间：正要合并进来的分支的代码。
- **手动解决冲突**：
  1. 删掉 `<<<<<<< HEAD`、`=======`、`>>>>>>> feat/theme-blue` 这三行标记，并决定最终保留哪一个（比如保留 `"theme": "ocean-blue",`，注意保留 JSON 合法逗号和引号）。
  2. 告诉 Git 你已经解决完了，并完成本次合并提交：
     ```powershell
     git add src/config.json
     git commit -m "merge: 解决 theme 冲突并采用 ocean-blue 主题"
     ```
  3. 删除这两个已经合入的分支：
     ```powershell
     git branch -d feat/theme-dark
     git branch -d feat/theme-blue
     ```

> **逃生键**：万一合并时冲突太多改乱了，随时执行 `git merge --abort`，仓库会立刻退回到执行 `git merge` 之前的干净状态。

---

## 任务 2.3：`git stash` 紧急插队救场

- **模拟场景**：你正在 `feat/search` 分支写一个搜索功能，改到一半连语法都不一定完整，不想生成一个半成品 commit；此时同事喊你立刻切回 `master` 修一个线上急用配置。
- **操作步骤**：
  1. 切出分支并改一半代码：
     ```powershell
     git switch -c feat/search
     ```
     在 `src/app.js` 末尾随便加一行未完成的注释或代码（例如 `// TODO: 搜索任务功能进行中`），**不要 add 也不要 commit**。
  2. 把当前半成品现场存进“储物柜”（Stash）：
     ```powershell
     git stash push -m "wip: 搜索功能开发中"
     git status
     ```
     你会发现工作区立刻变干净了，刚才写的那行也暂时藏起来了！
  3. 切回 `master` 处理紧急任务：
     ```powershell
     git switch master
     ```
     在 `src/config.json` 中把 `"maxTasks": 10` 改成 `"maxTasks": 20`，提交一个紧急修复：
     ```powershell
     git add src/config.json
     git commit -m "fix: 紧急调大最大任务数量限制"
     ```
  4. 切回 `feat/search`，把之前存进储物柜的代码拿回来继续写：
     ```powershell
     git switch feat/search
     git stash list
     git stash pop
     ```
  5. 继续把搜索函数补全（例如写一个 `findTask(keyword)` 函数），然后提交并合并回 `master`：
     ```powershell
     git add src/app.js
     git commit -m "feat: 完成任务关键词搜索函数"
     git switch master
     git merge feat/search
     git branch -d feat/search
     ```

---

## 任务 2.4：用图形化日志看懂分支合并轨迹

运行下面这条经典命令，以后工作里排查分支合并情况非常常用：
```powershell
git log --oneline --graph --all -n 15
```
观察输出左侧的 `*`、`|`、`\`、`/` 线条：你能清楚看到分支是如何分叉、又是如何通过 Merge Commit 重新合拢的。

---

## 关底验收清单

- [ ] 至少经历过一次 Fast-Forward 合并和一次真实冲突解决
- [ ] 使用过 `git stash push`、`git stash list` 和 `git stash pop`
- [ ] 执行 `git branch -a` 时，只剩 `master`（临时功能分支都已合并并清理），且 `git status` 干净
- [ ] `src/config.json` 仍然是合法的 JSON 格式

👉 做完后，在对话里发送 **“检查第 2 关”** 让我验收；接着进入第 3 关：[03-remote-and-pr.md](03-remote-and-pr.md)。
