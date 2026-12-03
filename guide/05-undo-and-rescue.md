# 第 5 关：撤销、救命与入职综合大考

**目标**：学会在改错、误删、上线出 bug 时冷静处理——分清 `restore / reset / revert` 的适用边界，掌握终极后悔药 `git reflog` 与排错工具 `blame / log -S / bisect`。

---

## 撤销决策矩阵（先看场景，再选命令）

遇到想反悔的时候，先问自己：**改动走到四区域的哪一步了？**

| 你现在的情况 | 正确命令 | 影响与注意事项 |
| --- | --- | --- |
| 改乱了本地文件，**还没 `git add`** | `git restore <文件>` | 丢弃工作区修改，恢复成最近一次状态（不可逆） |
| 误执行了 `git add`，想从暂存区拿出来 | `git restore --staged <文件>` | 只退出暂存区，代码改动还在工作区 |
| 刚 `commit` 到本地，**还没 `push`**，想撤回这次提交 | `git reset --soft HEAD~1`<br>`git reset --mixed HEAD~1`<br>`git reset --hard HEAD~1` | `--soft`：保留改动在暂存区<br>`--mixed`（默认）：保留改动在工作区<br>`--hard`：代码改动**全部清空**（慎用！） |
| **已经 `push` 到公司公共分支**，需要回滚 | `git revert <commit-hash>` | **新增一条反向提交**来抵消旧提交，绝不改写历史，最安全 |

---

## 任务 5.1：分清 `restore` 与 `reset` 的三种模式

- **操作步骤**：
  1. 切个实验分支：`git switch -c feat/undo-lab`
  2. **演练 `restore`**：
     - 随便修改 `src/app.js` 末尾加一行垃圾文字并保存。
     - 撤销工作区修改：`git restore src/app.js`，打开文件确认那行垃圾文字没了。
     - 再改一次 `src/app.js` 并 `git add src/app.js`。
     - 撤销暂存：`git restore --staged src/app.js`，执行 `git status` 观察文件从绿色变回红色（改动没丢），最后再 `git restore src/app.js` 清空。
  3. **演练 `reset`**：
     - 修改 `src/changelog.md` 提交一次：
       ```powershell
       git add src/changelog.md
       git commit -m "test: 准备被 reset 撤回的提交"
       ```
     - 体验 `--soft`（只撤回 commit，改动还停留在绿色暂存区）：
       ```powershell
       git reset --soft HEAD~1
       git status
       ```
     - 重新提交一次，再体验 `--mixed`（不写参数就是默认 `--mixed`，撤回 commit 且退回红色工作区）：
       ```powershell
       git commit -m "test: 再次提交用于测试 mixed"
       git reset HEAD~1
       git status
       ```
     - 最后用 `git restore src/changelog.md` 恢复干净，先留着 `feat/undo-lab` 给下面任务 5.3 使用。

---

## 任务 5.2：线上翻车如何安全回滚（`git revert`）

**核心区别**：`reset` 是“抹掉历史”，如果别人已经拉走了你的提交，抹掉历史会引发灾难；`revert` 是“做一次反向提交”，历史往前走且内容退回，团队完全无痛。

- **操作步骤**：
  1. 切回 `master`：
     ```powershell
     git switch master
     ```
  2. 故意提交一个“带 Bug 的错误修改”（例如在 `src/config.json` 中把 `"maxTasks": 20` 误改成了 `"maxTasks": -999`）：
     ```powershell
     git add src/config.json
     git commit -m "feat: 错误地把最大任务数改成了负数"
     ```
  3. 用 `git log --oneline -n 3` 查出这条错误提交的 7 位编号，执行安全回滚：
     ```powershell
     git revert <错误提交编号>
     ```
     （会弹出编辑器让你确认自动生成的 `Revert "..."` 提交说明，直接保存关闭即可。）
  4. 检查 `src/config.json` 和 `git log --oneline -n 4`：
     - `"maxTasks"` 已经变回 `20`。
     - 提交历史里既有之前的错误记录，也有一条新的 `Revert ...` 记录，审计轨迹清晰且安全。

---

