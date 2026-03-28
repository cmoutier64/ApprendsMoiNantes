import { DisponibilityDAO } from '@/dao/DisponibilityDao';

/**
 * @swagger
 * /api/disponibilities:
 *   post:
 *     tags:
 *       - Disponibilités
 *     summary: Ajouter une disponibilité
 *     description: Crée un nouveau créneau de disponibilité pour un professeur
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - prof_id
 *               - start_time
 *               - end_time
 *             properties:
 *               prof_id:
 *                 type: integer
 *                 example: 2
 *               start_time:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-05-01T14:00:00Z"
 *               end_time:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-05-01T16:00:00Z"
 *               is_recurring:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       201:
 *         description: Disponibilité ajoutée avec succès
 *       400:
 *         description: Données incomplètes
 *       500:
 *         description: Server error
 */
export async function POST(req) {
  try {
    const body = await req.json();
    const { prof_id, start_time, end_time, is_recurring } = body;

    if (!prof_id || !start_time || !end_time) {
      return new Response(JSON.stringify({ error: "Données incomplètes" }), { status: 400 });
    }

    const hasOverlap = await DisponibilityDAO.checkOverlap(prof_id, start_time, end_time, is_recurring);
    if (hasOverlap) {
      return new Response(JSON.stringify({ error: "Ce créneau chevauche une disponibilité existante." }), { status: 409 });
    }

    const newAvailability = await DisponibilityDAO.addAvailability({ prof_id, start_time, end_time, is_recurring });
    return new Response(JSON.stringify(newAvailability), { status: 201 });
  } catch (err) {
    console.error("POST /api/disponibilities error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
