const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

const JWT_SECRET = "mysecretkey";

// ================= MONGODB =================

mongoose.connect("mongodb://127.0.0.1:27017/todoDB")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// ================= USER MODEL =================

const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String
});

const User = mongoose.model("User", UserSchema);

// ================= TASK MODEL =================

const TaskSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true
  },

  content: {
    type: String,
    required: true
  },

  completed: {
    type: Boolean,
    default: false
  },

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }

}, { timestamps: true });

const Task = mongoose.model("Task", TaskSchema);

// ================= REGISTER =================

app.post("/register", async (req, res) => {

  try {

    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {

      return res.status(400).json({
        message: "Email already exists"
      });

    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword
    });

    await user.save();

    res.json({
      message: "User Registered Successfully"
    });

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

});

// ================= LOGIN =================

app.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {

      return res.status(400).json({
        message: "User not found"
      });

    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {

      return res.status(400).json({
        message: "Invalid password"
      });

    }

    const token = jwt.sign(
      { id: user._id },
      JWT_SECRET,
      {
        expiresIn: "1h"
      }
    );

    res.json({
      token
    });

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

});

// ================= AUTH MIDDLEWARE =================

const authMiddleware = (req, res, next) => {

  const token = req.headers["authorization"];

  if (!token) {

    return res.status(401).json({
      message: "No token"
    });

  }

  try {

    const decoded = jwt.verify(
      token,
      JWT_SECRET
    );

    req.user = decoded;

    next();

  } catch {

    res.status(401).json({
      message: "Invalid token"
    });

  }

};

// ================= ADD TASK =================

app.post("/add", authMiddleware, async (req, res) => {

  try {

    const newTask = new Task({

      title: req.body.title,
      content: req.body.content,
      userId: req.user.id

    });

    await newTask.save();

    res.json(newTask);

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

});

// ================= GET TASKS =================

app.get("/tasks", authMiddleware, async (req, res) => {

  try {

    const tasks = await Task.find({
      userId: req.user.id
    });

    res.json(tasks);

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

});

// ================= UPDATE TASK =================

app.put("/update/:id", authMiddleware, async (req, res) => {

  try {

    const task = await Task.findById(req.params.id);

    if (!task) {

      return res.status(404).json({
        message: "Task not found"
      });

    }

    if (task.userId.toString() !== req.user.id) {

      return res.status(403).json({
        message: "Unauthorized"
      });

    }

    task.title = req.body.title;
    task.content = req.body.content;
    task.completed = req.body.completed;

    await task.save();

    res.json(task);

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

});

// ================= DELETE TASK =================

app.delete("/delete/:id", authMiddleware, async (req, res) => {

  try {

    const task = await Task.findById(req.params.id);

    if (!task) {

      return res.status(404).json({
        message: "Task not found"
      });

    }

    if (task.userId.toString() !== req.user.id) {

      return res.status(403).json({
        message: "Unauthorized"
      });

    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({
      message: "Deleted Successfully"
    });

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

});

// ================= SERVER =================

app.listen(5000, () => {
  console.log("Server running on port 5000");
});