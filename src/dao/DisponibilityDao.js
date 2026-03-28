import pool from "@/db/db";

export const DisponibilityDAO = {
  // Récupérer les disponibilités d'un professeur
  getByProfId: async (prof_id) => {
    const result = await pool.query(
      `SELECT * FROM disponibilities WHERE prof_id = $1 ORDER BY start_time ASC`,
      [prof_id]
    );
    return result.rows;
  },

  // Vérifier si un nouveau créneau chevauche un créneau existant sur 1 an glissant (en incluant la logique de récurrence)
  checkOverlap: async (prof_id, start_time, end_time, is_recurring, exclude_id = null) => {
    // 1. Récupérer toutes les dispos du prof
    const result = await pool.query(`SELECT * FROM disponibilities WHERE prof_id = $1`, [prof_id]);
    const all = result.rows;
    
    // 2. Générer les instances du NOUVEAU créneau (1 seule, ou 52 si récurrent)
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

    // 3. Comparer avec les créneaux existants en base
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

        // Test de collision physique entre toutes les instances simulées
        for (const newInst of newInstances) {
            for (const itemInst of itemInstances) {
                // Si (A commence avant la fin de B) ET (A termine après le début de B) -> COLLISION
                if (newInst.start < itemInst.end && newInst.end > itemInst.start) {
                    return true;
                }
            }
        }
    }
    return false;
  },

  // Ajouter une nouvelle disponibilité
  addAvailability: async ({ prof_id, start_time, end_time, is_recurring }) => {
    const result = await pool.query(
      `INSERT INTO disponibilities (prof_id, start_time, end_time, is_recurring)
       VALUES ($1, $2, $3, $4)
       RETURNING *;`,
      [prof_id, start_time, end_time, is_recurring || false]
    );
    return result.rows[0];
  },

  // Modifier une disponibilité existante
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

  // Supprimer une disponibilité
  deleteAvailability: async (id) => {
    const result = await pool.query(
      "DELETE FROM disponibilities WHERE id = $1 RETURNING *;",
      [id]
    );
    return result.rows[0];
  }
};