## 任务 5.3：`git reflog` 时光机 —— 救回“已经彻底删掉”的提交

**记住这句话**：在 Git 里，**只要曾经 `commit` 过，99% 的情况都能救回来！** `git reflog` 记录着你本地 `HEAD` 指针每一次移动的历史（哪怕已经 `reset --hard` 甚至 `branch -D` 强删分支）。

- **操作步骤**（亲自演练一次起死回生）：
  1. 切到 `feat/undo-lab`，修改 `src/app.js` 写一段重要注释 `// 非常宝贵的逻辑` 并提交：
     ```powershell
     git switch feat/undo-lab
     git add src/app.js
     git commit -m "feat: 一段非常重要不能丢的代码"
     ```
  2. **模拟手滑事故**：直接用 `--hard` 抹掉刚才那条提交，甚至切回 `master` 把分支也强删了！
     ```powershell
     git reset --hard HEAD~1
     git switch master
     git branch -D feat/undo-lab
     ```
     此时运行 `git log --oneline -n 5`，那条“非常重要的代码”看起来已经彻底消失了。
  3. **打开时光机抢救**：
     ```powershell
     git reflog -n 10
     ```
     在列表里仔细找，你会看到 `commit: feat: 一段非常重要不能丢的代码` 这一行前面对应的编号（例如 `d4e5f6a`）！
  4. **原地重建分支救回代码**：
     ```powershell
     git switch -c feat/rescued <找回的提交编号>
     ```
     打开 `src/app.js` 看看：`// 非常宝贵的逻辑` 完整无损地回来了！
  5. 验证完后可切回 `master` 并清理演示分支：`git switch master; git branch -D feat/rescued`。

---

## 任务 5.4：排查 Bug 三大侦探工具

入职后接手老代码，最常用的排查命令有三个：

1. **查看某文件每一行是谁、什么时候改的**：
   ```powershell
   git blame src/app.js
   ```
   （配合编辑器插件如 GitLens 效果更好，把鼠标放在某行代码上就能直接看到对应的需求单和作者。）
2. **搜索某个变量或函数是在哪次提交被引入/删掉的**：
   ```powershell
   git log -S "ocean-blue" --oneline
   ```
3. **二分法快速定位是哪一次提交引入了 Bug（了解用法）**：
   如果上周代码还是好的，这周突然坏了，中间隔了 100 次提交，不需要一条条试：
   ```powershell
   git bisect start
   git bisect bad               # 标记当前最新提交是坏的
   git bisect good <早期的好编号> # 标记上周某个提交是好的
   # Git 会自动帮你切到正中间那次提交，你测一下好不好，然后告诉它 git bisect good 或 bad
   # 100 次提交最多只需测 7 次就能精准揪出元凶！结束后别忘执行：
   git bisect reset
   ```

---

## 🏆 终极挑战：模拟入职第一周综合演练

请不看具体命令提示（卡壳时再去查 [cheatsheet.md](cheatsheet.md)），在当前仓库独立完成以下连续 6 步场景：

1. 从 `master` 切出 `feat/final-exam`，修改 `src/app.js` 新增一个 `completeTask(id)` 函数，先**不提交**。
2. 突然需要紧急改 `src/config.json`：用 `git stash` 暂存当前改动 → 切回 `master` 把 `appName` 改成 `"TeamTaskPro"` 并提交 → 切回 `feat/final-exam` 恢复现场。
3. 继续修改 `src/app.js` 故意做 2 次零碎提交（比如 `wip` 和 `fix typo`），再用 `git rebase -i HEAD~2` 把它们合并为 1 条规范的 `feat: ...` 提交。
4. 把 `feat/final-exam` 变基同步到最新 `master` 后，切回 `master` 完成合并，并删除 `feat/final-exam`。
5. 假设刚合并的功能里有个参数不对：对这条合并进来的提交执行一次 `git revert`，观察历史变化。
6. 把进度记录在根目录 [README.md](../README.md) 的复选框里，然后提交！

👉 全部完成后，在对话里发送 **“检查第 5 关”** 或 **“终极验收”**，我会全面检查你的仓库历史、分支状态与工作区，祝你顺利出师！
