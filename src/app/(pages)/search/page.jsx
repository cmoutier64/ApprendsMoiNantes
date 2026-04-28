"use client"

import SearchBar from "@/components/home/SearchBar";
import Title from "@/components/Title";
import ProfessorCard from "@/components/ui/ProfessorCard";
import { userService } from "@/services/UserService";
import { profileService } from "@/services/ProfileService";
import { reviewService } from "@/services/ReviewService";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function SearchPage(){
    const searchParams = useSearchParams();
    const didFetch = useRef(false);
    const [loading, setLoading] = useState(false)

 
    const initialFilters = {
        level: searchParams.get("level") ? searchParams.get("level").split(",") : [],
        subject: searchParams.get("subject") ? searchParams.get("subject").split(",") : [],
        city: searchParams.get("city") ?? "",
    };

    const [professorList, setProfessorList] = useState([]);
    const [filteredProfessorList, setFilteredProfessorList] = useState([]);
    const [filters, setFilters] = useState(initialFilters)

    const loadProfessorList = async () => {
        setLoading(true)
        const professors = await profileService.fetchAllCertifiedProfessors();

        if (professors) {
            const fullProfessors = await Promise.all(
                professors.map(async ({ id, firstname, lastname, email, is_certified, profile_pic }) => {
                
                const infos = await userService.fetchUserInfosById(id);
                const { user_id, ...cleanInfos } = infos ?? {};

                const profSubjects = await profileService.fetchProfessorSubjectsById(id);
                const subjects = {};

                profSubjects?.forEach(({ name, level }) => {
                    if (!subjects[name]) {
                    subjects[name] = [];
                    }
                    subjects[name].push(level);
                });

                // Récupérer la ville d'enseignement depuis le profil
                const profData = await profileService.fetchProfileById(id);
                console.log(profData);
                const teaching_city = profData?.teaching_city || null;

                const reviews = await reviewService.fetchProfessorReviewsById(id);

                return {
                    id,
                    firstname,
                    lastname,
                    email,
                    is_certified,
                    profile_pic,
                    teaching_city,
                    ...cleanInfos,
                    subjects,
                    reviews,
                };
                })
            );

            setProfessorList(fullProfessors);
            setFilteredProfessorList(fullProfessors);

           
        }
        setLoading(false)
        console.log(professors)
    };

    useEffect (()=> {
        if (didFetch.current) return;
        didFetch.current = true;
        
        loadProfessorList();
    },[]);

    useEffect (()=> {
        if(filters.level?.length > 0 || filters.subject?.length > 0 || filters.city)
            handleFindProfessor();
    },[professorList]);
    

    const handleFindProfessor = () => {
        let temp = [...professorList];

        const levels = Array.isArray(filters.level) ? filters.level : (filters.level ? [filters.level] : []);
        const subjects = Array.isArray(filters.subject) ? filters.subject : (filters.subject ? [filters.subject] : []);

        if (levels.length > 0) {
            if (subjects.length > 0) {
                // Pour chaque professeur, on vérifie qu'il enseigne TOUTES les matières sélectionnées
                // et ce, pour TOUS les niveaux sélectionnés.
                temp = temp.filter(prof =>
                    subjects.every(sub =>
                        prof.subjects?.[sub] && levels.every(lvl => prof.subjects[sub].includes(lvl))
                    )
                );
            } else {
                // S'il y a un filtre niveau mais pas de matière: on vérifie 
                // que le prof enseigne bien TOUS les niveaux sélectionnés (peu importe la matière)
                temp = temp.filter(prof =>
                    levels.every(lvl =>
                        Object.values(prof.subjects || {}).some(profLevels => profLevels.includes(lvl))
                    )
                );
            }
        } else if (subjects.length > 0) {
            // S'il y a seulement des filtres matières : le prof doit enseigner TOUTES les matières
            temp = temp.filter(prof => subjects.every(sub => prof.subjects?.[sub]));
        }

        // filtre ville d'enseignement
        if (filters.city) {
            temp = temp.filter(prof =>
                prof.teaching_city?.toLowerCase().includes(filters.city.toLowerCase())
            );
        }

        setFilteredProfessorList(temp);
    };
    
    return (<div className="flex flex-col w-full p-18">
        <Title>Recherche</Title>
        <SearchBar filters={filters} onFiltersChange={setFilters} onValidate={handleFindProfessor}/>
        <div className={(!filteredProfessorList.length && !loading) ? "flex justify-center mt-13" : "grid grid-cols-3 gap-x-3 gap-y-10 mt-8"}>
            {loading ? 
                Array.from({ length: 6 }).map((_, i) => (
                    <ProfessorCard key={i} skeleton/>
                ))
            : !filteredProfessorList.length ?
                <p className="text-center text-neutral mt-5">
                    Aucun professeur ne correspond à votre recherche
                </p>
            :
                filteredProfessorList.map((prof) => (
                    <ProfessorCard key={prof.id} professor={prof} />
                ))
            }
        </div>
        
    </div>)
}