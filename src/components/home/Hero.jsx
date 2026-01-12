"use client"
import Image from "next/image";
import SearchBar from "./SearchBar";
import Title from "../Title";

export default function Hero() {
    return (
        <section className="w-full min-h-[350px] md:min-h-[400px] rounded-4xl p-6
            bg-[#FFE2C6] flex justify-center items-center flex-col ">

            <div className="relative inline-flex items-center mb-4">
                <Title >
                    <span className="text-4xl font-bold tracking-tighter">Trouvez le professeur idéal pour vos enfants, à domicile ou en visio </span>
                </Title>
            </div>
            <div className="text-center font-light justify-center text-slate-800 text-2xl italic mb-8">Des cours particuliers personnalisés, 100% sécurisés et éligibles à la réduction d’impôts</div>
            <SearchBar />

        </section>
    );
}