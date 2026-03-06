import { NextResponse } from "next/server";
import { ProfValidationDao } from "@/dao/ProfValidationDao";

export async function PUT(request, { params }) {
    try {
        const { profileId } = await params;
        const body = await request.json();

        // Identifier le type d'action par le corps de la requête
        const { action, identityCardUrl, diplomaUrl, status, idIsValid, diplomaIsValid, adminComment, step } = body;

        let updatedValidation;

        if (action === "updateDocuments") {
            updatedValidation = await ProfValidationDao.updateDocuments(
                profileId,
                identityCardUrl,
                diplomaUrl
            );
        } else if (action === "updateStatus") {
            updatedValidation = await ProfValidationDao.updateStatus(
                profileId,
                status,
                adminComment
            );
        } else if (action === "updateStep") {
            updatedValidation = await ProfValidationDao.updateStep(
                profileId,
                step
            );
        } else if (action === "adminValidate") {
            updatedValidation = await ProfValidationDao.adminValidateDocuments(
                profileId,
                idIsValid,
                diplomaIsValid,
                status,
                adminComment
            );
        } else {
            return NextResponse.json(
                { message: "Action non spécifiée ou invalide (doit être 'updateDocuments', 'updateStatus', 'updateStep' ou 'adminValidate')" },
                { status: 400 }
            );
        }

        if (!updatedValidation) {
            return NextResponse.json(
                { message: "Aucune validation trouvée pour ce profil." },
                { status: 404 }
            );
        }

        return NextResponse.json(updatedValidation, { status: 200 });
    } catch (error) {
        console.error(`Erreur lors de la mise à jour de la validation pour le profil ${params.profileId}:`, error);
        return NextResponse.json(
            { message: "Erreur serveur" },
            { status: 500 }
        );
    }
}

export async function DELETE(request, { params }) {
    try {
        const { profileId } = await params;
        const deletedValidation = await ProfValidationDao.deleteValidation(profileId);

        if (!deletedValidation) {
            return NextResponse.json(
                { message: "Aucune validation trouvée pour ce profil." },
                { status: 404 }
            );
        }

        return NextResponse.json({ message: "Validation supprimée avec succès.", deletedValidation }, { status: 200 });
    } catch (error) {
        console.error(`Erreur lors de la suppression de la validation pour le profil ${params.profileId}:`, error);
        return NextResponse.json(
            { message: "Erreur serveur" },
            { status: 500 }
        );
    }
}
