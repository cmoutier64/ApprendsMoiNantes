"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { profileService } from "@/services/ProfileService";
import { userService } from "@/services/UserService";
import { useAuthUser } from "@/components/providers/userProvider";
import { reviewService } from "@/services/ReviewService";
import MenuTitleLine from "@/components/MenuTitleLine";
import toast from "react-hot-toast";
import ChooseSession from "@/components/professor/ChooseSession";
import SubjectCardList from "@/components/SubjectCardList";
import ReviewCardList from "@/components/ReviewCardList";

export default function ProfessorProfilePage() {
    const { id: professorId } = useParams();
    const router = useRouter();
    const authUser = useAuthUser();
    const [loading, setLoading] = useState(true);
    const [professor, setProfessor] = useState(null);
    const [userInfos, setUserInfos] = useState(null);
    const [userSubjects, setUserSubjects] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [userReviews, setUserReviews] = useState([]);


    const loadUserSubjects = async () => {
        const data = await profileService.fetchProfessorSubjectsById(professorId);
        if (data) {
            setSubjects(data)

            const subjects = {};
            data?.forEach(({ name, level, price }) => {
                if (!subjects[name]) {
                    subjects[name] = [];
                }
                subjects[name].push({ level, price });
            });
            setUserSubjects(subjects)
        };
    };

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
                console.log(profData, professorId);

                const user = await userService.fetchUserById(profData.owner_id);
                const infos = await userService.fetchUserInfosById(profData.owner_id);
                setUserInfos({ ...user, ...infos });

                const subjectsData = await profileService.fetchProfessorSubjectsById(professorId);
                if (subjectsData) {
                    setSubjects(subjectsData);
                }

                const reviewsData = await reviewService.fetchProfessorReviewsById(professorId);
                if (reviewsData) {
                    setUserReviews(reviewsData);
                }
            } catch (error) {
                console.error("Error loading professor profile:", error);
            } finally {
                setLoading(false);
            }
        };
        loadUserSubjects()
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

    const rawProfilePic = professor.profile_pic || "/profil_icon.svg";
    const profilePic = rawProfilePic.includes('?')
        ? rawProfilePic
        : (rawProfilePic !== "/profil_icon.svg" ? `${rawProfilePic}?t=${new Date().getTime()}` : rawProfilePic);

    return (
        <div className="bg-white min-h-screen w-full p-10 font-sans text-gray-900">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-16">

                {/* --- SIDEBAR --- */}
                <div className="md:w-64 flex flex-col items-center justify-center shrink-0 text-center md:text-left sticky top-24 self-start">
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
                        {professor?.is_certified && (
                            <div className="tooltip tooltip-right flex items-center" data-tip="Profil vérifié">
                                <span className="material-symbols-outlined text-blue-500" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                            </div>)}
                    </div>

                    <div className="flex items-center gap-2 text-gray-600 mb-8">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-blue-500">
                            <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                        </svg>
                        <span className="font-semibold text-lg">{professor?.teaching_city || 'Non renseignée'}</span>
                    </div>

                    {authUser?.role !== 'STUDENT' && (
                        <div className="w-full flex flex-col gap-3">

                            <button
                                onClick={handleSendMessage}
                                className="bg-white border-2 border-primary text-primary hover:bg-orange-50 hover:cursor-pointer font-bold py-3 px-6 rounded-lg shadow-sm transition-colors text-lg w-full flex items-center justify-center gap-2"
                            >
                                <i className="fa-solid fa-envelope"></i>
                                Envoyer un message
                            </button>
                        </div>
                    )}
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
                        <SubjectCardList userSubjects={userSubjects} />
                    </div >

                    {/* Calendrier Section */}
                    <div>
                        <MenuTitleLine>Réserver une session</MenuTitleLine>
                        <ChooseSession professorId={professorId} subjects={subjects} />
                    </div >

                    {/* Avis Section */}
                    <div>
                        <MenuTitleLine>Avis</MenuTitleLine>
                        <ReviewCardList userReviews={userReviews} />
                    </div>
                </div >

            </div >
        </div >
    );
}

