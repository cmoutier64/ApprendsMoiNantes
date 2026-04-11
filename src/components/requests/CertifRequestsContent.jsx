"use client"
import { useState } from "react";
import { validationService } from "@/services/ValidationService"
import { profileService } from "@/services/ProfileService"
import CertifBadgeInfo from "./CertifBadgeInfo";

export function CertifRequestsContent ({ requests, isHist = false }) {
    const [expandedIds, setExpandedIds] = useState({});

    if (requests.length === 0) {
        return (
            <div className="flex flex-col gap-4">
                <p className="text-center py-10 text-gray-500">Aucune demande trouvée.</p>
            </div>
        );
    }

    const handleClick = async (e, profile_id, status) => {
        e.stopPropagation(); // Évite d'ouvrir ou fermer l'accordéon au clic sur un bouton d'action
        let comment = null
        if (status === "REJETE") {
            comment = prompt("Motif du rejet :")
            await validationService.updateStatus(profile_id, status, comment)
            await profileService.updateProfileById(profile_id, { is_certified: false }) // Retirer la certification
        } else {
            await validationService.updateStatus(profile_id, status)
            await profileService.updateProfileById(profile_id, { is_certified: true })
        }
        window.location.reload();
    }

    const toggleExpand = (id) => {
        setExpandedIds(prev => ({ ...prev, [id]: !prev[id] }));
    }

    return ( 
        <div className="flex flex-col gap-4">   
        {requests.map((req) => {
            const isExpanded = expandedIds[req.id];
            const profile = req.profile || {};
            const subjects = req.subjects || [];
            console.log(profile);

            return (
            <div key={req.id} className="flex flex-col bg-white rounded-lg border border-gray-200 shadow-sm transition-all duration-300 overflow-hidden">
                
                {/* En-tête de la carte (Toujours visible) */}
                <div 
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleExpand(req.id)}
                >
                    {/* Infos Profil */}
                    <div className="flex items-center gap-4">
                        <div className="h-[6vh] w-[6vh] bg-white-100 flex items-center justify-center">
                            <img
                                src={profile.profile_pic ? (profile.profile_pic.includes('?') ? profile.profile_pic : `${profile.profile_pic}?t=${new Date().getTime()}`) : "/profil_icon.svg"} 
                                className="h-[6vh] w-[6vh] rounded-full border-neutral border-3"
                            />
                        </div>
                        <div>
                            <p className="font-semibold text-[15px]">
                                {[profile.firstname, profile.lastname].filter(Boolean).join(' ')}
                            </p>
                        </div>
                    </div>

                    {/* Liens Documents */}
                    <div className="hidden md:flex gap-3" onClick={(e) => e.stopPropagation()}>
                        <a href={req.identity_card_url} target="_blank" className="font-medium text-primary hover:underline">Carte ID</a>
                        <a href={req.diploma_url} target="_blank" className="font-medium text-primary hover:underline">Diplôme</a>
                    </div>
                    
                    <CertifBadgeInfo status={req.status} />

                    {/* Actions et Chevron */}
                    <div className="flex items-center gap-4">
                        {!isHist ? (
                            <div className="flex gap-2">
                                <button 
                                    onClick={(e) => handleClick(e, profile.id, "REJETE")}
                                    className="px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 cursor-pointer transition-colors"
                                >
                                    Rejeter
                                </button>
                                <button 
                                    onClick={(e) => handleClick(e, profile.id, "VALIDE")}
                                    className="btn btn-primary text-white transition-colors shadow-sm cursor-pointer"
                                >
                                    Accepter
                                </button>
                            </div>
                        ) : (
                            <button 
                                onClick={(e) => handleClick(e, profile.id, "EN_ATTENTE_DE_VALIDATION")}
                                className="px-3 py-1.5 text-sm font-medium text-amber-600 bg-amber-50 rounded-md hover:bg-amber-100 transition-colors cursor-pointer"
                            >
                                Remettre en attente
                            </button>
                        )}
                        
                        <i className={`fa-solid fa-chevron-down text-gray-400 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}></i>
                    </div>
                </div>

                {/* Détails cachés (Dépliables) */}
                {isExpanded && (
                    <div className="p-4 border-t border-gray-100 bg-[#f9fafb] animate-fadeIn">
                        <h4 className="font-bold text-neutral mb-4 text-sm uppercase tracking-wide">Informations du Professeur</h4>
                        <div className="flex flex-col gap-5 text-sm">
                            
                            <div className="flex items-center gap-2">
                                <i className="fa-solid fa-location-dot text-primary w-5 text-center"></i>
                                <span className="font-semibold text-gray-600">Ville d'enseignement : </span>
                                <span>{profile.teaching_city || <span className="text-gray-400 italic">Non renseigné</span>}</span>
                            </div>

                            <div className="flex items-start gap-2">
                                <i className="fa-solid fa-book-open text-primary w-5 text-center mt-0.5"></i>
                                <div className="flex-1">
                                    <span className="font-semibold text-gray-600 mb-2 block">Matières enseignées (avec tarifs et niveaux) : </span>
                                    {subjects.length > 0 ? (
                                        <div className="flex flex-wrap gap-3">
                                            {subjects.map((s, idx) => (
                                                <div key={idx} className="bg-white border border-gray-200 rounded-md p-3 flex flex-col shadow-sm min-w-[140px]">
                                                    <span className="font-bold text-neutral text-[13px]">{s.name || s.subject_name}</span>
                                                    <span className="text-gray-500 text-[11px] mb-1.5 uppercase">{s.level}</span>
                                                    <span className="font-semibold text-primary">{s.price} € <span className="text-xs font-normal">/ h</span></span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="italic text-gray-500">Aucune matière renseignée.</span>
                                    )}
                                </div>
                            </div>
                            
                            <div className="flex items-start gap-2">
                                <i className="fa-solid fa-address-card text-primary w-5 text-center mt-0.5"></i>
                                <div className="flex-1">
                                    <span className="font-semibold text-gray-600 mb-2 block">Description : </span>
                                    <p className="text-gray-700 italic border-l-3 border-primary/40 pl-3 py-2 bg-white rounded-r-md shadow-sm">
                                        {profile.description ? `"${profile.description}"` : "Aucune description fournie par ce professeur."}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            )}
        )}
    </div>)
}