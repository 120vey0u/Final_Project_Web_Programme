const express = require("express");
const User = require("../db/userModel");

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { login_name, password } = req.body || {};
    if (!login_name?.trim() || !password) {
      return res.status(400).send("Missing login_name or password");
    }

    const user = await User.findOne({ login_name: login_name.trim() });
    if (!user || user.password !== password) {
      return res.status(400).send("Invalid login_name or password");
    }

    req.session.user_id = user._id;
    req.session.login_name = user.login_name;

    return res.status(200).send({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
    });
  } catch (error) {
    return res.status(500).send("Internal server error");
  }
});

router.post("/logout", (req, res) => {
  if (!req.session?.user_id) {
    return res.status(400).send("Not logged in");
  }

  return req.session.destroy((error) => {
    if (error) return res.status(500).send("Logout failed");
    return res.status(200).send({ message: "Logout successful" });
  });
});

module.exports = router;
