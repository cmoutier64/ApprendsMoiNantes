"use client";

import * as content from "content/home.js";
import Header from "@/components/Header";
import Hero from "@/components/home/Hero";
import ProfessorCard from "@/components/ui/ProfessorCard";
import { SECTION_PROF_TITLE } from "@/content/home.js";

export default function Accueil() {
    return (
        <div className="w-full mx-auto px-6 space-y-8 mt-16 rounded-2xl">
            <Hero />

            <h2 className="justify-center text-slate-800 text-3xl font-bold animate-fade-in-up">{SECTION_PROF_TITLE}</h2>
            <div className="flex gap-8 mb-32 scroll-smooth overflow-x-scroll no-scrollbar animate-fade-in-up delay-200">
                <ProfessorCard />
                <ProfessorCard />
                <ProfessorCard />
                <ProfessorCard />

            </div>
        </div>
    );
}

