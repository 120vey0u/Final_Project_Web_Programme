const express = require("express");
const cors = require("cors");
const session = require("express-session");
const path = require("path");
require("dotenv").config();

const dbConnect = require("./db/dbConnect");
const SchemaInfo = require("./db/schemaInfo");
const requireAuth = require("./middleware/auth");
const AdminRouter = require("./routes/AdminRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

const app = express();
dbConnect();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || "photo-sharing-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 },
  })
);

app.use("/images", express.static(path.join(__dirname, "images")));

app.get("/test/info", requireAuth, async (req, res) => {
  try {
    const info = await SchemaInfo.findOne({});
    return res.status(200).send(info);
  } catch (error) {
    return res.status(500).send("Error fetching schema info");
  }
});

app.use("/admin", AdminRouter);
app.use("/user", UserRouter);
app.use("/", PhotoRouter);

app.get("/", (req, res) => {
  res.send({ message: "Hello from photo-sharing app API!" });
});

app.listen(8081, () => {
  console.log("Server listening on port 8081");
});
