"use client"

import { SkeletonProfessorCard } from "./SkeletonProfessorCard";
import { useRouter } from "next/navigation";
import { useState } from "react";
import SubjectCardList from "@/components/SubjectCardList";

export default function ProfessorCard({ allowExpand = true, expandParam = false, skeleton = false, professor = { firstname: 'Prenom', lastname: 'Nom', teaching_city: 'Ville', is_certified: false, profile_pic: null } }) {

    const [isExpanded, setIsExpanded] = useState(expandParam);
    const router = useRouter();

    if (skeleton) return (<SkeletonProfessorCard />);

    const ShowProfProfile = () => {
        router.push(`/professor/${professor.id}`)
    }

    const toggleExpand = (e) => {
        e.stopPropagation();
        setIsExpanded(!isExpanded);
    }

    return (

        <div className="flex flex-col flex-shrink-0 align-center justify-center items-center card h-auto w-[28vw] shrink-0 bg-white rounded-3xl p-3 border border-gray-100 hover:border-primary/50 transition-all cursor-pointer shadow-sm group" onClick={ShowProfProfile}>

            <div className="w-full relative rounded-[2rem] overflow-hidden group h-auto mb-4">
                <img
                    src={professor.profile_pic ? (professor.profile_pic.includes('?') ? professor.profile_pic : `${professor.profile_pic}?t=${new Date().getTime()}`) : "/profil_icon.svg"}
                    alt={`${professor.firstname} ${professor.lastname} Profile`}
                    className="w-full h-80 object-cover rounded-3xl group-hover:scale-105 transition-all duration-300" />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>

                <div className="absolute w-full h-70 bottom-5 px-6 text-white flex flex-col justify-end">

                    <div className="flex flex-col gap-1.5 mb-2">
                        <div className="flex items-center gap-1.5">
                            <h2 className="text-3xl font-bold tracking-tight">{professor.firstname} {professor.lastname}</h2>

                            {professor.is_certified && (
                                <div className="tooltip tooltip-right flex items-center justify-center relative" data-tip="Profil vérifié">
                                    <div className="absolute bg-white w-3.5 h-3.5 rounded-full z-0 shadow-sm"></div>
                                    <span className="material-symbols-outlined text-blue-500 relative z-10 text-[26px] drop-shadow-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                                </div>
                            )}
                        </div>

                        <div className="mt-1 flex flex-row justify-between items-end w-full gap-2">
                            <div className="flex-1">
                                <SubjectCardList userSubjects={professor.subjects} mode={isExpanded ? 2 : 1} />
                            </div>

                            {allowExpand && (
                                <span
                                    className="text-sm font-bold text-primary cursor-pointer hover:brightness-125 transition-all whitespace-nowrap mb-1"
                                    onClick={toggleExpand}
                                >
                                    {isExpanded ? "Réduire..." : "Voir niveaux"}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

            </div>
            <div className="w-full flex justify-between items-center px-2 mt-2">
                {/* Ville (Gauche) */}
                <div className="flex items-center gap-1.5">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-blue-500">
                        <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                    </svg>
                    <span className="font-bold text-xl">{professor.teaching_city || 'Non renseignée'}</span>
                </div>

                {/* Note (Droite) */}
                <div className="flex items-center gap-2">
                    {/* Étoile */}
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-amber-400">
                        <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
                    </svg>
                    <div className="flex items-center gap-1.5 text-neutrals">
                        <span className="font-bold text-xl">
                            {professor.reviews?.length > 0
                                ? (professor.reviews.reduce((acc, curr) => acc + (curr.rate ?? curr.rating ?? 0), 0) / professor.reviews.length).toFixed(1)
                                : "N/A"}
                        </span>
                        <span className="text-base text-accent font-normal">
                            ({professor.reviews?.length || 0} avis)
                        </span>
                    </div>
                </div>

            </div>
        </div>
    );
}