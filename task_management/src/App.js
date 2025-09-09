import { useState, useEffect } from "react"
import "./App.css"

function App() {
  const [tasks, setTasks] = useState([])

  useEffect(() => {
    const loadedTasks = localStorage.getItem("tasks")
    if (loadedTasks) {
      setTasks(JSON.parse(loadedTasks))
    }
  }, [])

  function saveTasksToLocalStorage(updatedTasks) {
    localStorage.setItem("tasks", JSON.stringify(updatedTasks))
  }

  function addEmptyTask(status) {
    const lastTask = tasks[tasks.length - 1]
    const newTaskId = lastTask ? lastTask.id + 1 : 1

    const newTask = {
      id: newTaskId,
      title: "",
      description: "",
      urgency: "",
      status,
      isCollapsed: false,
    }

    const updatedTasks = [...tasks, newTask]
    setTasks(updatedTasks)
    saveTasksToLocalStorage(updatedTasks)
  }

  function addTask(taskToAdd) {
    const updatedTasks = tasks.map(task =>
      task.id === taskToAdd.id ? taskToAdd : task
    )
    setTasks(updatedTasks)
    saveTasksToLocalStorage(updatedTasks)
  }

  function deleteTask(taskId) {
    const updatedTasks = tasks.filter(task => task.id !== taskId)
    setTasks(updatedTasks)
    saveTasksToLocalStorage(updatedTasks)
  }

  function moveTask(id, newStatus) {
    const updatedTasks = tasks.map(task =>
      task.id === id ? { ...task, status: newStatus } : task
    )
    setTasks(updatedTasks)
    saveTasksToLocalStorage(updatedTasks)
  }

  return (
    <div className="App">
      <h1>Task Management</h1>
      <main>
        <section>
          {["Backlog", "In Progress", "Done"].map(status => (
            <StatusLine
              key={status}
              tasks={tasks}
              status={status}
              addEmptyTask={addEmptyTask}
              addTask={addTask}
              deleteTask={deleteTask}
              moveTask={moveTask}
            />
          ))}
        </section>
      </main>
    </div>
  )
}

function StatusLine({ status, tasks, addEmptyTask, addTask, deleteTask, moveTask }) {
  const tasksForStatus = tasks.filter(task => task.status === status)

  return (
    <div className="statusLine">
      <h3>{status}</h3>
      {tasksForStatus.map(task => (
        <Task
          key={task.id}
          task={task}
          addTask={addTask}
          deleteTask={deleteTask}
          moveTask={moveTask}
        />
      ))}
      <button onClick={() => addEmptyTask(status)} className="button addTask">+</button>
    </div>
  )
}

function Task({ task, addTask, deleteTask, moveTask }) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description)
  const [urgency, setUrgency] = useState(task.urgency)
  const [collapsed, setCollapsed] = useState(task.isCollapsed)

  function handleSubmit(event) {
    event.preventDefault()

    if (collapsed) {
      setCollapsed(false)
    } else {
      const updatedTask = {
        ...task,
        title,
        description,
        urgency,
        isCollapsed: true,
      }
      addTask(updatedTask)
      setCollapsed(true)
    }
  }

  function handleDelete() {
    if (window.confirm("هل أنت متأكد من حذف المهمة؟")) {
      deleteTask(task.id)
    }
  }

  function handleMoveLeft() {
    const newStatus =
      task.status === "In Progress" ? "Backlog" :
      task.status === "Done" ? "In Progress" : ""
    if (newStatus) moveTask(task.id, newStatus)
  }

  function handleMoveRight() {
    const newStatus =
      task.status === "Backlog" ? "In Progress" :
      task.status === "In Progress" ? "Done" : ""
    if (newStatus) moveTask(task.id, newStatus)
  }

  return (
    <div className={`task ${collapsed ? "collapsedTask" : ""}`}>
      <button onClick={handleMoveLeft} className="button moveTask">&#171;</button>
      <form onSubmit={handleSubmit} className={collapsed ? "collapsed" : ""}>
        <input
          type="text"
          className="title input"
          name="title"
          placeholder="Enter Title"
          disabled={collapsed}
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <textarea
          rows="2"
          className="description input"
          name="description"
          placeholder="Enter Description"
          disabled={collapsed}
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
        <div className="urgencyLabels">
          {["low", "medium", "high"].map(level => (
            <label key={level} className={`${level} ${urgency === level ? "selected" : ""}`}>
              <input
                type="radio"
                name="urgency"
                value={level}
                checked={urgency === level}
                onChange={e => setUrgency(e.target.value)}
              />
              {level}
            </label>
          ))}
        </div>
        <button type="submit" className="button">
          {collapsed ? "Edit" : "Save"}
        </button>
        {collapsed && (
          <button type="button" onClick={handleDelete} className="button delete">X</button>
        )}
      </form>
      <button onClick={handleMoveRight} className="button moveTask">&#187;</button>
    </div>
  )
}

export default App