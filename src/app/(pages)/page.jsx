"use client";

import * as content from "content/home.js";
import Header from "@/components/Header";
import Hero from "@/components/home/Hero";
import ProfessorCard from "@/components/ui/ProfessorCard";
import { SECTION_PROF_TITLE } from "@/content/home.js";
import Fonctionnement from "@/components/home/HowItWorks";
import WhyUs from "@/components/home/WhyUs";
import HowItWorks from "@/components/home/HowItWorks";
import ParentReviews from "@/components/home/ParentReviews";

export default function Accueil() {
    return (
        <div className="w-full mx-auto px-6 space-y-8 mt-16 rounded-2xl">
            <Hero />

            <h2 className="justify-center section-title animate-fade-in-up">{SECTION_PROF_TITLE}</h2>
            <div className="flex gap-8 mb-16 scroll-smooth overflow-x-scroll no-scrollbar animate-fade-in-up delay-200">
                <ProfessorCard expand={false} />
                <ProfessorCard />
                <ProfessorCard />
                <ProfessorCard />
            </div>

            <HowItWorks />
            <ParentReviews /> 
            <WhyUs />



        </div>
    );
}

