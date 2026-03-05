"use client"

import InputField from "../InputField";
import SelectField from "../SelectField";
import { useEffect, useState } from "react";
import { subjectService } from "@/services/SubjectService";
import { levelService } from "@/services/LevelService";

export default function SearchBar({filters, onFiltersChange, onValidate}) {
    const [subjectOptions, setSubjectOptions] = useState([]);
    const [levelOptions, setLevelOptions] = useState([]);
    
    const loadSubjectOptions = async () => {
        const data = await subjectService.fetchAllSubjects();
        if (data) setSubjectOptions(data)
        console.log(data)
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
            className="flex items-center gap-4 w-full mt-8" 
            onSubmit={(e) => {
                e.preventDefault()
                onValidate()
            }}
        >
            <SelectField 
                containerClassName="flex-1"
                placeholder="un niveau"
                options={levelOptions.map(o => o.name)}
                value={filters.level}
                onChange={(e) =>
                    onFiltersChange({
                        ...filters,
                        level: e.target.value
                    })
                }
            />
            <SelectField 
                containerClassName="flex-1"
                placeholder="une matière"
                options={subjectOptions.map(o => o.name )}
                value={filters.subject}
                onChange={(e) =>
                    onFiltersChange({
                        ...filters,
                        subject: e.target.value
                    })
                }
            />
            <InputField 
                placeholder="Ville"
                value={filters.city}
                onChange={(e) =>
                    onFiltersChange({
                        ...filters,
                        city: e.target.value
                    })
                }
            />
            <button className="btn btn-primary btn-lg" >
                <div className="text-center justify-center text-white font-bold font-['Poppins']">Trouver votre professeur</div>
            </button>
        </form>
    );
}
