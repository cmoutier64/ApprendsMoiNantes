import { DisponibilityDAO } from '@/dao/DisponibilityDao';

/**
 * @swagger
 * /api/disponibilities/{id}:
 *   put:
 *     tags:
 *       - Disponibilités
 *     summary: Modifier une disponibilité
 *     description: Met à jour un créneau de disponibilité existant
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la disponibilité
 *         schema:
 *           type: string
 *           example: "1"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               start_time:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-05-01T15:00:00Z"
 *               end_time:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-05-01T17:00:00Z"
 *               is_recurring:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Disponibilité mise à jour
 *       500:
 *         description: Server error
 */
export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();

    const { prof_id, start_time, end_time, is_recurring } = body;
    if (prof_id && start_time && end_time) {
        const hasOverlap = await DisponibilityDAO.checkOverlap(prof_id, start_time, end_time, is_recurring, id);
        if (hasOverlap) {
            return new Response(JSON.stringify({ error: "Ce créneau chevauche une disponibilité existante." }), { status: 409 });
        }
    }

    const updated = await DisponibilityDAO.updateAvailability(id, body);
    return new Response(JSON.stringify(updated), { status: 200 });
  } catch (err) {
    console.error("PUT /api/disponibilities/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/disponibilities/{id}:
 *   delete:
 *     tags:
 *       - Disponibilités
 *     summary: Supprimer une disponibilité
 *     description: Supprime un créneau de disponibilité à partir de son identifiant
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la disponibilité
 *         schema:
 *           type: string
 *           example: "1"
 *     responses:
 *       200:
 *         description: Disponibilité supprimée
 *       500:
 *         description: Server error
 */
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const deleted = await DisponibilityDAO.deleteAvailability(id);
    return new Response(JSON.stringify(deleted), { status: 200 });
  } catch (err) {
    console.error("DELETE /api/disponibilities/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
