"use client";

import MenuTitleLine from "@/components/MenuTitleLine";
import { useAuthUser } from "@/components/providers/userProvider";
import { profileService } from "@/services/ProfileService";
import { sessionService } from "@/services/SessionService";
import { useEffect, useState } from "react";
import PastSessionCard from "@/components/requests/PastSessionCard";
import SessionRequestCard from "@/components/requests/SessionRequestCard";

export default function ChildrenSessionRequestsPage() {
    const authUser = useAuthUser();

    const [loading, setLoading] = useState(true);
    const [allRequests, setAllRequests] = useState([]);
    const [activeTab, setActiveTab] = useState("UPCOMING");

    const loadSessions = async () => {
        setLoading(true);
        try {
            const sessions = await profileService.fetchSessionsByProfileId(authUser.profile_id);
            if (sessions) {
                const sessionsWithProfiles = await Promise.all(
                    sessions.map(async (s) => {
                        const professor = await profileService.fetchProfileById(s.prof_id);
                        const students = await sessionService.getStudentsInSessionById(s.id);
                        return { ...s, professor, students };
                    })
                );
                // Sort by start_time ascending for upcoming, descending for history
                setAllRequests(sessionsWithProfiles);
            }
        } catch (error) {
            console.error("Erreur de chargement:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (authUser?.profile_id) {
            loadSessions();
        }
    }, [authUser]);

    // Sessions à venir = validées ET dont le créneau est dans le futur
    const upcomingRequests = allRequests
        .filter(req => req.status === 'VALIDEE' && new Date(req.start_time) > new Date())
        .sort((a, b) => new Date(a.start_time) - new Date(b.start_time));

    // Sessions passées = VALIDEE avec start_time dans le passé + REJETEE + TERMINEE
    const historyRequests = allRequests
        .filter(req => 
            (req.status === 'VALIDEE' && new Date(req.start_time) <= new Date()) ||
            req.status === 'REJETEE' ||
            req.status === 'TERMINEE'
        )
        .sort((a, b) => new Date(b.start_time) - new Date(a.start_time));

    const getTabStyles = () => {
        if (activeTab === "UPCOMING") return { left: "0px", width: "12vw" };
        if (activeTab === "HIST") return { left: "14vw", width: "12vw" };
        return {};
    };

    return (
        <div className="flex flex-col h-[calc(100vh-168px)] min-h-0">
            <MenuTitleLine> Mes sessions & Ressources </MenuTitleLine>

            <div className="flex flex-col h-full min-h-0">
                <div className="relative border-b border-gray-200 shrink-0">
                    <div className="flex gap-[2vw]">
                        <button
                            onClick={() => setActiveTab("UPCOMING")}
                            className={`pb-4 w-[12vw] text-lg font-semibold transition-colors cursor-pointer duration-300 relative ${activeTab === "UPCOMING" ? "text-primary" : "text-accent hover:text-neutral"}`}
                        >
                            Sessions à venir
                        </button>
                        <button
                            onClick={() => setActiveTab("HIST")}
                            className={`pb-4 w-[12vw] text-lg font-semibold transition-colors duration-300 cursor-pointer ${activeTab === "HIST" ? "text-primary" : "text-accent hover:text-neutral"}`}
                        >
                            Ressources
                        </button>
                    </div>

                    <div
                        className="absolute bottom-0 h-0.5 bg-primary transition-all duration-300 ease-in-out"
                        style={getTabStyles()}
                    />
                </div>

                <div className="mt-4 flex-1 min-h-0 overflow-y-auto pr-2 special-scrollbar">
                    {loading ? (
                        <div className="flex justify-center items-center p-10 h-[50vh]">
                            <span className="loading loading-spinner text-primary loading-lg"></span>
                        </div>
                    ) : (
                        <div className="animate-fadeIn pb-4 flex flex-col gap-4">
                            {activeTab === "UPCOMING" && (
                                upcomingRequests.length === 0 ? (
                                    <p className="text-center py-10 text-gray-500">Aucune session à venir.</p>
                                ) : (
                                    upcomingRequests.map(req => (
                                        <SessionRequestCard 
                                            key={req.id} 
                                            req={req} 
                                            isParent={true} // to show professor profile
                                            currentTab="UPCOMING" 
                                            hideActions={true} 
                                        />
                                    ))
                                )
                            )}
                            
                            {activeTab === "HIST" && (
                                historyRequests.length === 0 ? (
                                    <p className="text-center py-10 text-gray-500">Aucune session passée ou ressource disponible.</p>
                                ) : (
                                    historyRequests.map(req => (
                                        <PastSessionCard
                                            key={req.id}
                                            req={req}
                                            isParent={true} 
                                            userRole="STUDENT"
                                        />
                                    ))
                                )
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
