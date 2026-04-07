"use client"

import MenuTitleLine from "@/components/MenuTitleLine";
import RequestsPage from "@/components/requests/MenuRequests";
import { profileService } from "@/services/ProfileService";
import { validationService } from "@/services/ValidationService";
import { useEffect, useState } from "react";

export default function CertifRequestsPage() {
    const [loading, setLoading] = useState(false);
    const [allRequests, setAllRequests] = useState([]);

    const loadValidations = async () => {
        setLoading(true);
        try {
            const validations = await validationService.getAllValidations(); 

            if (validations) {
                const validsWithProfile = await Promise.all(
                    validations.map(async (valid) => {
                        const profile = await profileService.fetchProfileById(valid.profile_id);
                        return { ...valid, profile };
                    })
                );
                setAllRequests(validsWithProfile);
            }
        } catch (error) {
            console.error("Erreur de chargement:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadValidations();
    }, []);

    const pendingRequests = allRequests.filter(
        req => req.status === 'EN_ATTENTE_DE_VALIDATION'
    );

    const historyRequests = allRequests.filter(
        req => ['DOCUMENTS_MANQUANTS', 'VALIDE', 'REJETE'].includes(req.status)
    );

    return (
        <div className="flex flex-col h-full min-h-0">
            <MenuTitleLine> Demandes de certification </MenuTitleLine>
            
            {loading ? (
                <div className="flex justify-center p-10">Chargement des données...</div>
            ) : (
                <RequestsPage 
                    content={{
                        PENDING: pendingRequests,
                        HIST: historyRequests,
                        PAYMENT: []
                    }}
                    refreshData={loadValidations} // On passe la fonction pour refresh après un bouton
                />
            )}
        </div>
    );
}