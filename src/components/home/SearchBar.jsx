"use client"

import InputField from "../InputField";
import MultiSelectField from "../MultiSelectField";
import CityAutocomplete from "../CityAutocomplete";
import { useEffect, useState } from "react";
import { subjectService } from "@/services/SubjectService";
import { levelService } from "@/services/LevelService";

export default function SearchBar({filters, onFiltersChange, onValidate}) {
    const [subjectOptions, setSubjectOptions] = useState([]);
    const [levelOptions, setLevelOptions] = useState([]);
    
    const loadSubjectOptions = async () => {
        const data = await subjectService.fetchAllSubjects();
        if (data) setSubjectOptions(data)
    };

    const loadLevelOptions = async () => {
        const data = await levelService.fetchAllLevels();
        if (data) {
            setLevelOptions(data)
        }
    };

    useEffect (()=> {
        loadSubjectOptions();
        loadLevelOptions();
    },[]);

    return (
        <form 
            className="flex items-start gap-4 w-full mt-8" 
            onSubmit={(e) => {
                e.preventDefault()
                onValidate()
            }}
        >
            <MultiSelectField 
                containerClassName="flex-1"
                placeholder="un niveau"
                options={levelOptions.map(o => o.name)}
                values={Array.isArray(filters.level) ? filters.level : (filters.level ? [filters.level] : [])}
                onChange={(selectedLevels) =>
                    onFiltersChange({
                        ...filters,
                        level: selectedLevels
                    })
                }
            />
            <MultiSelectField 
                containerClassName="flex-1"
                placeholder="une matière"
                options={subjectOptions.map(o => o.name )}
                values={Array.isArray(filters.subject) ? filters.subject : (filters.subject ? [filters.subject] : [])}
                onChange={(selectedSubjects) =>
                    onFiltersChange({
                        ...filters,
                        subject: selectedSubjects
                    })
                }
            />
            <div className="flex-1">
                <CityAutocomplete 
                    placeholder="Ville"
                    label=""
                    value={filters.city}
                    onChange={(e) =>
                        onFiltersChange({
                            ...filters,
                            city: e.target.value
                        })
                    }
                    onSelect={(selected) =>
                        onFiltersChange({
                            ...filters,
                            city: selected.city
                        })
                    }
                />
            </div>
            <button className="btn btn-primary btn-lg shadow-md hover:opacity-90 transition transform hover:scale-105" >
                <div className="text-center justify-center text-white font-bold font-['Poppins']">Trouver votre professeur</div>
            </button>
        </form>
    );
}
