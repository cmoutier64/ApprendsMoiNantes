"use client"

import MenuTitleLine from "@/components/MenuTitleLine";
import { useAuthUser } from "@/components/providers/userProvider";
import RequestsPage from "@/components/requests/MenuRequests";
import { profileService } from "@/services/ProfileService";
import { sessionService } from "@/services/SessionService";
import { useEffect, useRef, useState } from "react";

export default function SessionRequestsPage() {
    const authUser = useAuthUser()

    const [loading, setLoading] = useState(true);
    const [allRequests, setAllRequests] = useState([]);
    const isParent = useRef(authUser.role === "PARENT")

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

    // Sessions à venir = validées ET dont le créneau est dans le futur
    const upcomingRequests = allRequests.filter(
        req => req.status === 'VALIDEE' && new Date(req.start_time) > new Date()
    );

    // Sessions passées = VALIDEE avec start_time dans le passé + REJETEE + TERMINEE
    const historyRequests = allRequests.filter(req => 
        (req.status === 'VALIDEE' && new Date(req.start_time) <= new Date()) ||
        req.status === 'REJETEE' ||
        req.status === 'TERMINEE'
    );

    return (
        <div className="flex flex-col h-[calc(100vh-168px)] min-h-0">
            <MenuTitleLine> Sessions de cours </MenuTitleLine>

            <RequestsPage
                type="session"
                content={{
                    PENDING: pendingRequests,
                    PAYMENT: paymentRequests,
                    UPCOMING: upcomingRequests,
                    HIST: historyRequests
                }}
                isParent={isParent}
                userRole={authUser.role}
                loading={loading}
                refreshData={loadSessions}
            />
        </div>
    );
}