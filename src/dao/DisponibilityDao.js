import pool from "@/db/db";

/**
 * @module DisponibilityDAO
 * @description Couche d'accès aux données pour la table `disponibilities`.
 * Gère les créneaux de disponibilité des professeurs, y compris la détection
 * de chevauchements pour les créneaux récurrents (simulation sur 52 semaines).
 */
export const DisponibilityDAO = {
  /**
   * Récupère toutes les disponibilités d'un professeur, triées par date de début croissante.
   * @param {number} prof_id - L'identifiant du profil professeur.
   * @returns {Promise<Array>} Liste des créneaux de disponibilité.
   */
  getByProfId: async (prof_id) => {
    const result = await pool.query(
      `SELECT * FROM disponibilities WHERE prof_id = $1 ORDER BY start_time ASC`,
      [prof_id]
    );
    return result.rows;
  },

  /**
   * Vérifie si un nouveau créneau chevauche un créneau existant pour un professeur.
   * Les créneaux récurrents sont simulés sur 52 semaines (1 an glissant).
   * Un créneau existant peut être exclu de la vérification (utile lors d'une modification).
   *
   * @param {number} prof_id - L'identifiant du professeur.
   * @param {string} start_time - Date et heure de début du nouveau créneau (ISO 8601).
   * @param {string} end_time - Date et heure de fin du nouveau créneau (ISO 8601).
   * @param {boolean} is_recurring - `true` si le nouveau créneau est hebdomadaire.
   * @param {number|null} [exclude_id=null] - Identifiant du créneau à exclure de la vérification (pour les mises à jour).
   * @returns {Promise<boolean>} `true` s'il y a un chevauchement, `false` sinon.
   */
  checkOverlap: async (prof_id, start_time, end_time, is_recurring, exclude_id = null) => {
    const result = await pool.query(`SELECT * FROM disponibilities WHERE prof_id = $1`, [prof_id]);
    const all = result.rows;

    let newInstances = [];
    const baseNewStart = new Date(start_time);
    const baseNewEnd = new Date(end_time);

    if (is_recurring) {
        for (let i = 0; i < 52; i++) {
            newInstances.push({
                start: new Date(baseNewStart.getTime() + i * 7 * 24 * 60 * 60 * 1000).getTime(),
                end: new Date(baseNewEnd.getTime() + i * 7 * 24 * 60 * 60 * 1000).getTime()
            });
        }
    } else {
        newInstances.push({ start: baseNewStart.getTime(), end: baseNewEnd.getTime() });
    }

    for (const item of all) {
        if (exclude_id && item.id == exclude_id) continue;

        let itemInstances = [];
        const baseItemStart = new Date(item.start_time);
        const baseItemEnd = new Date(item.end_time);

        if (item.is_recurring) {
            for (let i = 0; i < 52; i++) {
                itemInstances.push({
                    start: new Date(baseItemStart.getTime() + i * 7 * 24 * 60 * 60 * 1000).getTime(),
                    end: new Date(baseItemEnd.getTime() + i * 7 * 24 * 60 * 60 * 1000).getTime()
                });
            }
        } else {
            itemInstances.push({ start: baseItemStart.getTime(), end: baseItemEnd.getTime() });
        }

        for (const newInst of newInstances) {
            for (const itemInst of itemInstances) {
                // Collision : A commence avant la fin de B ET A finit après le début de B
                if (newInst.start < itemInst.end && newInst.end > itemInst.start) {
                    return true;
                }
            }
        }
    }
    return false;
  },

  /**
   * Ajoute un nouveau créneau de disponibilité pour un professeur.
   * @param {Object} param0 - Les données du créneau.
   * @param {number} param0.prof_id - L'identifiant du professeur.
   * @param {string} param0.start_time - Date et heure de début.
   * @param {string} param0.end_time - Date et heure de fin.
   * @param {boolean} param0.is_recurring - `true` si le créneau se répète chaque semaine.
   * @returns {Promise<Object>} Le créneau de disponibilité créé.
   */
  addAvailability: async ({ prof_id, start_time, end_time, is_recurring }) => {
    const result = await pool.query(
      `INSERT INTO disponibilities (prof_id, start_time, end_time, is_recurring)
       VALUES ($1, $2, $3, $4)
       RETURNING *;`,
      [prof_id, start_time, end_time, is_recurring || false]
    );
    return result.rows[0];
  },

  /**
   * Met à jour un créneau de disponibilité existant.
   * @param {number} id - L'identifiant du créneau à modifier.
   * @param {Object} param1 - Les nouvelles valeurs.
   * @param {string} param1.start_time - Nouvelle date de début.
   * @param {string} param1.end_time - Nouvelle date de fin.
   * @param {boolean} param1.is_recurring - Nouveau statut de récurrence.
   * @returns {Promise<Object>} Le créneau mis à jour.
   */
  updateAvailability: async (id, { start_time, end_time, is_recurring }) => {
    const result = await pool.query(
      `UPDATE disponibilities
       SET start_time = $1, end_time = $2, is_recurring = $3
       WHERE id = $4
       RETURNING *;`,
      [start_time, end_time, is_recurring, id]
    );
    return result.rows[0];
  },

  /**
   * Supprime un créneau de disponibilité par son identifiant.
   * @param {number} id - L'identifiant du créneau à supprimer.
   * @returns {Promise<Object|undefined>} Le créneau supprimé.
   */
  deleteAvailability: async (id) => {
    const result = await pool.query(
      "DELETE FROM disponibilities WHERE id = $1 RETURNING *;",
      [id]
    );
    return result.rows[0];
  }
};
