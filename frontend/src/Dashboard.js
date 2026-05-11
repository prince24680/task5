import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
import {
  FaTrash,
  FaEdit,
  FaCheckCircle,
  FaSearch
} from "react-icons/fa";

function Dashboard() {

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [tasks, setTasks] = useState([]);

  const [search, setSearch] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchTasks();
  }, []);

  // ================= FETCH TASKS =================

  const fetchTasks = async () => {

    try {

      const res = await axios.get(
        "http://localhost:5000/tasks",
        {
          headers: {
            authorization: token
          }
        }
      );

      setTasks(res.data);

    } catch (err) {

      console.log(err);

    }
  };

  // ================= ADD TASK =================

  const addTask = async () => {

    if (!title || !content) {
      alert("Please fill all fields");
      return;
    }

    try {

      await axios.post(
        "http://localhost:5000/add",
        {
          title,
          content
        },
        {
          headers: {
            authorization: token
          }
        }
      );

      setTitle("");
      setContent("");

      fetchTasks();

    } catch (err) {

      console.log(err);

    }
  };

  // ================= DELETE TASK =================

  const deleteTask = async (id) => {

    try {

      await axios.delete(
        `http://localhost:5000/delete/${id}`,
        {
          headers: {
            authorization: token
          }
        }
      );

      fetchTasks();

    } catch (err) {

      console.log(err);

    }
  };

  // ================= COMPLETE TASK =================

  const toggleTask = async (task) => {

    try {

      await axios.put(
        `http://localhost:5000/update/${task._id}`,
        {
          title: task.title,
          content: task.content,
          completed: !task.completed
        },
        {
          headers: {
            authorization: token
          }
        }
      );

      fetchTasks();

    } catch (err) {

      console.log(err);

    }
  };

  // ================= EDIT TASK =================

  const editTask = async (task) => {

    const updatedTitle = prompt(
      "Edit Title",
      task.title
    );

    const updatedContent = prompt(
      "Edit Content",
      task.content
    );

    if (!updatedTitle || !updatedContent) return;

    try {

      await axios.put(
        `http://localhost:5000/update/${task._id}`,
        {
          title: updatedTitle,
          content: updatedContent,
          completed: task.completed
        },
        {
          headers: {
            authorization: token
          }
        }
      );

      fetchTasks();

    } catch (err) {

      console.log(err);

    }
  };

  // ================= LOGOUT =================

  const logout = () => {

    localStorage.removeItem("token");

    window.location.href = "/";
  };

  // ================= FILTER =================

  const filteredTasks = tasks.filter((task) =>
    task.title
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;


const percentage =
  tasks.length === 0
    ? 0
    : Math.round(
        (completedTasks / tasks.length) * 100
      );

 return (

  <div className="dashboard">

    {/* HEADER */}

    <div className="topBar">

      <div>

        <h1>✅ To-Do Dashboard</h1>

        <p className="taskStats">
          Total: {tasks.length} |
          Completed: {completedTasks}
        </p>

        <div className="progressBar">

          <div
            className="progressFill"
            style={{
              width: `${percentage}%`
            }}
          ></div>

        </div>

      </div>

      <div className="topRight">

        <div>

          <h2 className="greeting">
            👋 Welcome Back, Prince
          </h2>

          <p className="dateText">
            {new Date().toDateString()}
          </p>

        </div>

        <button
          className="logoutBtn"
          onClick={logout}
        >
          Logout
        </button>

      </div>

    </div>

    {/* MAIN LAYOUT */}

    <div className="mainLayout">

      {/* LEFT */}

      <div>

        <div className="searchWrapper">

          <FaSearch className="searchIcon" />

          <input
            className="searchBox"
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

        </div>

        <div className="taskGrid">

          {filteredTasks.length === 0 ? (
              <>
            <div className="emptyState">

              <h1>📭</h1>

              <h2>No Tasks Yet</h2>

              <p>
                Add your first task 🚀
              </p>

            </div>
            <div className="statsCard">

  <h2>🔥 Productivity</h2>

  <h1>{percentage}%</h1>

  <p>Completion Rate</p>

</div>
            </>

          ) : (

            filteredTasks.map((task) => (

              <div
                className="taskCard"
                key={task._id}
              >

                <div className="cardHeader">

                  <h3>{task.title}</h3>

                </div>

                <p>{task.content}</p>

                <div className="cardActions">

                  <button
                    className="editBtn"
                    onClick={() =>
                      editTask(task)
                    }
                  >
                    <FaEdit />
                  </button>

                  <button
                    className="deleteBtn"
                    onClick={() =>
                      deleteTask(task._id)
                    }
                  >
                    <FaTrash />
                  </button>

                </div>

              </div>

            ))

          )}

        </div>

      </div>

      {/* RIGHT */}

      <div className="rightSide">

        <div className="taskForm">

          <input
            type="text"
            placeholder="Enter Task Title"
            value={title}
            onChange={(e) =>
              setTitle(e.target.value)
            }
          />

          <select className="prioritySelect">

            <option>Low Priority</option>

            <option>Medium Priority</option>

            <option>High Priority</option>

          </select>

          <textarea
            placeholder="Write your task..."
            value={content}
            onChange={(e) =>
              setContent(e.target.value)
            }
          />

          <button onClick={addTask}>
            ✨ Add Task
          </button>

        </div>

        

        <div className="quoteCard">

          <h3>💡 Motivation</h3>

          <p>
            “Success comes from consistency.”
          </p>

        </div>

      </div>

    </div>

  </div>

);
}

export default Dashboard;