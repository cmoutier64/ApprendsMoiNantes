"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { sessionService } from "@/services/SessionService";
import SessionRequestCard from "./SessionRequestCard";
import PastSessionCard from "./PastSessionCard";
import DropDownCard from "@/components/ui/DropDownCard";

export function SessionRequestsContent({ requests, currentTab, isParent, userRole }) {
    const [isGrouped, setIsGrouped] = useState(true);
    // Pour les parents : mode de groupement ('professor' ou 'child'), enfant par défaut
    const [groupBy, setGroupBy] = useState('child');
    const [selectedIds, setSelectedIds] = useState(new Set());
    const router = useRouter();

    const isParentVal = isParent?.current !== undefined ? isParent.current : isParent;

    if (requests.length === 0) {
        return (
            <div className="flex flex-col gap-4">
                <p className="text-center py-10 text-gray-500">Aucune session trouvée</p>
            </div>
        );
    }

    // ── Onglet Historique : affichage spécial via PastSessionCard ──
    if (currentTab === 'HIST') {
        return (
            <div className="flex flex-col gap-3">
                {requests.map(req => (
                    <PastSessionCard
                        key={req.id}
                        req={req}
                        isParent={isParentVal}
                        userRole={userRole}
                    />
                ))}
            </div>
        );
    }

    // Compute grouping: par prof, par parent ou par enfant
    const groupedRequests = requests.reduce((acc, req) => {
        let targetUser, targetId;

        if (isParentVal && groupBy === 'child') {
            // Grouper par le premier enfant de la session
            const firstStudent = req.students?.[0];
            targetUser = firstStudent || null;
            targetId = firstStudent?.id || "unknown";
        } else {
            targetUser = !isParentVal ? req.parent : req.professor;
            targetId = targetUser?.id || "unknown";
        }

        if (!acc[targetId]) {
            acc[targetId] = { user: targetUser, requests: [] };
        }
        acc[targetId].requests.push(req);
        return acc;
    }, {});

    const toggleSelect = (id) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedIds(newSet);
    };

    const toggleGroupSelectAll = (groupRequests) => {
        const groupIds = groupRequests.map(r => r.id);
        const allSelected = groupIds.length > 0 && groupIds.every(id => selectedIds.has(id));

        const newSet = new Set(selectedIds);
        if (allSelected) {
            groupIds.forEach(id => newSet.delete(id));
        } else {
            groupIds.forEach(id => newSet.add(id));
        }
        setSelectedIds(newSet);
    };

    const handleBatchAction = async (action, groupRequests) => {
        const ids = groupRequests.map(r => r.id).filter(id => selectedIds.has(id));
        if (ids.length === 0) return;

        for (const reqId of ids) {
            if (action === "ACCEPTER") await sessionService.updateSession(reqId, { status: "ATTENTE_DE_PAIEMENT" });
            if (action === "REFUSER") await sessionService.updateSession(reqId, { status: "REJETEE" });
            if (action === "ANNULER") await sessionService.deleteSession(reqId);
        }
        window.location.reload();
    };

    const handleBatchPayment = (groupRequests) => {
        const selected = groupRequests.filter(r => selectedIds.has(r.id));
        if (selected.length === 0) return;
        localStorage.setItem('paymentRequests', JSON.stringify(selected));
        router.push('/dashboard/session-requests/payment');
    };

    const handlePayAll = (groupRequests) => {
        if (groupRequests.length === 0) return;
        localStorage.setItem('paymentRequests', JSON.stringify(groupRequests));
        router.push('/dashboard/session-requests/payment');
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-end items-center gap-4 mb-2">
                {/* Toggle grouper par enfant — visible seulement pour les parents */}
                {isParentVal && isGrouped && (
                    <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">

                        <button
                            onClick={() => setGroupBy('child')}
                            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors cursor-pointer ${groupBy === 'child' ? 'bg-white shadow text-neutral' : 'text-gray-500 hover:text-neutral'
                                }`}
                        >
                            Par enfant
                        </button>
                        <button
                            onClick={() => setGroupBy('professor')}
                            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors cursor-pointer ${groupBy === 'professor' ? 'bg-white shadow text-neutral' : 'text-gray-500 hover:text-neutral'
                                }`}
                        >
                            Par professeur
                        </button>
                    </div>
                )}
                <label className="label cursor-pointer gap-2">
                    <span className="label-text font-medium text-sm">Grouper par {!isParentVal ? "parents" : groupBy === 'child' ? "enfants" : "professeurs"}</span>
                    <input
                        type="checkbox"
                        className="toggle toggle-primary toggle-sm"
                        checked={isGrouped}
                        onChange={() => setIsGrouped(!isGrouped)}
                    />
                </label>
            </div>

            {!isGrouped ? (
                <div className="flex flex-col gap-4">
                    {requests.map((req) => (
                        <SessionRequestCard
                            key={req.id}
                            req={req}
                            isParent={isParentVal}
                            currentTab={currentTab}
                            hideUser={false}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {Object.entries(groupedRequests).map(([id, group]) => {
                        const title = group.user
                            ? `${group.user.firstname || ""} ${group.user.lastname || ""}`.trim() || `Utilisateur ${id}`
                            : "Utilisateur inconnu";

                        const avatar = group.user?.profile_pic || "/profil_icon.svg";

                        const groupIds = group.requests.map(r => r.id);
                        const groupSelectedIds = groupIds.filter(id => selectedIds.has(id));
                        const allSelected = groupIds.length > 0 && groupSelectedIds.length === groupIds.length;

                        const content = (
                            <div className="flex flex-col gap-4">
                                {(currentTab === "PENDING" || (currentTab === "PAYMENT" && isParentVal)) && (
                                    <div className="flex justify-between items-center bg-white p-3 rounded-md shadow-sm border border-gray-100 flex-wrap gap-3">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                className="checkbox checkbox-sm checkbox-primary"
                                                checked={allSelected}
                                                onChange={() => toggleGroupSelectAll(group.requests)}
                                            />
                                            <span className="text-sm font-semibold text-neutral">Tout sélectionner</span>
                                        </label>

                                        <div className="flex flex-wrap gap-2">
                                            {currentTab === "PENDING" && !isParentVal && (
                                                <>
                                                    <button onClick={() => handleBatchAction("REFUSER", group.requests)} className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-red-50" disabled={groupSelectedIds.length === 0}>Refuser</button>
                                                    <button onClick={() => handleBatchAction("ACCEPTER", group.requests)} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-focus transition-colors cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-primary" disabled={groupSelectedIds.length === 0}>Accepter</button>
                                                </>
                                            )}
                                            {currentTab === "PENDING" && isParentVal && (
                                                <button onClick={() => handleBatchAction("ANNULER", group.requests)} className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-red-50" disabled={groupSelectedIds.length === 0}>Annuler</button>
                                            )}
                                            {currentTab === "PAYMENT" && isParentVal && (
                                                <>
                                                    <button onClick={() => handleBatchPayment(group.requests)} className="px-4 py-2 text-sm font-medium text-primary bg-primary/10 rounded-md hover:bg-primary/20 transition-colors cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-primary/10" disabled={groupSelectedIds.length === 0}>Payer sélection</button>
                                                    <button onClick={() => handlePayAll(group.requests)} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-focus transition-colors cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-primary">Tout payer</button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {group.requests.map((req) => (
                                    <div key={req.id} className="flex items-center gap-3">
                                        {(currentTab === "PENDING" || (currentTab === "PAYMENT" && isParentVal)) && (
                                            <input
                                                type="checkbox"
                                                className="checkbox checkbox-md checkbox-primary shrink-0"
                                                checked={selectedIds.has(req.id)}
                                                onChange={() => toggleSelect(req.id)}
                                            />
                                        )}
                                        <div className="flex-1 overflow-hidden">
                                            <SessionRequestCard
                                                req={req}
                                                isParent={isParentVal}
                                                currentTab={currentTab}
                                                hideUser={true}
                                                hideActions={true}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        );

                        return (
                            <DropDownCard
                                key={id}
                                title={title}
                                avatar={group.user ? avatar : null}
                                content={content}
                            />
                        );
                    })}
                </div>
            )}
        </div>
    );
}
