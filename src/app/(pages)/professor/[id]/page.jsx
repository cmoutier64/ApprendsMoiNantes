"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { profileService } from "@/services/ProfileService";
import { userService } from "@/services/UserService";
import { conversationService } from "@/services/ConversationService";
import { useAuthUser } from "@/components/providers/userProvider";
import MenuTitleLine from "@/components/MenuTitleLine";
import toast from "react-hot-toast";

export default function ProfessorProfilePage() {
    const { id: professorId } = useParams();
    const router = useRouter();
    const authUser = useAuthUser();
    const [loading, setLoading] = useState(true);
    const [professor, setProfessor] = useState(null);
    const [userInfos, setUserInfos] = useState(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const profData = await profileService.fetchProfileById(professorId);
                if (!profData) {
                    toast.error("Professeur non trouvé");
                    router.push("/search");
                    return;
                }
                setProfessor(profData);

                const user = await userService.fetchUserById(profData.user_id || professorId);
                const infos = await userService.fetchUserInfosById(profData.user_id || professorId);
                setUserInfos({ ...user, ...infos });
            } catch (error) {
                console.error("Error loading professor profile:", error);
            } finally {
                setLoading(false);
            }
        };

        if (professorId) loadData();
    }, [professorId, router]);

    const handleSendMessage = () => {
        if (!authUser) {
            toast.error("Veuillez vous connecter pour envoyer un message");
            router.push("/login");
            return;
        }
        router.push(`/messages?profId=${professorId}`);
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
    );

    if (!professor) return null;

    const profilePic = professor.profile_pic;

    return (
        <div className="bg-white min-h-screen w-full p-10 font-sans text-gray-900">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-16">
                
                {/* --- SIDEBAR --- */}
                <div className="md:w-64 flex flex-col items-center justify-center shrink-0 text-center md:text-left">
                    <div className="w-48 h-48 rounded-full overflow-hidden shadow-sm mb-6 bg-gray-100">
                        <img 
                            src={profilePic}
                            alt="Profile"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    
                    <div className="flex items-center gap-2 mb-2">
                        <h1 className="text-3xl font-extrabold text-slate-800">
                            {userInfos?.firstname}
                        </h1>
                        {userInfos?.is_verified && (
                            <div className="tooltip tooltip-right" data-tip="Profil vérifié">
                                <svg className="w-6 h-6 text-blue-400 fill-current" viewBox="0 0 24 24">
                                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    <path fillRule="evenodd" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.93 16.28l-3.37-3.37 1.42-1.42 2.27 2.27 4.96-7.85 1.63 1.03-6.91 9.34z" clipRule="evenodd" />
                                    <path d="M10.6 15.6L7.4 12.4L8.8 11L10.6 12.8L15.2 8.2L16.6 9.6L10.6 15.6Z" fill="white" />
                                <circle cx="12" cy="12" r="10" className="text-blue-500" fill="currentColor" />
                                <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>)}
                    </div>

                    <div className="flex items-center gap-2 text-gray-600 mb-8">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-blue-500">
                            <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                        </svg>
                        <span className="font-semibold text-lg">{userInfos?.city || "Nantes"}</span>
                    </div>

                    <div className="w-full flex flex-col gap-3">
                        <button className="btn btn-primary btn-lg text-white hover:cursor-pointer text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors text-lg w-full">
                            Réserver un cours
                        </button>
                        <button 
                            onClick={handleSendMessage}
                            className="bg-white border-2 border-primary text-primary hover:bg-orange-50 hover:cursor-pointer font-bold py-3 px-6 rounded-lg shadow-sm transition-colors text-lg w-full flex items-center justify-center gap-2"
                        >
                            <i className="fa-solid fa-envelope"></i>
                            Envoyer un message
                        </button>
                    </div>
                </div>

                {/* --- MAIN CONTENT --- */}
                <div className="flex-1 space-y-12">
                    
                    {/* À propos Section */}
                    <div>
                        <MenuTitleLine>À propos</MenuTitleLine>
                        <p className="mt-4 text-gray-700 leading-relaxed font-medium">
                            {professor.description}
                        </p>
                    </div>

                    {/* Matières Section */}
                    <div>
                        <MenuTitleLine>Matières</MenuTitleLine>
                        Ca arrive
                    </div>

                    {/* Calendrier Section */}
                    <div>
                        <MenuTitleLine>Disponibilités</MenuTitleLine>
                        Mes disponibiilités
                    </div>

                    {/* Avis Section */}
                    <div>
                        <MenuTitleLine>Avis</MenuTitleLine>
                        santé bondi on est la
                    </div>
                </div>

            </div>
        </div>
    );
}
