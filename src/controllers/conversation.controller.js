const conversationModel = require("../models/conversation.model");
const createConversation = async (req, res) => {
  const { participant_ids, created_by, name, type } = req.body;
  if (participant_ids == void 0) return res.error({ message: "Loi" }, 422);
  const { insertId } = await conversationModel.CreateConverSation(
    created_by,
    name,
    type
  );
  let insert_ids = [];
  for (let i = 0; i < participant_ids.length; i++) {
    const data = await conversationModel.InsertUserToConversation(
      insertId,
      participant_ids[i]
    );
    insert_ids.push(data);
  }

  return res.success(insert_ids, 201);
};
const getConversationsByCurrentUser = async (req, res) => {
  const user = req.user;
  if (user == void 0) {
    return res.error({ message: "Unauthorized" }, 422);
  }
  const data = await conversationModel.findConversationsByUserId(user.id);
  return res.success(data, 200);
};
const insertUserToConversation = async (req, res) => {
  const conversation_id = +req.params.id;
  const { user_id } = req.body;
  const data = await conversationModel.InsertUserToConversation(
    conversation_id,
    user_id
  );
  return res.success(data, 200);
};
const insertMessageByCurrentUser = async (req, res) => {
  const conversation_id = +req.params.id;
  const sender = req.user;
  if (sender == void 0) {
    return res.error({ message: "Unauthorized" }, 422);
  }
  const { message } = req.body;
  const data = await conversationModel.InsertMessage(
    conversation_id,
    sender.id,
    message
  );
  return res.success(data, 201);
};
const getMessageInConversation = async (req, res) => {
  const conversation_id = +req.params.id;
  const data = await conversationModel.findMessageInConversation(
    conversation_id
  );
  return res.success(data, 200);
};
module.exports = {
  createConversation,
  insertMessageByCurrentUser,
  insertUserToConversation,
  getMessageInConversation,
  getConversationsByCurrentUser,
};
