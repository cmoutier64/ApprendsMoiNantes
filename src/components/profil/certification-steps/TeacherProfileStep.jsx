import React, { useState, useEffect } from 'react';
import { subjectService } from '@/services/SubjectService';
import { profileService } from '@/services/ProfileService';
import { useAuthUser } from '@/components/providers/userProvider';
import toast from 'react-hot-toast';

export default function TeacherProfileStep({ onNext, onPrevious }) {
    const authUser = useAuthUser();
    const [submitting, setSubmitting] = useState(false);
    const [subjects, setSubjects] = useState([]);
    const [profile, setProfile] = useState({
        profilePic: '',
        description: '',
        subjects: [{ subject_id: '', levels: [] }]
    });

    const availableLevels = [
        { id: 1, name: 'Maternelle' },
        { id: 2, name: 'Primaire' },
        { id: 3, name: '6e' },
        { id: 4, name: '5e' },
        { id: 5, name: '4e' },
        { id: 6, name: '3e' },
        { id: 7, name: 'Seconde' },
        { id: 8, name: 'Première' },
        { id: 9, name: 'Terminale' },
    ];

    const handleChange = (field) => (e) => {
        setProfile(prev => ({ ...prev, [field]: e.target.value }));
    };

    const toggleLevel = (subjectIndex, level) => {
        setProfile(prev => {
            const newSubjects = [...prev.subjects];
            const currentLevels = newSubjects[subjectIndex].levels;
            const newLevels = currentLevels.some(l => l.id === level.id)
                ? currentLevels.filter(l => l.id !== level.id)
                : [...currentLevels, level];

            newSubjects[subjectIndex] = { ...newSubjects[subjectIndex], levels: newLevels };
            return { ...prev, subjects: newSubjects };
        });
    };

    const handleSubjectChange = (index, subjectId) => {
        setProfile(prev => {
            const newSubjects = [...prev.subjects];
            newSubjects[index] = { ...newSubjects[index], subject_id: subjectId };
            return { ...prev, subjects: newSubjects };
        });
    };

    const addSubjectRow = () => {
        setProfile(prev => ({
            ...prev,
            subjects: [...prev.subjects, { subject_id: '', levels: [] }]
        }));
    };

    const removeSubjectRow = (index) => {
        setProfile(prev => {
            const newSubjects = prev.subjects.filter((_, i) => i !== index);
            return { ...prev, subjects: newSubjects };
        });
    };

    const handleNextStep = async () => {
        if (!profile.description || profile.description.trim() === '') {
            toast.error("Veuillez renseigner une description.");
            return;
        }

        // Validation: At least one subject with at least one level must be selected
        const validSubjects = profile.subjects.filter(
            sub => sub.subject_id !== '' && sub.levels.length > 0
        );

        //console.log(validSubjects);

        if (validSubjects.length === 0) {
            toast.error("Veuillez renseigner au moins une matière et un niveau.");
            return;
        }

        try {
            setSubmitting(true);
            const profileId = authUser.profile_id; // Assume this comes from the token

            if (!profileId) {
                toast.error("ID du profil introuvable.");
                setSubmitting(false);
                return;
            }
            console.log(validSubjects);
            // Vérification des doublons dans le formulaire avant d'envoyer à la DB
            const seen = new Set();
            for (const sub of validSubjects) {
                for (const level of sub.levels) {
                    const key = `${sub.subject_id}-${level.id}`;
                    //console.log(key);
                    if (seen.has(key)) {
                        toast.error("Vous avez sélectionné plusieurs fois la même matière et le même niveau.");
                        setSubmitting(false);
                        return;
                    }
                    seen.add(key);
                }
            }

            // Sauvegarde de la description du profil
            const updatedProfile = await profileService.updateProfileById(profileId, {
                description: profile.description
            });

            if (!updatedProfile) {
                // L'erreur est déjà gérée/affichée dans le service
                setSubmitting(false);
                return;
            }

            // Pour chaque matière valide, on itère sur ses niveaux et on assigne au professeur
            const assignPromises = [];

            // On supprime d'abord les anciennes matières/niveaux liées au profile
            await subjectService.clearProfessorSubjects(profileId);

            for (const sub of validSubjects) {
                for (const levelObj of sub.levels) {
                    assignPromises.push(
                        subjectService.assignSubjectToProfessor(profileId, parseInt(sub.subject_id), levelObj.id)
                    );
                }
            }

            await Promise.all(assignPromises);

            setSubmitting(false);
            toast.success("Vos matières ont été enregistrées avec succès !");
            onNext();
        } catch (error) {
            console.error(error);
            setSubmitting(false);
            toast.error(error.message || "Une erreur est survenue lors de l'enregistrement de vos matières.");
        }
    };

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                // Récupérer toutes les matières possibles
                const subjectsData = await subjectService.fetchAllSubjects();
                if (subjectsData) setSubjects(subjectsData);

                if (authUser && authUser.profile_id) {
                    // Récupérer la description existante si elle existe
                    const profileData = await profileService.fetchProfileById(authUser.profile_id);
                    // Récupérer les matières/niveaux que ce prof a déjà
                    const profSubjects = await profileService.fetchProfessorSubjectsById(authUser.profile_id);

                    let formattedSubjects = [{ subject_id: '', levels: [] }];

                    if (profSubjects && profSubjects.length > 0) {
                        // Grouper par ID de matière pour fusionner les niveaux d'une même matière
                        const subjectsMap = new Map();

                        // Rechercher le bon objet "lvl" dans availableLevels d'après son nom (ou gérer en base plus proprement son id)
                        const getLevelObj = (levelName) => {
                            const found = availableLevels.find(l => l.name === levelName)
                            return found ? found : { id: 0, name: levelName }
                        }

                        profSubjects.forEach(s => {
                            if (!subjectsMap.has(s.id)) {
                                subjectsMap.set(s.id, { subject_id: String(s.id), levels: [] });
                            }
                            // On injecte l'objet level complet au lieu d'une string
                            subjectsMap.get(s.id).levels.push(getLevelObj(s.level));
                        });
                        formattedSubjects = Array.from(subjectsMap.values());
                    }

                    setProfile(prev => ({
                        ...prev,
                        description: profileData?.description || prev.description,
                        subjects: formattedSubjects.length > 0 && formattedSubjects[0].subject_id !== ''
                            ? formattedSubjects
                            : prev.subjects,
                    }));
                }
            } catch (error) {
                console.error('Error fetching initial data:', error);
            }
        };

        fetchInitialData();
    }, [authUser]);

    return (
        <div className="w-full mx-auto animate-fade-in">
            <h3 className="text-xl text-center font-bold text-slate-800">
                Étape 3 : Profil professionnel
            </h3>

            <div className="bg-white p-6 md:p-10 rounded-xl">
                <p className="text-slate-600 mb-6 text-center">
                    C'est l'heure de créer votre vitrine ! C'est ce que verront vos futurs élèves. Ajoutez une photo, décrivez votre parcours et sélectionnez les matières que vous souhaitez enseigner.
                </p>

                <div className="flex flex-col gap-10">

                    {/* Header: Photo Upload Area */}
                    <div className="flex flex-col md:flex-row items-center md:items-center gap-6 md:gap-8 align-center justify-center">
                        {/* Avatar */}
                        <div className="w-24 h-24 md:w-40 md:h-40 shrink-0 relative">
                            {profile.profilePic ? (
                                <img src={profile.profilePic} alt="Profile" className="w-full h-full object-cover rounded-full border-[8px] border-[#2B3C4E]" />
                            ) : (
                                <svg width="100%" height="100%" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                                    <circle cx="50" cy="50" r="46" fill="white" stroke="#2B3C4E" strokeWidth="8" />
                                    <clipPath id="circleClip">
                                        <circle cx="50" cy="50" r="42" />
                                    </clipPath>
                                    <g clipPath="url(#circleClip)">
                                        <circle cx="50" cy="38" r="16" fill="#F48B29" />
                                        <circle cx="50" cy="100" r="45" fill="#2B3C4E" />
                                    </g>
                                </svg>
                            )}
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 mt-2 md:mt-4">
                            <span className="italic text-slate-400 text-[17px]">Aucune photo de profil</span>
                            <div className="relative">
                                <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept="image/*" />
                                <button className="btn bg-[#51b848] hover:bg-[#439e3b] text-white border-none normal-case text-lg font-bold px-5 py-2 rounded-md flex items-center gap-2 h-auto min-h-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                    </svg>
                                    Ajouter une photo
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="w-full">
                        <label className="label px-0 mb-1">
                            <span className="label-text font-bold text-slate-700 text-[19px]">Description</span>
                        </label>
                        <textarea
                            className="textarea textarea-bordered w-full h-28 focus:outline-primary hover:border-slate-400 rounded-md text-[16px] text-slate-600 placeholder:text-slate-400 border-slate-300"
                            placeholder="Présente toi en quelques lignes pour tes futurs élèves"
                            value={profile.description}
                            maxLength={500}
                            onChange={handleChange('description')}
                        ></textarea>
                        <div className="flex justify-end mt-1">
                            <span className="text-xs text-slate-400">
                                {profile.description.length}/500
                            </span>
                        </div>
                    </div>

                    {/* Subjects and Levels */}
                    <div className="w-full">
                        <label className="label px-0 mb-4">
                            <span className="label-text font-bold text-slate-700 text-[19px]">Matières/Niveau que tu souhaites enseigner</span>
                        </label>

                        <div className="flex flex-col gap-6">
                            {profile.subjects.map((subjectItem, index) => (
                                <div key={index} className="flex flex-col lg:flex-row items-start lg:items-center gap-4 lg:gap-8">
                                    <div className="flex w-full lg:w-auto items-center gap-2">
                                        <select
                                            className="select select-bordered w-full lg:w-48 text-[16px] text-slate-600 border-slate-300 focus:outline-primary rounded-md h-[45px] min-h-[45px]"
                                            value={subjectItem.subject_id}
                                            onChange={(e) => handleSubjectChange(index, e.target.value)}
                                        >
                                            <option value="" disabled>Sélectionner </option>
                                            {subjects && subjects.map(sub => (
                                                <option key={sub.id} value={String(sub.id)}>{sub.name}</option>
                                            ))}
                                        </select>

                                        {profile.subjects.length > 1 && (
                                            <button
                                                title="Supprimer la matière"
                                                onClick={() => removeSubjectRow(index)}
                                                className="btn btn-ghost btn-circle text-red-500 lg:hidden"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2 flex-1">
                                        {availableLevels.map(lvl => {
                                            const isActive = subjectItem.levels.some(l => l.id === lvl.id);
                                            return (
                                                <button
                                                    key={lvl.id}
                                                    onClick={() => toggleLevel(index, lvl)}
                                                    className={`px-4 py-2 rounded-md text-[14px] transition-colors flex items-center justify-center gap-[6px] h-[38px]
                                                        ${isActive
                                                            ? 'bg-[#F48B29] text-white hover:bg-[#de7e25]'
                                                            : 'bg-[#e8ebea] text-slate-600 hover:bg-[#d6d9d8]'
                                                        }`}
                                                >
                                                    {isActive && (
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-[14px] w-[14px]" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                        </svg>
                                                    )}
                                                    {lvl.name}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {profile.subjects.length > 1 && (
                                        <button
                                            title="Supprimer la matière"
                                            onClick={() => removeSubjectRow(index)}
                                            className="btn btn-ghost btn-circle text-red-500 hidden lg:flex"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            ))}

                            <div>
                                <button
                                    onClick={addSubjectRow}
                                    className="text-[#F48B29] font-medium hover:underline flex items-center gap-2 mt-2 px-2"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                                    </svg>
                                    Ajouter une autre matière
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-between mt-16 pt-4 border-t border-base-200">
                    <button onClick={onPrevious} className="btn btn-outline text-slate-600 rounded-md" disabled={submitting}>
                        Retour
                    </button>
                    <button onClick={handleNextStep} className="btn text-white btn-primary px-8 rounded-md" disabled={submitting}>
                        {submitting ? <span className="loading loading-spinner"></span> : "Suivant"}
                    </button>
                </div>
            </div>
        </div>
    );
}
