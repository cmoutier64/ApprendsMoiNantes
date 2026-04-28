import pool from "@/db/db";

/**
 * @module FileUploadDao
 * @description Couche d'accès aux données dédiée aux opérations de mise à jour
 * des URLs de fichiers uploadés. Gère la liaison entre les fichiers physiques
 * (stockés dans `uploads/`) et leurs références en base de données.
 */
export const FileUploadDao = {
  /**
   * Résout l'identifiant de l'utilisateur propriétaire à partir d'un profil.
   * Nécessaire pour construire le chemin de stockage des fichiers utilisateur.
   * @param {number} profileId - L'identifiant du profil.
   * @returns {Promise<number|null>} L'`owner_id` de l'utilisateur, ou `null` si le profil est introuvable.
   */
  getOwnerIdByProfileId: async (profileId) => {
    const result = await pool.query(
      "SELECT owner_id FROM profiles WHERE id = $1",
      [profileId]
    );
    return result.rows.length > 0 ? result.rows[0].owner_id : null;
  },

  /**
   * Met à jour l'URL de la pièce d'identité dans la table `prof_validations`.
   * Appelé après l'upload physique du fichier sur le serveur.
   * @param {number} profileId - L'identifiant du profil professeur.
   * @param {string} url - Le chemin d'accès relatif au fichier uploadé.
   * @returns {Promise<void>}
   */
  updateIdentityCardUrl: async (profileId, url) => {
    await pool.query(
      `UPDATE prof_validations
       SET identity_card_url = $2, last_modified_at = CURRENT_TIMESTAMP
       WHERE profile_id = $1`,
      [profileId, url]
    );
  },

  /**
   * Met à jour l'URL du diplôme dans la table `prof_validations`.
   * Appelé après l'upload physique du fichier sur le serveur.
   * @param {number} profileId - L'identifiant du profil professeur.
   * @param {string} url - Le chemin d'accès relatif au fichier uploadé.
   * @returns {Promise<void>}
   */
  updateDiplomaUrl: async (profileId, url) => {
    await pool.query(
      `UPDATE prof_validations
       SET diploma_url = $2, last_modified_at = CURRENT_TIMESTAMP
       WHERE profile_id = $1`,
      [profileId, url]
    );
  },

  /**
   * Met à jour la photo de profil (`profile_pic`) de tous les profils appartenant à un utilisateur.
   * Un même utilisateur pouvant avoir plusieurs profils (parent + plusieurs enfants),
   * la mise à jour est faite sur `owner_id` plutôt que sur `profile_id`.
   * @param {number} ownerId - L'identifiant de l'utilisateur propriétaire.
   * @param {string} url - Le chemin d'accès relatif à la photo uploadée.
   * @returns {Promise<void>}
   */
  updateProfilePicByOwnerId: async (ownerId, url) => {
    await pool.query(
      `UPDATE profiles
       SET profile_pic = $2
       WHERE owner_id = $1`,
      [ownerId, url]
    );
  }
};
