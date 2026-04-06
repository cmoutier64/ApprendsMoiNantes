"use client";

import { sessionService } from "@/services/SessionService";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function SessionRequestsContent({ sessions, isHist = false, onSessionUpdated }) {
    const handleStatusUpdate = async (sessionId, newStatus) => {
        // Assume sessionService.updateSession exists and handles status update
        // We'll update the session status and then trigger a refresh
        const sessionToUpdate = sessions.find(s => s.id === sessionId);
        if (sessionToUpdate) {
            await sessionService.updateSession(sessionId, { ...sessionToUpdate, status: newStatus });
            if (onSessionUpdated) {
                onSessionUpdated();
            }
        }
    };

    if (!sessions || sessions.length === 0) {
        return <div className="p-4 text-center text-gray-500">Aucune demande trouvée.</div>;
    }

    return (
        <div className="flex flex-col gap-4">
            {sessions.map((session) => {
                const startTime = new Date(session.start_time);
                const endTime = new Date(session.end_time);
                
                const profilePic = session.student_pic || session.parent_pic;
                const displayName = session.student_firstname || session.parent_firstname || "Inconnu";
                const subject = session.subject_name || "Matière non spécifiée";

                return (
                    <div key={session.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
                        
                        {/* Infos de la session */}
                        <div className="flex items-center gap-4">
                            <div className="h-[6vh] w-[6vh] bg-gray-100 flex items-center justify-center rounded-full border border-gray-300 overflow-hidden">
                                {profilePic ? (
                                    <img 
                                        src={profilePic.includes('?') ? profilePic : `${profilePic}?t=${new Date().getTime()}`} 
                                        alt="Profil" 
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <img src="/profil_icon.svg" alt="Défaut" className="h-full w-full object-cover p-1" />
                                )}
                            </div>
                            <div>
                                <p className="font-semibold text-lg">{displayName} <span className="text-sm font-normal text-gray-500">• {subject}</span></p>
                                <p className="text-xs text-accent">
                                    {format(startTime, "dd MMM yyyy, HH:mm", { locale: fr })} - {format(endTime, "HH:mm")}
                                </p>
                            </div>
                        </div>

                        {/* Liens / Infos Supp */}
                        <div className="hidden md:flex flex-col text-sm text-gray-600 gap-1">
                            <span>{session.visio ? "En visioconférence" : "En présentiel"}</span>
                            <span className="font-medium text-primary">{session.price} €</span>
                        </div>

                        {/* Actions / Status */}
                        {!isHist ? (
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => handleStatusUpdate(session.id, "REJETEE")}
                                    className="px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 cursor-pointer transition-colors"
                                >
                                    Refuser
                                </button>
                                <button 
                                    onClick={() => handleStatusUpdate(session.id, "VALIDEE")}
                                    className="btn btn-primary text-white transition-colors shadow-sm cursor-pointer"
                                >
                                    Accepter
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-end gap-1">
                                <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                                    session.status === "VALIDEE" ? "bg-green-100 text-green-700 border border-green-200" : "bg-red-100 text-red-700 border border-red-200"
                                }`}>
                                    {session.status}
                                </span>
                            </div>
                        )}
                    </div>
                )
            })}
        </div>
    );
}
