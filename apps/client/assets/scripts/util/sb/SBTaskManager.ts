export default class SBTaskManager {
  tasks: { [name: string]: () => {} } = {};

  addTask(name, task) {
    if (typeof task === 'function' && typeof this.tasks[name] === 'undefined') {
      this.tasks[name] = task;
    }
  }

  executeTask(name, sb, eventMgr) {
    if (this.tasks[name]) {
      this.tasks[name].call(sb, eventMgr);
    }
  }
}
