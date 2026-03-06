import pool from "@/db/db";

export const ProfValidationDao = {
    // Récupérer une validation par ID
    getById: async (id) => {
        const result = await pool.query(
            "SELECT * FROM prof_validations WHERE id = $1",
            [id]
        );
        return result.rows[0];
    },

    // Récupérer la validation d'un profil professeur
    getByProfileId: async (profileId) => {
        const result = await pool.query(
            "SELECT * FROM prof_validations WHERE profile_id = $1",
            [profileId]
        );
        return result.rows[0];
    },

    // Créer une nouvelle entrée de validation pour un profil
    createValidation: async (profileId) => {
        const result = await pool.query(
            `INSERT INTO prof_validations (profile_id, status)
       VALUES ($1, 'BROUILLON')
       RETURNING *;`,
            [profileId]
        );
        return result.rows[0];
    },

    // Mettre à jour les documents (carte d'identité, diplôme)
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

    // Mettre à jour le statut de validation (par l'Admin ou le Prof)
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

    // Mettre à jour l'étape courante de validation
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

    // Validation par l'administrateur (statut des documents et statut général)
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

    // Récupérer toutes les validations (pour le dashboard admin par exemple)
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

    // Supprimer une validation
    deleteValidation: async (profileId) => {
        const result = await pool.query(
            "DELETE FROM prof_validations WHERE profile_id = $1 RETURNING *;",
            [profileId]
        );
        return result.rows[0];
    }
};
