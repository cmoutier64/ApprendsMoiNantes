import React, { useState, useEffect } from 'react';
import { useAuthUser } from '@/components/providers/userProvider';
import { userService } from '@/services/UserService';
import { profileService } from '@/services/ProfileService';

export default function VerificationStep({ onPrevious, onSubmit }) {
    const authUser = useAuthUser();
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState(null);
    const [userInfos, setUserInfos] = useState(null);
    const [subjects, setSubjects] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            if (authUser?.id) {
                try {
                    const user = await userService.fetchUserById(authUser.id);
                    setUserData(user);

                    const infos = await userService.fetchUserInfosById(authUser.id);
                    setUserInfos(infos);

                    if (authUser.profile_id) {
                        const profSubjects = await profileService.fetchProfessorSubjectsById(authUser.profile_id);
                        if (profSubjects) setSubjects(profSubjects);
                    }
                } catch (error) {
                    console.error("Erreur lors de la récupération des données", error);
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchData();
    }, [authUser]);

    // Simulation de l'envoi
    const handleValidation = () => {
        setSubmitting(true);
        setTimeout(() => {
            onSubmit();
            setSubmitting(false);
        }, 1500); // Faux délai
    };

    return (
        <div className="w-full max-w-2xl mx-auto py-8 animate-fade-in">
            <h3 className="text-xl text-center font-bold mb-6 text-slate-800">
                Étape 5 : Vérification Finale
            </h3>

            <div className="bg-white p-8 rounded-xl border border-base-200 shadow-sm text-center">

                <div className="mb-6 flex justify-center">
                    <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5 6a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                </div>

                <h4 className="text-2xl font-bold text-slate-800 mb-2">Presque terminé !</h4>
                <p className="text-slate-600 mb-8 max-w-md mx-auto">
                    Veuillez vérifier que toutes les informations fournies sont correctes avant de soumettre votre dossier.
                </p>

                <div className="text-left bg-slate-50 p-6 rounded-lg mb-8 text-sm">
                    {loading ? (
                        <div className="flex justify-center py-4">
                            <span className="loading loading-spinner text-primary"></span>
                        </div>
                    ) : (
                        <>
                            <div className="flex justify-between border-b pb-2 mb-2">
                                <span className="text-slate-500">Nom complet</span>
                                <span className="font-semibold text-slate-800">{userData?.firstname} {userData?.lastname}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2 mb-2">
                                <span className="text-slate-500">Email</span>
                                <span className="font-semibold text-slate-800">{userData?.email}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2 mb-2">
                                <span className="text-slate-500">Téléphone</span>
                                <span className="font-semibold text-slate-800">{userInfos?.tel || "Non renseigné"}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2 mb-2 gap-4">
                                <span className="text-slate-500">Adresse</span>
                                <span className="font-semibold text-slate-800 text-right">
                                    {userInfos?.address ? `${userInfos.address}, ${userInfos.code} ${userInfos.city}` : "Non renseignée"}
                                </span>
                            </div>
                            <div className="flex justify-between border-b pb-2 mb-2 gap-4">
                                <span className="text-slate-500">Matières</span>
                                <span className="font-semibold text-slate-800 text-right">
                                    {subjects && subjects.length > 0
                                        ? subjects.map(s => `${s.name} (${s.level})`).join(', ')
                                        : "Aucune matière"}
                                </span>
                            </div>
                            <div className="flex justify-between pb-1 mt-2">
                                <span className="text-slate-500">Documents</span>
                                <span className="font-semibold text-success flex items-center gap-1">
                                    Tous envoyés <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                </span>
                            </div>
                        </>
                    )}
                </div>


                <div className="flex justify-between mt-10 pt-4 border-t border-base-200">
                    <button onClick={onPrevious} className="btn btn-outline text-slate-600" disabled={submitting}>
                        Retour
                    </button>
                    <button onClick={handleValidation} className="btn btn-success text-white px-8" disabled={submitting}>
                        {submitting ? (
                            <span className="loading loading-spinner"></span>
                        ) : 'Valider mon profil'}
                    </button>
                </div>
            </div>
        </div>
    );
}
