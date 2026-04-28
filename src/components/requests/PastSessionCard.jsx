"use client";
import { useState, useEffect, useRef } from "react";
import { sessionService } from "@/services/SessionService";
import { reviewService } from "@/services/ReviewService";
import toast from "react-hot-toast";

function ConfirmBadge({ profConfirmed, parentConfirmed, status }) {
    if (status === 'TERMINEE') {
        return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                <i className="fa-solid fa-circle-check"></i> Session terminée
            </span>
        );
    }
    if (status === 'REJETEE') {
        return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-100 text-red-600 rounded-full text-sm font-semibold">
                <i className="fa-solid fa-circle-xmark"></i> Refusée
            </span>
        );
    }
    const confirmed = [profConfirmed, parentConfirmed].filter(Boolean).length;
    return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-semibold">
            <i className="fa-solid fa-hourglass-half"></i> {confirmed}/2 confirmation{confirmed !== 1 ? 's' : ''}
        </span>
    );
}

export default function PastSessionCard({ req, isParent, userRole }) {
    const [isOpen, setIsOpen] = useState(false);
    const [note, setNote] = useState("");       // Compte-rendu unique pour l'élève
    const [pendingFiles, setPendingFiles] = useState([]);
    const [ressources, setRessources] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [session, setSession] = useState(req);
    const fileInputRef = useRef(null);

    // Nouveaux états d'avis
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [reviewForm, setReviewForm] = useState({ title: '', description: '', rate: 5 });

    const student = req.students?.[0] || null;  // Un seul élève par session
    const isRejected = req.status === 'REJETEE';
    const isFinished = session.status === 'TERMINEE';
    const isPast = new Date(req.start_time) <= new Date();
    const canConfirm = isPast && !isRejected && !isFinished;
    const hasConfirmed = userRole === 'PROFESSOR' ? session.prof_confirmed : session.parent_confirmed;

    // Le compte-rendu est obligatoire pour le prof
    const noteRequired = userRole === 'PROFESSOR' && !!student;
    const noteFilled = !noteRequired || note.trim().length > 0;

    useEffect(() => {
        if (isOpen && !isRejected) {
            sessionService.getRessources(req.id).then(setRessources);
            // Pré-remplir avec la note existante de l'élève
            if (student?.notes) setNote(student.notes);
        }
    }, [isOpen]);

    const handleAddFile = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setPendingFiles(prev => [...prev, file]);
        e.target.value = "";
    };

    const handleRemovePendingFile = (index) => {
        setPendingFiles(prev => prev.filter((_, i) => i !== index));
    };

    // Tout envoyer en une seule fois lors de la confirmation
    const handleConfirmAll = async () => {
        setSubmitting(true);
        try {
            // 1. Sauvegarder la note de l'élève (prof seulement)
            if (userRole === 'PROFESSOR' && student) {
                await sessionService.updateStudentNote(req.id, student.id, note);
            }

            // 2. Uploader les fichiers en attente (prof seulement)
            if (userRole === 'PROFESSOR' && pendingFiles.length > 0) {
                for (const file of pendingFiles) {
                    const created = await sessionService.uploadRessource(req.id, file);
                    if (created) setRessources(prev => [...prev, created]);
                }
                setPendingFiles([]);
            }

            // 3. Ajouter l'avis (parent seulement)
            if (userRole === 'PARENT' && showReviewForm && reviewForm.title.trim().length > 0) {
                const { title, description, rate } = reviewForm;
                await reviewService.createProfessorReview(req.prof_id, req.parent_id, title, description, rate);
                toast.success("Avis ajouté avec succès !");
            }

            // 4. Confirmer la session
            const updated = await sessionService.confirmSession(req.id, userRole);
            if (updated) setSession(updated);
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (d) => new Date(d).toLocaleDateString('fr-FR', {
        day: 'numeric', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });

    const borderColor = isFinished ? 'border-green-200' : isRejected ? 'border-red-200' : 'border-amber-200';
    const studentLabel = student ? [student.firstname, student.level ? `(${student.level})` : null].filter(Boolean).join(' ') : null;
    const displayTitle = [req.subject_name || req.subject, studentLabel].filter(Boolean).join(' – ');

    return (
        <div className={`flex flex-col bg-white rounded-xl border shadow-sm overflow-hidden ${borderColor}`}>
            {/* ── Header ── */}
            <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setIsOpen(o => !o)}
            >
                <div className="flex flex-col gap-0.5">
                    <span className="font-bold text-neutral">{displayTitle}</span>
                    <span className="text-sm text-gray-500 italic">{req.subject} · {formatDate(req.start_time)}</span>
                    {req.students?.length > 0 && (
                        <span className="text-sm text-gray-500">
                            Élève(s) : {req.students.map(s => s.firstname).join(', ')}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-3">

                    {userRole !== 'STUDENT' && (
                        <ConfirmBadge
                            profConfirmed={session.prof_confirmed}
                            parentConfirmed={session.parent_confirmed}
                            status={session.status}
                        />
                    )}

                    {userRole === 'PROFESSOR' && req.price != null && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-white bg-primary rounded-full text-sm font-bold border border-primary">
                            <i className="fa-solid fa-circle-euro-sign text-white"></i>
                            +{Number(req.price).toFixed(2)} €
                        </span>
                    )}
                    <i className={`fa-solid fa-chevron-down text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}></i>
                </div>
            </div>

            {/* ── Corps dépliable ── */}
            {isOpen && !isRejected && (
                <div className="border-t border-gray-100 bg-gray-50/60 p-5 flex flex-col gap-6">

                    {/* Indicateur de progression des confirmations */}
                    {userRole !== 'STUDENT' && (
                        <div className="flex items-center gap-4 text-sm">
                            <span className={`flex items-center gap-1.5 font-medium ${session.prof_confirmed ? 'text-green-600' : 'text-gray-400'}`}>
                                <i className={`fa-solid ${session.prof_confirmed ? 'fa-circle-check' : 'fa-circle'} text-sm`}></i>
                                {session.prof_confirmed ? 'Session validée par le Professeur' : 'En attente de validation Professeur'}
                            </span>
                            <span className="text-gray-300">·</span>
                            <span className={`flex items-center gap-1.5 font-medium ${session.parent_confirmed ? 'text-green-600' : 'text-gray-400'}`}>
                                <i className={`fa-solid ${session.parent_confirmed ? 'fa-circle-check' : 'fa-circle'} text-sm`}></i>
                                {session.parent_confirmed ? 'Session validée par le Parent' : 'En attente de validation Parent'}
                            </span>
                        </div>
                    )}

                    {/* ── Section prof : notes + fichiers + confirmation ── */}
                    {userRole === 'PROFESSOR' && canConfirm && !hasConfirmed && (
                        <>
                            {/* Notes par élève */}
                            {req.students?.length > 0 && (
                                <div className="flex flex-col gap-3">
                                    <h4 className="font-bold text-sm text-neutral flex items-center gap-2">
                                        <i className="fa-solid fa-pen-to-square text-primary"></i>
                                        Compte-rendu
                                        <span className="text-sm font-normal text-red-500">* obligatoire</span>
                                    </h4>
                                    <div className={`bg-white rounded-lg border p-3 shadow-sm transition-colors ${!noteFilled ? 'border-red-300' : 'border-gray-200'}`}>
                                        {student && (
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm font-semibold text-neutral">
                                                    {student.firstname}
                                                    {student.level && <span className="ml-1 text-sm text-gray-400 font-normal">({student.level})</span>}
                                                </span>
                                                {!noteFilled && (
                                                    <span className="text-sm text-red-500 font-medium flex items-center gap-1">
                                                        <i className="fa-solid fa-triangle-exclamation text-[10px]"></i> Requis
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                        <textarea
                                            className={`w-full text-sm border rounded-md p-2 resize-none focus:outline-none focus:ring-2 bg-gray-50 transition-colors ${!noteFilled
                                                    ? 'border-red-300 focus:ring-red-200'
                                                    : 'border-gray-200 focus:ring-primary/30'
                                                }`}
                                            rows={4}
                                            placeholder="Observations, points travaillés, à améliorer..."
                                            value={note}
                                            onChange={(e) => setNote(e.target.value)}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Fichiers à uploader */}
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center justify-between">
                                    <h4 className="font-bold text-sm text-neutral flex items-center gap-2">
                                        <i className="fa-solid fa-paperclip text-primary"></i>
                                        Ressources à partager
                                        <span className="text-sm font-normal text-gray-400">(optionnel)</span>
                                    </h4>
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="btn btn-sm btn-outline btn-primary cursor-pointer hover:text-white"
                                        type="button"
                                    >
                                        <i className="fa-solid fa-plus mr-1"></i> Ajouter un fichier
                                    </button>
                                    <input ref={fileInputRef} type="file" className="hidden" onChange={handleAddFile} />
                                </div>
                                {pendingFiles.length > 0 ? (
                                    <div className="flex flex-col gap-2">
                                        {pendingFiles.map((f, idx) => (
                                            <div key={idx} className="flex items-center gap-3 bg-white border border-dashed border-primary/40 rounded-lg px-3 py-2">
                                                <i className="fa-solid fa-file text-primary/60"></i>
                                                <span className="text-sm text-neutral truncate flex-1">{f.name}</span>
                                                <button
                                                    onClick={() => handleRemovePendingFile(idx)}
                                                    className="text-red-400 hover:text-red-600 cursor-pointer"
                                                    type="button"
                                                >
                                                    <i className="fa-solid fa-xmark"></i>
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-400 italic">Aucun fichier sélectionné.</p>
                                )}
                            </div>

                            {/* Bouton de confirmation principal */}

                            <button
                                onClick={handleConfirmAll}
                                disabled={submitting || !noteFilled}
                                className="btn btn-primary text-white w-full shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? (
                                    <><span className="loading loading-spinner loading-sm"></span> Envoi en cours...</>
                                ) : (
                                    <><i className="fa-solid fa-circle-check mr-2"></i> Tout s'est bien passé ! </>
                                )}
                            </button>
                        </>
                    )}

                    {/* Prof a déjà confirmé → message */}
                    {userRole === 'PROFESSOR' && (hasConfirmed || isFinished) && (
                        <div className="flex items-center gap-2 text-green-700 bg-green-50 rounded-lg px-4 py-3 text-sm font-medium">
                            <i className="fa-solid fa-circle-check text-lg"></i>
                            Vous avez confirmé cette session.
                            {!isFinished && " En attente de la confirmation du parent."}
                        </div>
                    )}

                    {/* ── Parent : confirmation & avis ── */}
                    {userRole === 'PARENT' && canConfirm && !hasConfirmed && (
                        <div className="flex flex-col gap-4 bg-white rounded-xl border border-amber-200 p-4 shadow-sm mt-3">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-neutral text-sm">Confirmer la session</p>
                                    <p className="text-sm text-gray-500 mt-0.5">Confirmez que cette session s'est bien déroulée.</p>
                                </div>
                                <button
                                    onClick={handleConfirmAll}
                                    disabled={submitting || (showReviewForm && reviewForm.title.trim() === '')}
                                    className="btn btn-primary btn-sm text-white shadow-sm cursor-pointer disabled:opacity-50"
                                >
                                    {submitting ? <span className="loading loading-spinner loading-xs"></span> : <><i className="fa-solid fa-check mr-1"></i> Confirmer</>}
                                </button>
                            </div>

                            <div className="border-t border-amber-100 pt-3 mt-1">
                                {!showReviewForm ? (
                                    <button
                                        onClick={() => setShowReviewForm(true)}
                                        className="btn btn-sm btn-outline btn-primary font-bold shadow-sm"
                                    >
                                        <i className="fa-solid fa-star text-amber-400"></i> Évaluer le professeur (Optionnel)
                                    </button>
                                ) : (
                                    <div className="flex flex-col gap-3">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-bold text-sm text-neutral flex items-center gap-2">
                                                Laisser un avis (Inclus à la confirmation)
                                            </h4>
                                            <button onClick={() => { setShowReviewForm(false); setReviewForm({ title: '', description: '', rate: 5 }) }} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                                                <i className="fa-solid fa-xmark"></i>
                                            </button>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium">Note :</span>
                                            <div className="rating rating-sm">
                                                {[1, 2, 3, 4, 5].map(star => (
                                                    <input
                                                        key={star}
                                                        type="radio"
                                                        name={`rating-${req.id}`}
                                                        className="mask mask-star-2 bg-amber-400"
                                                        checked={reviewForm.rate === star}
                                                        onChange={() => setReviewForm(prev => ({ ...prev, rate: star }))}
                                                    />
                                                ))}
                                            </div>
                                        </div>

                                        <input
                                            type="text"
                                            placeholder="Titre de l'avis (Obligatoire, ex: Super prof !)"
                                            className="input input-sm input-bordered w-full"
                                            value={reviewForm.title}
                                            onChange={(e) => setReviewForm(prev => ({ ...prev, title: e.target.value }))}
                                        />

                                        <textarea
                                            placeholder="Décrivez l'expérience de l'élève ! (Optionnel)"
                                            className="textarea textarea-bordered w-full text-sm resize-none"
                                            rows={2}
                                            value={reviewForm.description}
                                            onChange={(e) => setReviewForm(prev => ({ ...prev, description: e.target.value }))}
                                        />

                                        {reviewForm.title.trim() === '' && (
                                            <span className="text-xs text-amber-600"><i className="fa-solid fa-triangle-exclamation"></i> Un titre est requis pour valider votre avis avec la confirmation.</span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Parent a déjà confirmé */}
                    {userRole === 'PARENT' && (hasConfirmed || isFinished) && (
                        <div className="flex items-center gap-2 text-green-700 bg-green-50 rounded-lg px-4 py-3 text-sm font-medium mt-3">
                            <i className="fa-solid fa-circle-check text-lg"></i>
                            Vous avez confirmé cette session.
                            {!isFinished && " En attente de la confirmation du professeur."}
                        </div>
                    )}

                    {/* ── Compte-rendu & Ressources (lecture seule après confirmation) ── */}
                    {(isFinished || hasConfirmed || userRole === 'PARENT' || userRole !== 'PROFESSOR') && !isRejected && (
                        <>
                            {/* Compte-rendu : visible par Parent et Prof uniquement */}
                            {userRole !== 'STUDENT' && student && (note || student.notes) && (
                                <div className="flex flex-col gap-2">
                                    <h4 className="font-bold text-sm text-neutral flex items-center gap-2">
                                        <i className="fa-solid fa-clipboard text-primary"></i>
                                        Compte-rendu du professeur
                                    </h4>
                                    <div className="bg-white rounded-lg border border-gray-200 p-3 shadow-sm">
                                        {student.firstname && userRole !== 'STUDENT' && (
                                            <span className="text-sm font-semibold text-neutral block mb-1">
                                                {student.firstname}
                                                {student.level && <span className="ml-1 text-sm text-gray-400 font-normal">({student.level})</span>}
                                            </span>
                                        )}
                                        <p className="text-sm text-gray-600 italic border-l-2 border-primary/30 pl-3 py-1">
                                            {note || student.notes || "Aucun compte-rendu pour le moment."}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Ressources : visible par tous (Parent, Prof, Élève) */}
                            {(ressources.length > 0 || userRole !== 'STUDENT') && (
                                <div className="flex flex-col gap-2">
                                    <h4 className="font-bold text-sm text-neutral flex items-center gap-2">
                                        <i className="fa-solid fa-folder-open text-primary"></i>
                                        Ressources du cours
                                    </h4>
                                    {ressources.length === 0 ? (
                                        <p className="text-sm text-gray-400 italic">Aucune ressource partagée.</p>
                                    ) : (
                                        ressources.map(r => (
                                            <a key={r.id} href={r.file_url} target="_blank"
                                                className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-3 py-2 hover:bg-primary/5 transition-colors shadow-sm">
                                                <i className="fa-solid fa-file text-primary"></i>
                                                <div className="flex flex-col min-w-0 flex-1">
                                                    <span className="text-sm font-medium text-neutral truncate">{r.file_name}</span>
                                                    {r.description && <span className="text-sm text-gray-400 truncate">{r.description}</span>}
                                                </div>
                                                <i className="fa-solid fa-arrow-down-to-line text-gray-400 text-sm ml-auto"></i>
                                            </a>
                                        ))
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
