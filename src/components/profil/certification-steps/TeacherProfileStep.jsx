import React, { useState, useEffect, useRef } from 'react';
import { subjectService } from '@/services/SubjectService';
import { profileService } from '@/services/ProfileService';
import { useAuthUser } from '@/components/providers/userProvider';
import toast from 'react-hot-toast';
import Image from 'next/image';
import CityAutocomplete from '@/components/CityAutocomplete';

export default function TeacherProfileStep({ onNext, onPrevious, profileId }) {
    const authUser = useAuthUser();
    const [submitting, setSubmitting] = useState(false);
    const [uploadingPic, setUploadingPic] = useState(false);
    const fileInputRef = useRef(null);
    const priceRefs = useRef({});
    const [subjects, setSubjects] = useState([]);
    const [profile, setProfile] = useState({
        profilePic: '',
        description: '',
        teaching_city: '',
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
            const alreadySelected = currentLevels.find(l => l.id === level.id);
            const newLevels = alreadySelected
                ? currentLevels.filter(l => l.id !== level.id)
                : [...currentLevels, { id: level.id, name: level.name, price: '' }];

            newSubjects[subjectIndex] = { ...newSubjects[subjectIndex], levels: newLevels };
            return { ...prev, subjects: newSubjects };
        });
    };

    const handleLevelPriceChange = (subjectIndex, levelId, value) => {
        setProfile(prev => {
            const newSubjects = [...prev.subjects];
            const newLevels = newSubjects[subjectIndex].levels.map(l =>
                l.id === levelId ? { ...l, price: value } : l
            );
            newSubjects[subjectIndex] = { ...newSubjects[subjectIndex], levels: newLevels };
            return { ...prev, subjects: newSubjects };
        });
    };

    const handlePriceKeyDown = (e, subjectIndex, levelId) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        // Construire la liste ordonnée de toutes les clés de tarif actives
        const keys = [];
        profile.subjects.forEach((sub, si) => {
            sub.levels.forEach((lvl) => {
                keys.push(`${si}-${lvl.id}`);
            });
        });
        const currentKey = `${subjectIndex}-${levelId}`;
        const idx = keys.indexOf(currentKey);
        if (idx !== -1 && idx < keys.length - 1) {
            priceRefs.current[keys[idx + 1]]?.focus();
        }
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

    const handleProfilePicUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validation côté client
        const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            toast.error('Format non autorisé. Utilisez JPG, PNG ou WEBP.');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Fichier trop lourd (max 5 MB)');
            return;
        }

        const uploadProfileId = authUser?.profile_id;
        if (!uploadProfileId) {
            toast.error('Profil introuvable, impossible d\'uploader.');
            return;
        }

        setUploadingPic(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('documentType', 'picture');

        try {
            const res = await fetch(`/api/uploads/${uploadProfileId}`, {
                method: 'POST',
                body: formData,
            });
            const data = await res.json();

            if (!res.ok) {
                toast.error(data.error || 'Erreur lors de l\'upload');
            } else {
                // Ajouter un timestamp pour forcer le navigateur à recharger l'image
                setProfile(prev => ({ ...prev, profilePic: `${data.path}?t=${Date.now()}` }));
                toast.success('Photo de profil mise à jour !');
            }
        } catch {
            toast.error('Erreur réseau, réessayez.');
        } finally {
            setUploadingPic(false);
            // Reset input pour permettre de re-sélectionner le même fichier
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleNextStep = async () => {
        if (!profile.description || profile.description.trim() === '') {
            toast.error("Veuillez renseigner une description.");
            return;
        }

        if (!profile.teaching_city || profile.teaching_city.trim() === '') {
            toast.error("Veuillez renseigner votre ville d'enseignement.");
            return;
        }

        // Validation: At least one subject with at least one level must be selected
        const validSubjects = profile.subjects.filter(
            sub => sub.subject_id !== '' && sub.levels.length > 0
        );

        if (validSubjects.length === 0) {
            toast.error("Veuillez renseigner au moins une matière et un niveau.");
            return;
        }

        // Validation du prix pour chaque combinaison matière/niveau
        for (const sub of validSubjects) {
            for (const lvl of sub.levels) {
                const priceVal = parseFloat(lvl.price);
                if (lvl.price === '' || lvl.price === null || lvl.price === undefined) {
                    toast.error(`Veuillez renseigner un tarif pour chaque niveau sélectionné.`);
                    return;
                }
                if (isNaN(priceVal) || priceVal <= 0) {
                    toast.error(`Le tarif doit être supérieur à 0 € pour chaque niveau sélectionné.`);
                    return;
                }
            }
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

            // Sauvegarde de la description et de la ville d'enseignement
            const updatedProfile = await profileService.updateProfileById(profileId, {
                description: profile.description,
                teaching_city: profile.teaching_city,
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
                    console.log(levelObj.price);
                    assignPromises.push(
                        subjectService.assignSubjectToProfessor(profileId, parseInt(sub.subject_id), levelObj.id, parseFloat(levelObj.price))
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
                    console.log(profileData);
                    let formattedSubjects = [{ subject_id: '', levels: [] }];

                    if (profSubjects && profSubjects.length > 0) {
                        // Grouper par ID de matière pour fusionner les niveaux d'une même matière
                        const subjectsMap = new Map();

                        // Rechercher le bon objet "lvl" dans availableLevels d'après son nom
                        const getLevelObj = (levelName, price) => {
                            const found = availableLevels.find(l => l.name === levelName);
                            return found
                                ? { id: found.id, name: found.name, price: price != null ? String(price) : '' }
                                : { id: 0, name: levelName, price: price != null ? String(price) : '' };
                        };

                        profSubjects.forEach(s => {
                            if (!subjectsMap.has(s.id)) {
                                subjectsMap.set(s.id, { subject_id: String(s.id), levels: [] });
                            }
                            // Chaque niveau porte son propre tarif
                            subjectsMap.get(s.id).levels.push(getLevelObj(s.level, s.price));
                        });
                        formattedSubjects = Array.from(subjectsMap.values());
                    }

                    setProfile(prev => ({
                        ...prev,
                        description: profileData?.description || prev.description,
                        teaching_city: profileData?.teaching_city || prev.teaching_city,
                        subjects: formattedSubjects.length > 0 && formattedSubjects[0].subject_id !== ''
                            ? formattedSubjects
                            : prev.subjects,
                        profilePic: profileData?.profile_pic || prev.profilePic,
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
            <h3 className="text-xl text-center font-bold">
                Étape 3 : Profil professionnel
            </h3>

            <div className="bg-white p-6 md:p-10 rounded-xl">
                <p className="text-accent mb-6 text-center">
                    C'est l'heure de créer votre vitrine ! C'est ce que verront vos futurs élèves. Ajoutez une photo, décrivez votre parcours et sélectionnez les matières que vous souhaitez enseigner.
                </p>

                <div className="flex flex-col gap-10">

                    {/* Header: Photo Upload Area */}
                    <div className="flex flex-col md:flex-row items-center md:items-center gap-6 md:gap-8 align-center justify-center">
                        {/* Avatar */}
        
                        {profile.profilePic ? (
                            <img src={profile.profilePic} alt="Profile" className="w-37.5 h-37.5 object-cover rounded-full border-[4px] border-neutral" />
                        ) : (
                            <Image
                                src="/profil_icon.svg"
                                width={150}
                                height={150}
                                alt="photo de profil"
                            />
                        )}

                        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 mt-2 md:mt-4">
                            <span className="italic text-accent text-[17px]">
                                {profile.profilePic ? 'Photo de profil ajoutée' : 'Aucune photo de profil'}
                            </span>
                            <div className="relative">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    className="hidden"
                                    accept="image/png, image/jpeg, image/webp"
                                    onChange={handleProfilePicUpload}
                                />
                                <button
                                    className="btn btn-secondary text-white"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={uploadingPic}
                                >
                                    {uploadingPic ? (
                                        <span className="loading loading-spinner loading-sm"></span>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                        </svg>
                                    )}
                                    {uploadingPic ? 'Envoi...' : (profile.profilePic ? 'Changer la photo' : 'Ajouter une photo')}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="w-full">
                        <label className="label px-0 mb-1">
                            <span className="label-text font-bold text-[19px]">Description</span>
                        </label>
                        <textarea
                            className="textarea textarea-bordered w-full h-28 focus:outline-primary hover:border-primary rounded-md text-[16px] placeholder:text-accent border-accent"
                            placeholder="Présente toi en quelques lignes pour tes futurs élèves"
                            value={profile.description}
                            maxLength={670}
                            onChange={handleChange('description')}
                        ></textarea>
                        <div className="flex justify-end mt-1">
                            <span className="text-xs text-accent">
                                {profile.description.length}/670
                            </span>
                        </div>
                    </div>

                    {/* Ville d'enseignement */}
                    <div className="w-full">
                        <label className="label px-0 mb-1">
                            <span className="label-text font-bold text-[19px]">Ville d'enseignement</span>
                        </label>
                        <CityAutocomplete
                            value={profile.teaching_city}
                            onChange={handleChange('teaching_city')}
                            onSelect={(selected) => setProfile(prev => ({ ...prev, teaching_city: selected.city }))}
                            placeholder="Ex : Lyon, Paris, Marseille..."
                        />
                        <p className="text-xs text-accent mt-1">La ville dans laquelle vous donnez vos cours (différente de votre adresse personnelle).</p>
                    </div>

                    {/* Subjects and Levels */}
                    <div className="w-full">
                        <label className="label px-0 mb-4">
                            <span className="label-text font-bold text-[19px]">Matières/Niveau que tu souhaites enseigner</span>
                        </label>

                        <div className="flex flex-col gap-6">
                            {profile.subjects.map((subjectItem, index) => (
                                <div key={index} className="flex flex-col gap-4 p-4 bg-base-100 border border-base-200 rounded-xl">

                                    {/* Ligne 1 : Sélection matière + bouton suppression */}
                                    <div className="flex w-full items-center gap-2">
                                        <select
                                            className="select select-bordered flex-1 lg:w-56 lg:flex-none text-[16px] border-accent focus:outline-primary rounded-md h-[45px] min-h-[45px]"
                                            value={subjectItem.subject_id}
                                            onChange={(e) => handleSubjectChange(index, e.target.value)}
                                        >
                                            <option value="" disabled>Sélectionner une matière</option>
                                            {subjects && subjects.map(sub => {
                                                // Griser les matières déjà choisies dans une autre ligne
                                                const usedInOtherRow = profile.subjects.some(
                                                    (s, i) => i !== index && s.subject_id === String(sub.id)
                                                );
                                                return (
                                                    <option
                                                        key={sub.id}
                                                        value={String(sub.id)}
                                                        disabled={usedInOtherRow}
                                                        style={usedInOtherRow ? { color: '#aaa' } : {}}
                                                    >
                                                        {usedInOtherRow ? `${sub.name}` : sub.name}
                                                    </option>
                                                );
                                            })}
                                        </select>

                                        {profile.subjects.length > 1 && (
                                            <button
                                                title="Supprimer la matière"
                                                onClick={() => removeSubjectRow(index)}
                                                className="btn btn-ghost btn-circle text-primary"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>

                                    {/* Ligne 2 : Boutons de niveaux */}
                                    <div className="flex flex-wrap gap-2">
                                        {availableLevels.map(lvl => {
                                            const isActive = subjectItem.levels.some(l => l.id === lvl.id);
                                            return (
                                                <button
                                                    key={lvl.id}
                                                    onClick={() => toggleLevel(index, lvl)}
                                                    className={`px-4 py-2 rounded-md text-[14px] transition-colors flex items-center justify-center gap-[6px] h-[38px]
                                                        ${isActive
                                                            ? 'bg-primary/80 text-white hover:bg-primary'
                                                            : 'bg-[#e8ebea] hover:bg-[#d6d9d8]'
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

                                    {/* Ligne 3 : Tarif par niveau sélectionné */}
                                    {subjectItem.levels.length > 0 && (
                                        <div className="flex flex-col gap-2 pt-2 border-t border-base-200">
                                            <span className="text-sm font-medium text-accent">Tarif par niveau (€/h)</span>
                                            <div className="flex flex-wrap gap-3">
                                                {subjectItem.levels.map(activeLvl => (
                                                    <div key={activeLvl.id} className="flex items-center gap-2 bg-primary/5 border border-primary/20 rounded-lg px-3 py-2">
                                                        <span className="text-sm font-medium text-primary whitespace-nowrap">{activeLvl.name}</span>
                                                        <div className="relative flex items-center">
                                                            <input
                                                                type="number"
                                                                min="1"
                                                                step="0.5"
                                                                placeholder="0"
                                                                value={activeLvl.price}
                                                                ref={(el) => { priceRefs.current[`${index}-${activeLvl.id}`] = el; }}
                                                                onChange={(e) => handleLevelPriceChange(index, activeLvl.id, e.target.value)}
                                                                onKeyDown={(e) => handlePriceKeyDown(e, index, activeLvl.id)}
                                                                className="input input-bordered input-sm w-20 text-[14px] border-accent focus:outline-primary rounded-md pr-7"
                                                            />
                                                            <span className="absolute right-2 text-accent text-xs pointer-events-none">€/h</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}

                            <div>
                                <button
                                    onClick={addSubjectRow}
                                    className="text-primary font-medium hover:underline flex items-center gap-2 mt-2 px-2"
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
                        <button onClick={onPrevious} className="btn btn-outline rounded-md" disabled={submitting}>
                            Retour
                        </button>
                        <button onClick={handleNextStep} className={`btn text-white btn-primary px-8 rounded-md ${!profile.description || profile.description.trim() === '' || profile.subjects.filter(
                            sub => sub.subject_id !== '' && sub.levels.length > 0
                        ).length === 0 ? "opacity-50 cursor-not-allowed" : ""}  ${submitting ? "opacity-50 cursor-not-allowed" : ""}`}>
                            {submitting ? <span className="loading loading-spinner"></span> : "Suivant"}
                        </button>
                    </div>
            </div>
        </div>
    );
}
