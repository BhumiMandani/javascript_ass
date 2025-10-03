 class CustomerFormHandler {
    constructor() {
      this.form = document.getElementById('taskForm');
      this.taskList = document.getElementById('taskList');
      this.messageBox = document.getElementById('form-message');
      this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];

      this.renderTasks();
      this.attachEvents();
    }

    attachEvents() {
      this.form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (this.validateForm()) {
          const data = this.getFormData();
          this.tasks.push(data);
          this.saveToLocalStorage();
          this.clearForm();
          this.showMessage('Task added successfully!', 'success');
          this.renderTasks();
        }
      });

      this.form.addEventListener('input', (e) => this.realTimeValidate(e));
      this.taskList.addEventListener('click', (e) => this.handleTaskActions(e));
    }

    realTimeValidate(e) {
      if (e.target.name === 'title' && e.target.value.length < 10) {
        e.target.style.borderColor = 'red';
      } else {
        e.target.style.borderColor = '';
      }
    }

    validateForm() {
      const { title, description, dueDate, priority, status } = this.form;
      if (title.value.trim().length < 10) {
        this.showMessage("Title must be at least 10 characters", 'error');
        return false;
      }
      if (!description.value || !dueDate.value || !priority.value || !status.value) {
        this.showMessage("All fields are required", 'error');
        return false;
      }
      return true;
    }

    getFormData() {
      const data = {};
      new FormData(this.form).forEach((val, key) => data[key] = val);
      data.id = Date.now();
      return data;
    }

    saveToLocalStorage() {
      localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    clearForm() {
      this.form.reset();
    }

    showMessage(msg, type) {
      this.messageBox.textContent = msg;
      this.messageBox.className = `message ${type}`;
      this.messageBox.style.display = 'block';
      setTimeout(() => this.messageBox.style.display = 'none', 3000);
    }

    renderTasks() {
      this.taskList.innerHTML = '';
      this.tasks.forEach(task => {
        const div = document.createElement('div');
        div.className = 'task-item';
        div.dataset.id = task.id;
        div.innerHTML = `
          <div class="task-details">
            <strong>${task.title}</strong> <br>
            ${task.description} <br>
            Due: ${task.dueDate} | Priority: ${task.priority} | Status: ${task.status}
          </div>
          <div class="task-actions">
            <button data-action="edit">Edit</button>
            <button data-action="delete">Delete</button>
          </div>
        `;
        this.taskList.appendChild(div);
      });
    }

    handleTaskActions(e) {
      const action = e.target.dataset.action;
      const id = e.target.closest('.task-item')?.dataset.id;

      if (action === 'delete') {
        this.tasks = this.tasks.filter(t => t.id != id);
        this.saveToLocalStorage();
        this.renderTasks();
        this.showMessage("Task deleted", 'success');
      } else if (action === 'edit') {
        const task = this.tasks.find(t => t.id == id);
        if (task) {
          Object.keys(task).forEach(key => {
            if (this.form.elements[key]) {
              this.form.elements[key].value = task[key];
            }
          });
          this.tasks = this.tasks.filter(t => t.id != id); // remove old version
          this.saveToLocalStorage();
          this.renderTasks();
          this.showMessage("Edit the task and resubmit", 'info');
        }
      }
    }
  }

  new CustomerFormHandler();