import SessionBadgeInfo from "./SessionBadgeInfo";
import { useRouter } from "next/navigation";
import { sessionService } from "@/services/SessionService";

export default function SessionRequestCard({ req, isParent, currentTab, isPaymentMode = false, hideUser = false, hideActions = false }) {
    const router = useRouter();

    const handlePayment = (requests) => {
        localStorage.setItem('paymentRequests', JSON.stringify(requests));
        router.push('/dashboard/session-requests/payment');
    };

    const handleClick = async (session_id, status) => {
        await sessionService.updateSession(session_id, { status: status })
        window.location.reload();
    }

    const handleDelete = async (session_id) => {
        await sessionService.deleteSession(session_id)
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

    const getDurationInHours = (start, end) => {
        const diffInMs = new Date(end) - new Date(start);
        return diffInMs / (1000 * 60 * 60);
    };

    const targetUser = !isParent ? req.parent : req.professor;
    const student0 = req.students?.[0];
    const studentLabel = student0 ? [student0.firstname, student0.level ? `(${student0.level})` : null].filter(Boolean).join(' ') : null;
    const displayTitle = [req.subject, studentLabel].filter(Boolean).join(' – ');

    return (
        <div className="flex flex-row items-center justify-between p-3 bg-white rounded-lg border border-gray-200 shadow-sm gap-4 shrink-0">
            <div className="flex flex-col w-[10vw]">
                <h4 className="font-semibold text-primary">{displayTitle}</h4>
                {/* Liste des étudiants */}
                <div className="mt-2">
                    <p className="text-[10px] uppercase text-accent font-bold">Élève(s) :</p>
                    <p className="text-sm">
                        {req.students?.map(s => s.firstname).join(", ") || "Aucun élève"}
                    </p>
                </div>
            </div>
            <div className="flex flex-col gap-1.5 min-w-[140px]">
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-primary/10 text-primary rounded-md">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <span className="text-[11px] font-semibold tracking-wide truncate">{formatDate(req.start_time)}</span>
                </div>
                <div className="flex flex-row justify-between w-full">
                    <div className="flex items-center justify-center gap-1.5 px-2 py-1 bg-secondary/10 text-secondary rounded-md">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <span className="text-[11px] font-semibold">{getDurationInHours(req.start_time, req.end_time)}h</span>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 px-2 py-1 bg-secondary/10 text-secondary rounded-md flex-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <span className="text-[11px] font-bold">{req.price * getDurationInHours(req.start_time, req.end_time)} €</span>
                    </div>
                </div>
            </div>
            {!hideUser && targetUser && (
                <div className="flex items-center gap-4 min-w-[200px]">
                    <img
                        src={targetUser?.profile_pic || "/profil_icon.svg"}
                        className="h-15 w-15 rounded-full object-cover"
                        alt="Profil"
                    />
                    <div>
                        <p className="font-bold">
                            {targetUser.firstname || "N/A"}
                        </p>
                    </div>
                </div>
            )}

            {!isPaymentMode && (
                <>
                    <SessionBadgeInfo status={req.status} />

                    {!hideActions && (
                        <>
                            {currentTab === "PENDING" && (
                                <div className="flex flex-col gap-3">
                                    {!isParent ? (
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
                                            className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-colors cursor-pointer"
                                        >
                                            Annuler
                                        </button>
                                    )}
                                </div>
                            )}

                            {currentTab === "PAYMENT" && isParent && (
                                <div className="flex flex-col gap-3">
                                    <button
                                        onClick={() => handlePayment([req])}
                                        className="btn btn-primary btn-sm text-white transition-colors cursor-pointer shadow-sm text-center"
                                    >
                                        Payer
                                    </button>
                                </div>
                            )}

                            {currentTab === "HIST" && (
                                <div className="flex flex-col gap-3">
                                    <button
                                        onClick={() => handleClick(req.id, "ATTENTE")}
                                        className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-focus transition-colors cursor-pointer shadow-sm"
                                    >
                                        Remettre en attente
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </>
            )}
        </div>
    );
}
