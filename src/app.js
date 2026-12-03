// TeamTaskMini - 极简团队任务看板（Git 学习演练用，无需安装运行环境）

const APP_TITLE = "TeamTaskMini 任务看板";

// 模拟任务列表
const tasks = [
  { id: 1, title: "熟悉 Git 四区域模型", done: false },
  { id: 2, title: "完成第一次独立分支合并", done: false },
  { id: 3, title: "练习拆分独立提交", done: false}
];

// 新增任务
function addTask(title) {
  const newTask = {
    id: tasks.length + 1,
    title: title,
    done: false
  };
  tasks.push(newTask);
  return newTask;
}

// 列出所有任务
function listTasks() {
  return tasks.map((task) => {
    const status = task.done ? "[已完成]" : "[进行中]";
    return `${task.id}. ${status} ${task.title}`;
  });
}

// 获取当前看板汇总信息
function getSummary() {
  const doneCount = tasks.filter((task) => task.done).length;
  return `${APP_TITLE}：共 ${tasks.length} 项任务，已完成 ${doneCount} 项`;
}
function getWelcomeMessage(userName){
	return '欢迎 ${userName} 使用 ${APP_TITLE}!';
}//TODO: 搜索任务功能进行中1234
