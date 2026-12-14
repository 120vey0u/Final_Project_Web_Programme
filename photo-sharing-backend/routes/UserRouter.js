const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const requireAuth = require("../middleware/auth");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const {
      login_name,
      password,
      first_name,
      last_name,
      location = "",
      description = "",
      occupation = "",
    } = req.body || {};

    if (!login_name?.trim() || !password?.trim() || !first_name?.trim() || !last_name?.trim()) {
      return res.status(400).send("login_name, password, first_name and last_name are required");
    }

    const existed = await User.findOne({ login_name: login_name.trim() });
    if (existed) {
      return res.status(400).send("login_name already exists");
    }

    const newUser = await User.create({
      login_name: login_name.trim(),
      password,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location,
      description,
      occupation,
    });

    return res.status(200).send({
      _id: newUser._id,
      login_name: newUser.login_name,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
    });
  } catch (error) {
    return res.status(500).send("Error registering user");
  }
});

router.get("/list", requireAuth, async (req, res) => {
  try {
    const users = await User.find({}).select("_id first_name last_name");
    return res.status(200).send(users);
  } catch (error) {
    return res.status(500).send("Error fetching user list");
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send("Invalid user id");
    }

    const user = await User.findById(id).select(
      "_id first_name last_name location description occupation"
    );
    if (!user) {
      return res.status(400).send("User not found");
    }

    return res.status(200).send(user);
  } catch (error) {
    return res.status(500).send("Error fetching user detail");
  }
});

module.exports = router;
