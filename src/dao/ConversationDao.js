import pool from "@/db/db";

/**
 * @module ConversationDAO
 * @description Couche d'accès aux données pour les tables `conversations` et `messages`.
 * Une conversation relie toujours un profil professeur (`prof_id`) et un profil parent (`parent_id`).
 * Les messages sont ordonnés chronologiquement et peuvent être marqués comme lus.
 */
export const ConversationDAO = {
  /**
   * Récupère toutes les conversations d'un profil (professeur ou parent),
   * enrichies avec le nom et la photo de l'interlocuteur, ainsi que le dernier message
   * (contenu, date, statut de lecture, expéditeur) via une LATERAL JOIN.
   * @param {number} profileId - L'identifiant du profil dont on veut les conversations.
   * @returns {Promise<Array>} Liste des conversations triées par `updated_at` décroissant.
   */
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

  /**
   * Récupère toutes les conversations de la base de données.
   * @returns {Promise<Array>} Liste de toutes les conversations.
   */
  getAllConvs: async () => {
    const result = await pool.query("SELECT * FROM conversations;");
    return result.rows;
  },

  /**
   * Supprime une conversation par son identifiant (et ses messages en cascade si configuré).
   * @param {number} id - L'identifiant de la conversation à supprimer.
   * @returns {Promise<Object|undefined>} La conversation supprimée.
   */
  deleteConv: async (id) => {
    const result = await pool.query(
      "DELETE FROM conversations WHERE id = $1 RETURNING *;",
      [id]
    );
    return result.rows[0];
  },

  /**
   * Récupère tous les messages d'une conversation, triés par date d'envoi croissante.
   * @param {number} conversationId - L'identifiant de la conversation.
   * @returns {Promise<Array>} Liste des messages dans l'ordre chronologique.
   */
  getMessagesById: async (conversationId) => {
    const result = await pool.query(
      "SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC;",
      [conversationId]
    );
    return result.rows;
  },

  /**
   * Récupère le dernier message envoyé dans une conversation.
   * @param {number} conversationId - L'identifiant de la conversation.
   * @returns {Promise<Object|undefined>} Le message le plus récent.
   */
  getLastMessage: async (conversationId) => {
    const result = await pool.query(
      "SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at DESC LIMIT 1;",
      [conversationId]
    );
    return result.rows[0];
  },

  /**
   * Crée un nouveau message dans une conversation et met à jour le champ `updated_at`
   * de la conversation pour la faire remonter dans la liste.
   * @param {number} conversationId - L'identifiant de la conversation.
   * @param {number} senderId - L'identifiant du profil expéditeur.
   * @param {string} content - Le contenu textuel du message.
   * @returns {Promise<Object>} Le message créé.
   */
  createMessage: async (conversationId, senderId, content) => {
    const result = await pool.query(
      `INSERT INTO messages (conversation_id, sender_id, content)
       VALUES ($1, $2, $3)
       RETURNING *;`,
      [conversationId, senderId, content]
    );

    await pool.query(
      "UPDATE conversations SET updated_at = NOW() WHERE id = $1;",
      [conversationId]
    );

    return result.rows[0];
  },

  /**
   * Crée une nouvelle conversation entre un professeur et un parent.
   * @param {number} profId - L'identifiant du profil professeur.
   * @param {number} parentId - L'identifiant du profil parent.
   * @returns {Promise<Object>} La conversation créée.
   */
  createConversation: async (profId, parentId) => {
    const result = await pool.query(
      `INSERT INTO conversations (prof_id, parent_id)
       VALUES ($1, $2)
       RETURNING *;`,
      [profId, parentId]
    );
    return result.rows[0];
  },

  /**
   * Marque comme lus tous les messages d'une conversation qui n'ont pas été envoyés par le profil donné.
   * Permet d'indiquer que le destinataire a lu les messages reçus.
   * @param {number} conversationId - L'identifiant de la conversation.
   * @param {number} profileId - L'identifiant du profil qui lit les messages (les siens ne sont pas affectés).
   * @returns {Promise<Array>} Les messages mis à jour.
   */
  markMessagesAsRead: async (conversationId, profileId) => {
    const result = await pool.query(
      "UPDATE messages SET is_read = true WHERE conversation_id = $1 AND sender_id != $2 RETURNING *;",
      [conversationId, profileId]
    );
    return result.rows;
  },
};
