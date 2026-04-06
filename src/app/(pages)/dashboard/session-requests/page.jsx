"use client"

import MenuTitleLine from "@/components/MenuTitleLine";
import { sessionService } from "@/services/SessionService";
import { useAuthUser } from "@/components/providers/userProvider";
import { useState, useEffect } from "react";
import DropDownCard from "@/components/ui/DropDownCard";
import SessionRequestsContent from "@/components/requests/SessionRequestsContent";
import TabMenu from "@/components/ui/TabMenu";

export default function SessionRequestsPage() {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = useAuthUser();

    const fetchSessions = async () => {
        setLoading(true);
        const data = await sessionService.getSessions(user.id);
        // Defaulting to status ATTENTE if no status is found on old rows, but DB says DEFAULT ATTENTE.
        setSessions(data || []);
        setLoading(false);
    };

    useEffect(() => {
        if (user?.id) {
            fetchSessions();
        }
    }, [user?.id]);

    const pendingSessions = sessions.filter(s => s.status === 'ATTENTE');
    console.log(pendingSessions);
    const historySessions = sessions.filter(s => s.status !== 'ATTENTE');

    const tabs = [
        {
            id: "PENDING",
            label: "Demandes en attente", 
            className:"hover:cursor-pointer",
            content: <SessionRequestsContent 
                        sessions={pendingSessions} 
                        onSessionUpdated={fetchSessions} 
                     />
        },
        {
            id: "HISTORY",
            label: "Historique des demandes",
            className:"hover:cursor-pointer",   
            content: <SessionRequestsContent 
                        sessions={historySessions} 
                        isHist 
                        onSessionUpdated={fetchSessions} 
                     />
        }
    ];

    return (
        <div className="flex flex-col h-full">
            <MenuTitleLine> Demandes de sessions </MenuTitleLine>
            {loading ? (
                <div className="flex justify-center items-center h-full flex-grow">
                    <span className="loading loading-spinner text-primary loading-xl"></span>
                </div>
            ) : (
                <div className="mt-8">
                    <TabMenu tabs={tabs} />
                </div>
            )}
        </div>
    )   
}