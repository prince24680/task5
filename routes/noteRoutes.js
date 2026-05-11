const express = require("express");

const router = express.Router();

const Note = require("../models/Note");

const auth = require("../middleware/auth");

// Create Note
router.post("/add", auth, async (req, res) => {

  const note = new Note({
    title: req.body.title,
    content: req.body.content,
    userId: req.user.id
  });

  await note.save();

  res.json(note);
});

// Get Notes
router.get("/", auth, async (req, res) => {

  const notes = await Note.find({
    userId: req.user.id
  });

  res.json(notes);
});

// Update Note
router.put("/:id", auth, async (req, res) => {

  const note = await Note.findById(req.params.id);

  if (note.userId.toString() !== req.user.id) {
    return res.status(403).json({
      message: "Unauthorized"
    });
  }

  note.title = req.body.title;
  note.content = req.body.content;

  await note.save();

  res.json(note);
});

// Delete Note
router.delete("/:id", auth, async (req, res) => {

  const note = await Note.findById(req.params.id);

  if (note.userId.toString() !== req.user.id) {
    return res.status(403).json({
      message: "Unauthorized"
    });
  }

  await Note.findByIdAndDelete(req.params.id);

  res.json({
    message: "Note Deleted"
  });

});

module.exports = router;