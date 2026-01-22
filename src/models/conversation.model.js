const pool = require("../config/database");

class Conversation {
  async CreateConverSation(created_by, name, type = "direct") {
    const [insertId] = await pool.query(
      `insert into conversations ( created_by , name , type) values ( ? , ?, ?)`,
      [created_by, name, type]
    );
    if (insertId) {
      return insertId;
    }
    return null;
  }

  async findConversationsByUserId(user_id) {
    const [rows] = await pool.query(
      `select * from conversations, conversation_participants where conversations.id=conversation_participants.conversation_id and user_id = ?;`,
      [user_id]
    );
    return rows;
  }
  async InsertUserToConversation(conversation_id, user_id) {
    const [insertId] = await pool.query(
      `insert into conversation_participants ( conversation_id ,user_id) values ( ? , ?)`,
      [conversation_id, user_id]
    );
    return insertId;
  }
  async InsertMessage(conversation_id, sender_id, content) {
    const [insertId] = await pool.query(
      `insert into messages ( conversation_id , sender_id , content) values ( ? , ? ,?)`,
      [conversation_id, sender_id, content]
    );
    return insertId;
  }
  async findMessageInConversation(conversation_id) {
    const [rows] = await pool.query(
      `select * from messages, users where messages.sender_id = users.id and conversation_id = ? order by messages.created_at desc`,
      [conversation_id]
    );
    return rows;
  }
}

module.exports = new Conversation();
