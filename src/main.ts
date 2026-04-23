import './style.css'

interface Task {
  id: number
  title: string
  target: number
  completed: number
}

class TaskManager {
  private tasks: Task[] = []
  private storageKey = 'jobSearchWeeklyTasks'
  private lastUpdatedKey = 'lastUpdated'

  constructor() {
    this.tasks = this.loadTasks()
  }

  private getDefaultTasks(): Task[] {
    return [
      { id: 1, title: 'Applications to send', target: 30, completed: 0 },
      { id: 2, title: 'Networking', target: 10, completed: 0 },
      { id: 3, title: 'Upskilling hours', target: 5, completed: 0 },
      { id: 4, title: 'Projects', target: 1, completed: 0 },
    ]
  }

  private loadTasks(): Task[] {
    const savedTasks = localStorage.getItem(this.storageKey)

    if (savedTasks) {
      return JSON.parse(savedTasks) as Task[]
    }

    return this.getDefaultTasks()
  }

  private saveTasks(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.tasks))
    localStorage.setItem(this.lastUpdatedKey, new Date().toLocaleString())
  }

  public getTasks(): Task[] {
    return this.tasks
  }

  public getLastUpdated(): string | null {
    return localStorage.getItem(this.lastUpdatedKey)
  }

  public addTask(title: string, target: number): void {
    const trimmedTitle = title.trim()

    if (!trimmedTitle || target < 1) return

    const newTask: Task = {
      id: Date.now(),
      title: trimmedTitle,
      target,
      completed: 0,
    }

    this.tasks.push(newTask)
    this.saveTasks()

    if (this.tasks.some(task => task.title.toLowerCase() === trimmedTitle.toLowerCase())) {
  return
}
  }

  public increaseProgress(id: number): void {
    const task = this.tasks.find((task) => task.id === id)
    if (!task) return

    if (task.completed < task.target) {
      task.completed += 1
      this.saveTasks()
    }
  }

  public decreaseProgress(id: number): void {
    const task = this.tasks.find((task) => task.id === id)
    if (!task) return

    if (task.completed > 0) {
      task.completed -= 1
      this.saveTasks()
    }
  }

  public resetAllTasks(): void {
    this.tasks = this.getDefaultTasks()
    this.saveTasks()
  }
}

class App {
  private taskManager: TaskManager
  private root: HTMLElement

  constructor(rootId: string) {
    const rootElement = document.getElementById(rootId)

    if (!rootElement) {
      throw new Error(`Element with id "${rootId}" not found.`)
    }

    this.root = rootElement
    this.taskManager = new TaskManager()
    this.render()
  }

  private createTaskCard(task: Task): string {
    const percent = Math.round((task.completed / task.target) * 100)
    const goalReachedMessage =
      task.completed === task.target
        ? `<p class="complete">✅ Goal reached!</p>`
        : ''

    return `
      <div class="task-card">
        <h2>${task.title}</h2>
        <p><strong>Progress:</strong> ${task.completed} / ${task.target}</p>
        ${goalReachedMessage}
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${percent}%"></div>
        </div>
        <div class="button-group">
          <button class="decrease-btn" data-id="${task.id}">-1</button>
          <button class="increase-btn" data-id="${task.id}" ${
            task.completed === task.target ? 'disabled' : ''
          }>+1</button>
        </div>
      </div>
    `
  }

  private render(): void {
    const tasks = this.taskManager.getTasks()
    const totalCompleted = tasks.reduce((sum, task) => sum + task.completed, 0)
    const totalTarget = tasks.reduce((sum, task) => sum + task.target, 0)
    const lastUpdated = this.taskManager.getLastUpdated()

    this.root.innerHTML = `
      <div class="app-container">
        <h1>Weekly Job Search Tracker</h1>
        <p class="subtitle">Track your weekly goals and keep building momentum.</p>

        <div class="form-card">
          <h2>Add Custom Weekly Task</h2>
          <form id="task-form" class="task-form">
            <input
              id="task-title"
              type="text"
              placeholder="Task title"
              required
            />
            <input
              id="task-target"
              type="number"
              placeholder="Target"
              min="1"
              required
            />
            <button type="submit">Add Task</button>
          </form>
        </div>

        <h2 class="summary">Total Progress: ${totalCompleted} / ${totalTarget}</h2>
        <p class="updated-text">
          <strong>Last Updated:</strong> ${lastUpdated ?? 'Not updated yet'}
        </p>

        <div class="task-list">
          ${tasks.map((task) => this.createTaskCard(task)).join('')}
        </div>

        <div class="footer-actions">
          <button id="reset-btn">Reset Week</button>
        </div>
      </div>
    `

    this.attachEventListeners()
  }

  private attachEventListeners(): void {
    const increaseButtons = document.querySelectorAll('.increase-btn')
    const decreaseButtons = document.querySelectorAll('.decrease-btn')
    const resetButton = document.getElementById('reset-btn')
    const taskForm = document.getElementById('task-form') as HTMLFormElement | null
    const taskTitleInput = document.getElementById('task-title') as HTMLInputElement | null
    const taskTargetInput = document.getElementById('task-target') as HTMLInputElement | null

    increaseButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const id = Number((button as HTMLButtonElement).dataset.id)
        this.taskManager.increaseProgress(id)
        this.render()
      })
    })

    decreaseButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const id = Number((button as HTMLButtonElement).dataset.id)
        this.taskManager.decreaseProgress(id)
        this.render()
      })
    })

    resetButton?.addEventListener('click', () => {
      this.taskManager.resetAllTasks()
      this.render()
    })

    taskForm?.addEventListener('submit', (event) => {
      event.preventDefault()

      const title = taskTitleInput?.value ?? ''
      const target = Number(taskTargetInput?.value ?? 0)

      this.taskManager.addTask(title, target)

      taskTitleInput!.value = ''
      taskTargetInput!.value = ''

      this.render()
    })
  }
}

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `<div id="todo-app"></div>`
new App('todo-app')