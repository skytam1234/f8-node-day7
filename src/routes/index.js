const express = require("express");
const userRoute = require("./users.route");
const authRoute = require("./auth.route");
const conversationRoute = require("./conversations.route");
const router = express.Router();
router.use("/users", userRoute);
router.use("/auth", authRoute);
router.use("/conversations", conversationRoute);
module.exports = router;
