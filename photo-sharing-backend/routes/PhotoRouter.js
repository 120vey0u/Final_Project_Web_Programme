const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const requireAuth = require("../middleware/auth");

const router = express.Router();

const imagesDir = path.join(__dirname, "../images");
fs.mkdirSync(imagesDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, imagesDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname) || ".jpg";
      cb(null, `U${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`);
    },
  }),
});

router.get("/photosOfUser/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send("Invalid user id");
    }

    const userExists = await User.exists({ _id: id });
    if (!userExists) {
      return res.status(400).send("User not found");
    }

    const photos = await Photo.find({ user_id: id })
      .select("_id user_id comments file_name date_time")
      .lean();

    for (const photo of photos) {
      const formattedComments = [];
      for (const c of photo.comments || []) {
        const author = c.user_id
          ? await User.findById(c.user_id).select("_id first_name last_name").lean()
          : null;

        formattedComments.push({
          _id: c._id,
          comment: c.comment,
          date_time: c.date_time,
          user: author,
        });
      }
      photo.comments = formattedComments;
    }

    return res.status(200).send(photos);
  } catch (error) {
    return res.status(500).send("Error fetching user photos");
  }
});

router.post("/commentsOfPhoto/:photo_id", requireAuth, async (req, res) => {
  try {
    const { photo_id } = req.params;
    const { comment } = req.body || {};

    if (!comment?.trim()) {
      return res.status(400).send("Comment cannot be empty");
    }
    if (!mongoose.Types.ObjectId.isValid(photo_id)) {
      return res.status(400).send("Invalid photo id");
    }

    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return res.status(400).send("Photo not found");
    }

    photo.comments.push({
      comment: comment.trim(),
      date_time: new Date(),
      user_id: req.session.user_id,
    });

    await photo.save();
    return res.status(200).send(photo);
  } catch (error) {
    return res.status(500).send("Error adding comment");
  }
});

router.post("/photos/new", requireAuth, upload.any(), async (req, res) => {
  try {
    const file = req.files?.[0];
    if (!file) {
      return res.status(400).send("No photo file uploaded");
    }

    const newPhoto = await Photo.create({
      file_name: file.filename,
      date_time: new Date(),
      user_id: req.session.user_id,
      comments: [],
    });

    return res.status(200).send(newPhoto);
  } catch (error) {
    return res.status(500).send("Error uploading photo");
  }
});

module.exports = router;
