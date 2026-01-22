const express = require("express");
const {
  getConversationsByCurrentUser,
  insertMessageByCurrentUser,
  insertUserToConversation,
  getMessageInConversation,
  createConversation,
} = require("../controllers/conversation.controller");
const authRequired = require("../middlewares/authRequired");
const router = express.Router();

router.post("/", createConversation);
router.get("/", authRequired, getConversationsByCurrentUser);
router.post("/:id/participants", insertUserToConversation);
router.post("/:id/messages", authRequired, insertMessageByCurrentUser);
router.get("/:id/messages", getMessageInConversation);
module.exports = router;
