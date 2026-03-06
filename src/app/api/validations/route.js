import { NextResponse } from "next/server";
import { ProfValidationDao } from "@/dao/ProfValidationDao";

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
