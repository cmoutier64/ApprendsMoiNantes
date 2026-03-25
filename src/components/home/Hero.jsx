"use client"
import Image from "next/image";
import SearchBar from "./SearchBar";
import Title from "../Title";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Hero() {
    const [filters, setFilters] = useState({
        level: [],
        subject: [],
        city: ""
    });

    const router = useRouter();

    const handleSearch = () => {
        const params = new URLSearchParams();

        if (filters.level && filters.level.length > 0) params.set("level", filters.level.join(","));
        if (filters.subject && filters.subject.length > 0) params.set("subject", filters.subject.join(","));
        if (filters.city) params.set("city", filters.city);

        router.push(`/search?${params.toString()}`);
    };
    return (
        <section className="w-full min-h-[500px] md:min-h-[500px] rounded-4xl p-6
            bg-[#FFE2C6] flex justify-center items-center flex-col mb-16">

            <div className="relative inline-flex items-center mb-4">
                <Title >
                    <span className="text-4xl font-bold tracking-tighter">Trouvez le professeur idéal pour vos enfants, à domicile ou en visio </span>
                </Title>
            </div>
            <div className="text-center font-light justify-center text-slate-800 text-3xl italic mb-8">Des cours particuliers personnalisés, 100% sécurisés et éligibles à la réduction d’impôts</div>
            <SearchBar filters={filters} onFiltersChange={setFilters} onValidate={handleSearch} />

        </section>
    );
}