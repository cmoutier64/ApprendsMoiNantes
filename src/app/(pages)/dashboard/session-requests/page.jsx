"use client"

import MenuTitleLine from "@/components/MenuTitleLine";
import { useAuthUser } from "@/components/providers/userProvider";
import RequestsPage from "@/components/requests/MenuRequests";
import { profileService } from "@/services/ProfileService";
import { sessionService } from "@/services/SessionService";
import { useEffect, useRef, useState } from "react";

export default function SessionRequestsPage() {
    const authUser = useAuthUser()

    const [loading, setLoading] = useState(false);
    const [allRequests, setAllRequests] = useState([]);
    const isParent = useRef(authUser.role === "PARENT")
    console.log(isParent.current)
    const loadSessions = async () => {
        setLoading(true);
        try {
            const sessions = await profileService.fetchSessionsByProfileId(authUser.profile_id)
            if (sessions) {
                const sessionsWithProfiles = await Promise.all(
                    sessions.map(async (s) => {
                        const parent = isParent.current ? null : await profileService.fetchProfileById(s.parent_id);
                        const professor = !isParent.current ? null : await profileService.fetchProfileById(s.prof_id);
                        const students = await sessionService.getStudentsInSessionById(s.id);
                        return { ...s, parent, professor, students };
                    })
                );
                setAllRequests(sessionsWithProfiles);
            }
        } catch (error) {
            console.error("Erreur de chargement:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadSessions();
    }, []);

    const pendingRequests = allRequests.filter(
        req => req.status === 'ATTENTE'
    );

    const paymentRequests = allRequests.filter(
        req => req.status === 'ATTENTE_DE_PAIEMENT'
    );

    const historyRequests = allRequests.filter(
        req => ['VALIDEE', 'REJETEE'].includes(req.status)
    );
    console.log(pendingRequests, paymentRequests, historyRequests)
    return (
        <div className="flex flex-col h-full min-h-0">
            <MenuTitleLine> Demandes de session </MenuTitleLine>

            {loading ? (
                <div className="flex justify-center p-10">Chargement des données...</div>
            ) : (
                <RequestsPage
                    type="session"
                    content={{
                        PENDING: pendingRequests,
                        PAYMENT: paymentRequests,
                        HIST: historyRequests
                    }}
                    isParent={isParent}
                    refreshData={loadSessions} // On passe la fonction pour refresh après un bouton
                />
            )}
        </div>
    );
}