import pool from "@/db/db";

export const ConversationDAO = {
  // Récupérer toutes les conversations d'un profil (profileId)
  getByProfileId: async (profileId) => {
    const query = `
      SELECT 
          c.id,
          c.prof_id,
          c.parent_id,
          c.updated_at,
          CASE 
              WHEN c.prof_id = $1 THEN p2.firstname 
              ELSE p1.firstname 
          END AS other_profile_name,
          CASE 
              WHEN c.prof_id = $1 THEN p2.profile_pic 
              ELSE p1.profile_pic 
          END AS other_profile_pic,
          last_msg.content AS last_message_content,
          last_msg.created_at AS last_message_date,
          last_msg.is_read AS last_message_is_read,
          last_msg.sender_id AS last_message_sender_id
      FROM conversations c
      JOIN profiles p1 ON c.prof_id = p1.id
      JOIN profiles p2 ON c.parent_id = p2.id
      LEFT JOIN LATERAL (
          SELECT content, created_at, is_read, sender_id
          FROM messages m
          WHERE m.conversation_id = c.id
          ORDER BY m.created_at DESC
          LIMIT 1
      ) last_msg ON TRUE
      WHERE c.prof_id = $1 OR c.parent_id = $1
      ORDER BY c.updated_at DESC;
    `;
    const result = await pool.query(query, [profileId]);
    return result.rows;
  },

  // Récupère toutes les conversations
  getAllConvs: async () => {
    const result = await pool.query("SELECT * FROM conversations;");
    return result.rows;
  },

  // Supprime une conversation par ID
  deleteConv: async (id) => {
    const result = await pool.query(
      "DELETE FROM conversations WHERE id = $1 RETURNING *;",
      [id]
    );
    return result.rows[0];
  },

  // Récupère tous les messages d'une conversation
  getMessagesById: async (conversationId) => {
    const result = await pool.query(
      "SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC;",
      [conversationId]
    );
    return result.rows;
  },

  // Récupère le dernier message d'une conversation
  getLastMessage: async (conversationId) => {
    const result = await pool.query(
      "SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at DESC LIMIT 1;",
      [conversationId]
    );
    return result.rows[0];
  },

  // Crée un message dans une conversation
  createMessage: async (conversationId, senderId, content) => {
    const result = await pool.query(
      `INSERT INTO messages (conversation_id, sender_id, content)
       VALUES ($1, $2, $3)
       RETURNING *;`,
      [conversationId, senderId, content]
    );

    // Met à jour updated_at de la conversation
    await pool.query(
      "UPDATE conversations SET updated_at = NOW() WHERE id = $1;",
      [conversationId]
    );

    return result.rows[0];
  },

  // Crée une conversation entre deux profils
  createConversation: async (profId, parentId) => {
    const result = await pool.query(
      `INSERT INTO conversations (prof_id, parent_id)
       VALUES ($1, $2)
       RETURNING *;`,
      [profId, parentId]
    );
    return result.rows[0];
  },

  // Marque les messages comme lus pour une conversation et un profil
  markMessagesAsRead: async (conversationId, profileId) => {
    const result = await pool.query(
      "UPDATE messages SET is_read = true WHERE conversation_id = $1 AND sender_id != $2 RETURNING *;",
      [conversationId, profileId]
    );
    return result.rows;
  },
};