import { validationService } from "@/services/ValidationService"
import CertifBadgeInfo from "./CertifBadgeInfo";
import SessionBadgeInfo from "./SessionBadgeInfo";
import { useRef } from "react";
import { sessionService } from "@/services/SessionService";

export function SessionRequestsContent({ requests, currentTab, isParent }) {
    const handleClick = async (session_id, status) => {
        await sessionService.updateSession(session_id, { status: status })
        window.location.reload();
    }

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="flex flex-col gap-4">
            {requests.length === 0 && (
                <p className="text-center py-10 text-gray-500">Aucune demande trouvée.</p>
            )}

            {requests.map((req) => (
                <div key={req.id} className="flex flex-row items-center justify-between p-3 bg-white rounded-lg border border-gray-200 shadow-sm gap-4">
                    <div className="flex flex-col w-[10vw]">
                        <h4 className="font-semibold text-primary">{req.title}</h4>
                        <p className="text-sm italic">{req.subject}</p>
                        {/* Liste des étudiants */}
                        <div className="mt-2">
                            <p className="text-[10px] uppercase text-accent font-bold">Élève(s) :</p>
                            <p className="text-sm">
                                {req.students?.map(s => s.firstname).join(", ") || "Aucun élève"}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2 ">
                        <span className="badge badge-secondary text-xs text-white">
                            Date : {formatDate(req.start_time)}
                        </span>
                        <span className="badge badge-secondary text-xs text-white">
                            Prix : {req.price} €
                        </span>
                    </div>
                    <div className="flex items-center gap-4 min-w-[200px]">
                        <img
                            src={(!isParent.current ? req.parent?.profile_pic : req.professor?.profile_pic) || "/profil_icon.svg"}
                            className="h-12 w-12 rounded-full border-2 border-neutral object-cover"
                            alt="Profil"
                        />
                        <div>
                            <p className="font-bold">
                                {!isParent.current ? req.parent.firstname : req.professor.firstname}
                            </p>
                            <p className="text-xs text-accent uppercase font-semibold">
                                {!isParent.current ? req.parent.role : req.professor.role}
                            </p>
                        </div>
                    </div>

                    <SessionBadgeInfo status={req.status} />
                    {/* Colonne 3 : Status et Actions */}
                    {currentTab === "PENDING" && <div className="flex flex-col gap-3">


                        {!isParent.current ? (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleClick(req.id, "REJETEE")}
                                    className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-colors cursor-pointer"
                                >
                                    Refuser
                                </button>
                                <button
                                    onClick={() => handleClick(req.id, "ATTENTE_DE_PAIEMENT")}
                                    className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-focus transition-colors cursor-pointer shadow-sm"
                                >
                                    Accepter
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => handleDelete(req.id)}
                                className="btn btn-sm btn-primary text-white transition-colors cursor-pointer"
                            >
                                Annuler
                            </button>
                        )}
                    </div>}

                    {currentTab === "PAYMENT" && isParent.current && <div className="flex flex-col gap-3">
                        <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-md text-center">
                            Payer
                        </span>
                    </div>}

                    {currentTab === "HIST" && <div className="flex flex-col gap-3">
                        <button
                            onClick={() => handleClick(req.id, "ATTENTE")}
                            className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-focus transition-colors cursor-pointer shadow-sm"
                        >
                            Remettre en attente
                        </button>
                    </div>}
                </div>
            ))}
        </div>
    );
}
