"use client"

import InputField from "../InputField";
import { LEVELS_OPTIONS, SUBJECTS_OPTIONS, CITY_OPTIONS } from "@/utils/const";
import SelectField from "../SelectField";

export default function SearchBar() {
    return (
        <div className="flex items-center gap-4 w-full mt-16">
            <SelectField containerClassName="flex-1" placeholder="Niveau" options={LEVELS_OPTIONS} />
            <SelectField containerClassName="flex-1" placeholder="Matière" options={SUBJECTS_OPTIONS} />
            <SelectField containerClassName="flex-1" placeholder="Ville" options={CITY_OPTIONS} />
            <button className="btn btn-primary btn-lg">
                <div className="text-center justify-center text-white font-bold font-['Poppins']">Trouver votre professeur</div>
            </button>
        </div>
    );
}
