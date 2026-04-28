import { NextResponse } from "next/server";
import { ProfValidationDao } from "@/dao/ProfValidationDao";

/**
 * @swagger
 * /api/validations:
 *   post:
 *     tags:
 *       - Validations
 *     summary: Créer une validation pour un profil professeur
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - profileId
 *             properties:
 *               profileId:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       201:
 *         description: Validation créée
 *       400:
 *         description: profileId requis
 *       409:
 *         description: Une validation existe déjà pour ce profil
 *       500:
 *         description: Erreur serveur
 *   get:
 *     tags:
 *       - Validations
 *     summary: Lister les validations (filtrable par profileId ou status)
 *     parameters:
 *       - name: profileId
 *         in: query
 *         schema:
 *           type: integer
 *           example: 2
 *       - name: status
 *         in: query
 *         schema:
 *           type: string
 *           enum: [BROUILLON, EN_ATTENTE_DE_VALIDATION, DOCUMENTS_MANQUANTS, VALIDE, REJETE]
 *     responses:
 *       200:
 *         description: Liste des validations
 *       404:
 *         description: Validation non trouvée (si profileId fourni)
 *       500:
 *         description: Erreur serveur
 */
export async function POST(request) {
    try {
        const body = await request.json();
        const { profileId } = body;

        if (!profileId) {
            return NextResponse.json(
                { message: "profileId est requis" },
                { status: 400 }
            );
        }

        const newValidation = await ProfValidationDao.createValidation(profileId);
        return NextResponse.json(newValidation, { status: 201 });
    } catch (error) {
        if (error.code === '23505') { // Code d'erreur unique violation (pour profile_id)
            return NextResponse.json(
                { message: "Une validation existe déjà pour ce profil." },
                { status: 409 }
            );
        }
        console.error("Erreur lors de la création de la validation:", error);
        return NextResponse.json(
            { message: "Erreur serveur" },
            { status: 500 }
        );
    }
}

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const profileId = searchParams.get("profileId");
        const status = searchParams.get("status");

        if (profileId) {
            const validation = await ProfValidationDao.getByProfileId(profileId);
            if (!validation) {
                return NextResponse.json(
                    { message: "Validation non trouvée pour ce profil" },
                    { status: 404 }
                );
            }
            return NextResponse.json(validation, { status: 200 });
        } else {
            // Retourner toutes les validations
            const validations = await ProfValidationDao.getAllValidations(status);
            return NextResponse.json(validations, { status: 200 });
        }
    } catch (error) {
        console.error("Erreur lors de la récupération des validations:", error);
        return NextResponse.json(
            { message: "Erreur serveur" },
            { status: 500 }
        );
    }
} 
