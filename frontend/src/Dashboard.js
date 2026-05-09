import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function Dashboard() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    const res = await axios.get("http://localhost:5000/tasks", {
      headers: { authorization: token }
    });
    setTasks(res.data);
  };

  const addTask = async () => {
    if (!task) return;

    await axios.post(
      "http://localhost:5000/add",
      { text: task },
      { headers: { authorization: token } }
    );

    setTask("");
    fetchTasks();
  };

  const deleteTask = async (id) => {
    await axios.delete(`http://localhost:5000/delete/${id}`, {
      headers: { authorization: token }
    });
    fetchTasks();
  };

  const updateTask = async (id, updatedText, completed) => {
    await axios.put(
      `http://localhost:5000/update/${id}`,
      { text: updatedText, completed },
      { headers: { authorization: token } }
    );

    fetchTasks();
  };

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <div className="app">
      <h1>✨ Dashboard</h1>

      <button onClick={logout}>Logout</button>

      <div className="inputBox">
        <input
          type="text"
          placeholder="Enter task..."
          value={task}
          onChange={(e) => setTask(e.target.value)}
        />

        <button onClick={addTask}>Add</button>
      </div>

      <div className="list">
        {tasks.map((t) => (
          <div className="task" key={t._id}>
            <input
              type="checkbox"
              checked={t.completed}
              onChange={() =>
                updateTask(t._id, t.text, !t.completed)
              }
            />

            <span className={t.completed ? "done" : ""}>
              {t.text}
            </span>

            <button
              onClick={() => {
                const updatedText = prompt("Edit Task", t.text);
                if (updatedText) {
                  updateTask(t._id, updatedText, t.completed);
                }
              }}
            >
              ✏️
            </button>

            <button onClick={() => deleteTask(t._id)}>
              ❌
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;