"use client"

import SearchBar from "@/components/home/SearchBar";
import Title from "@/components/Title";
import ProfessorCard from "@/components/ui/ProfessorCard";
import { userService } from "@/services/UserService";
import { profileService } from "@/services/ProfileService";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function SearchPage(){
    const searchParams = useSearchParams();
    const didFetch = useRef(false);
    const [loading, setLoading] = useState(false)

 
    const initialFilters = {
        level: searchParams.get("level") ?? "",
        subject: searchParams.get("subject") ?? "",
        city: searchParams.get("city") ?? "",
    };

    const [professorList, setProfessorList] = useState([]);
    const [filteredProfessorList, setFilteredProfessorList] = useState([]);
    const [filters, setFilters] = useState(initialFilters)

    const loadProfessorList = async () => {
        setLoading(true)
        const professors = await profileService.fetchAllProfessors();

        if (professors) {
            const fullProfessors = await Promise.all(
                professors.map(async ({ id, firstname, lastname, email }) => {
                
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

                return {
                    id,
                    firstname,
                    lastname,
                    email,
                    ...cleanInfos,
                    subjects,
                };
                })
            );

            setProfessorList(fullProfessors);
            setFilteredProfessorList(fullProfessors);

           
        }
        setLoading(false)
    };

    useEffect (()=> {
        if (didFetch.current) return;
        didFetch.current = true;
        
        loadProfessorList();
    },[]);

    useEffect (()=> {
        if(filters.level || filters.subject || filters.city)
            handleFindProfessor();
    },[professorList]);
    

    const handleFindProfessor = () => {
        let temp = [...professorList];

        // filtre niveau 
        if (filters.level) {
            const levelToCheck = filters.level;

            if (filters.subject) {
                // vérif niveau par matière
                temp = temp.filter(prof =>
                    prof.subjects?.[filters.subject]?.includes(levelToCheck)
                );
            } else {
                // vérif niveau pour toutes les matières
                temp = temp.filter(prof =>
                    Object.values(prof.subjects || {}).some(levels =>
                        levels.includes(levelToCheck)
                    )
                );
            }
        }

        // filtre matière
        if (filters.subject && !filters.level) {
            temp = temp.filter(prof => prof.subjects?.[filters.subject]);
        }

        // filtre ville
        if (filters.city) {
            temp = temp.filter(prof =>
                prof.city?.toLowerCase().includes(filters.city.toLowerCase())
            );
        }

        setFilteredProfessorList(temp);
    };
    
    return (<div className="flex flex-col w-full p-18">
        <Title>Recherche</Title>
        <SearchBar filters={filters} onFiltersChange={setFilters} onValidate={handleFindProfessor}/>
        <div className={`flex flex-wrap ${!filteredProfessorList.length && 'justify-center'} gap-x-3 gap-y-10 mt-8`}>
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