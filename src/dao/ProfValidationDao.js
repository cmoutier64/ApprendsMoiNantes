import pool from "@/db/db";

/**
 * @module ProfValidationDao
 * @description Couche d'accès aux données pour la table `prof_validations`.
 * Gère le processus de certification des professeurs, de son initialisation
 * (statut `BROUILLON`) jusqu'à la validation ou le rejet par un administrateur.
 *
 * Statuts possibles (enum `validation_status`) :
 * - `BROUILLON` : dossier en cours de remplissage
 * - `EN_ATTENTE_DE_VALIDATION` : soumis, en attente de relecture admin
 * - `DOCUMENTS_MANQUANTS` : l'admin a signalé des manques
 * - `VALIDE` : certification accordée
 * - `REJETE` : certification refusée
 */
export const ProfValidationDao = {
    /**
     * Récupère une validation par son identifiant primaire.
     * @param {number} id - L'identifiant de la validation.
     * @returns {Promise<Object|undefined>} La validation trouvée, ou `undefined`.
     */
    getById: async (id) => {
        const result = await pool.query(
            "SELECT * FROM prof_validations WHERE id = $1",
            [id]
        );
        return result.rows[0];
    },

    /**
     * Récupère la validation associée à un profil professeur.
     * Un profil ne peut avoir qu'une seule entrée (contrainte UNIQUE sur `profile_id`).
     * @param {number} profileId - L'identifiant du profil professeur.
     * @returns {Promise<Object|undefined>} La validation du profil, ou `undefined`.
     */
    getByProfileId: async (profileId) => {
        const result = await pool.query(
            "SELECT * FROM prof_validations WHERE profile_id = $1",
            [profileId]
        );
        return result.rows[0];
    },

    /**
     * Crée une entrée de validation initiale pour un profil professeur.
     * Le statut est automatiquement fixé à `BROUILLON` et l'étape à `1`.
     * Appelé lors de l'inscription d'un professeur.
     * @param {number} profileId - L'identifiant du profil professeur.
     * @returns {Promise<Object>} La validation créée.
     */
    createValidation: async (profileId) => {
        const result = await pool.query(
            `INSERT INTO prof_validations (profile_id, status)
       VALUES ($1, 'BROUILLON')
       RETURNING *;`,
            [profileId]
        );
        return result.rows[0];
    },

    /**
     * Met à jour les URLs des documents justificatifs.
     * Seuls les champs fournis (non nuls) sont mis à jour grâce au COALESCE.
     * @param {number} profileId - L'identifiant du profil professeur.
     * @param {string|null} identityCardUrl - URL de la pièce d'identité uploadée.
     * @param {string|null} diplomaUrl - URL du diplôme uploadé.
     * @returns {Promise<Object>} La validation mise à jour.
     */
    updateDocuments: async (profileId, identityCardUrl, diplomaUrl) => {
        const result = await pool.query(
            `UPDATE prof_validations
       SET identity_card_url = COALESCE($2, identity_card_url),
           diploma_url = COALESCE($3, diploma_url),
           last_modified_at = CURRENT_TIMESTAMP
       WHERE profile_id = $1
       RETURNING *;`,
            [profileId, identityCardUrl, diplomaUrl]
        );
        return result.rows[0];
    },

    /**
     * Met à jour le statut de validation et, optionnellement, le commentaire de l'administrateur.
     * Le commentaire existant est conservé si aucun nouveau n'est fourni (COALESCE).
     * @param {number} profileId - L'identifiant du profil professeur.
     * @param {string} status - Nouveau statut (`EN_ATTENTE_DE_VALIDATION`, `VALIDE`, `REJETE`, etc.).
     * @param {string|null} [adminComment=null] - Commentaire facultatif de l'administrateur.
     * @returns {Promise<Object>} La validation mise à jour.
     */
    updateStatus: async (profileId, status, adminComment = null) => {
        const result = await pool.query(
            `UPDATE prof_validations
       SET status = $2,
           admin_comment = COALESCE($3, admin_comment),
           last_modified_at = CURRENT_TIMESTAMP
       WHERE profile_id = $1
       RETURNING *;`,
            [profileId, status, adminComment]
        );
        return result.rows[0];
    },

    /**
     * Met à jour l'étape courante du wizard de certification (1 à 5).
     * @param {number} profileId - L'identifiant du profil professeur.
     * @param {number} step - La nouvelle étape (entre 1 et 5).
     * @returns {Promise<Object>} La validation mise à jour.
     */
    updateStep: async (profileId, step) => {
        const result = await pool.query(
            `UPDATE prof_validations
       SET step = $2,
           last_modified_at = CURRENT_TIMESTAMP
       WHERE profile_id = $1
       RETURNING *;`,
            [profileId, step]
        );
        return result.rows[0];
    },

    /**
     * Action de validation par l'administrateur : met à jour la validité de chaque document,
     * le statut global et le commentaire administrateur.
     * @param {number} profileId - L'identifiant du profil professeur.
     * @param {boolean} idIsValid - `true` si la pièce d'identité est acceptée.
     * @param {boolean} diplomaIsValid - `true` si le diplôme est accepté.
     * @param {string} status - Nouveau statut résultant de la revue (`VALIDE`, `REJETE`, `DOCUMENTS_MANQUANTS`).
     * @param {string} adminComment - Commentaire de l'administrateur expliquant la décision.
     * @returns {Promise<Object>} La validation mise à jour.
     */
    adminValidateDocuments: async (profileId, idIsValid, diplomaIsValid, status, adminComment) => {
        const result = await pool.query(
            `UPDATE prof_validations
       SET id_is_valid = $2,
           diploma_is_valid = $3,
           status = $4,
           admin_comment = $5,
           last_modified_at = CURRENT_TIMESTAMP
       WHERE profile_id = $1
       RETURNING *;`,
            [profileId, idIsValid, diplomaIsValid, status, adminComment]
        );
        return result.rows[0];
    },

    /**
     * Récupère toutes les validations, avec un filtre optionnel par statut.
     * Utilisé par le tableau de bord administrateur.
     * @param {string|null} [statusFilter=null] - Statut à filtrer (ex : `'EN_ATTENTE_DE_VALIDATION'`). Si `null`, toutes les validations sont retournées.
     * @returns {Promise<Array>} Liste des validations triées par `last_modified_at` décroissant.
     */
    getAllValidations: async (statusFilter = null) => {
        let query = "SELECT * FROM prof_validations";
        const params = [];

        if (statusFilter) {
            query += " WHERE status = $1";
            params.push(statusFilter);
        }

        query += " ORDER BY last_modified_at DESC;";

        const result = await pool.query(query, params);
        return result.rows;
    },

    /**
     * Supprime l'entrée de validation d'un profil professeur.
     * @param {number} profileId - L'identifiant du profil professeur.
     * @returns {Promise<Object|undefined>} La validation supprimée.
     */
    deleteValidation: async (profileId) => {
        const result = await pool.query(
            "DELETE FROM prof_validations WHERE profile_id = $1 RETURNING *;",
            [profileId]
        );
        return result.rows[0];
    }
};
