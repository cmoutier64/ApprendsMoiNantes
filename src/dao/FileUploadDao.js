import pool from "@/db/db";

export const FileUploadDao = {
  getOwnerIdByProfileId: async (profileId) => {
    const result = await pool.query(
      "SELECT owner_id FROM profiles WHERE id = $1",
      [profileId]
    );
    return result.rows.length > 0 ? result.rows[0].owner_id : null;
  },

  updateIdentityCardUrl: async (profileId, url) => {
    await pool.query(
      `UPDATE prof_validations
       SET identity_card_url = $2, last_modified_at = CURRENT_TIMESTAMP
       WHERE profile_id = $1`,
      [profileId, url]
    );
  },

  updateDiplomaUrl: async (profileId, url) => {
    await pool.query(
      `UPDATE prof_validations
       SET diploma_url = $2, last_modified_at = CURRENT_TIMESTAMP
       WHERE profile_id = $1`,
      [profileId, url]
    );
  },

  updateProfilePicByOwnerId: async (ownerId, url) => {
    await pool.query(
      `UPDATE profiles
       SET profile_pic = $2
       WHERE owner_id = $1`,
      [ownerId, url]
    );
  }
};
