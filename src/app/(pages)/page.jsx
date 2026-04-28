"use client";

import * as content from "content/home.js";
import Header from "@/components/Header";
import Hero from "@/components/home/Hero";
import ProfessorCard from "@/components/ui/ProfessorCard";
import Fonctionnement from "@/components/home/HowItWorks";
import WhyUs from "@/components/home/WhyUs";
import HowItWorks from "@/components/home/HowItWorks";
import ParentReviews from "@/components/home/ParentReviews";
import { useEffect, useState } from "react";
import { profileService } from "@/services/ProfileService";
import { userService } from "@/services/UserService";
import { reviewService } from "@/services/ReviewService";
import Footer from "@/components/Footer";



export default function Accueil() {

    const [professors, setProfessors] = useState([]);
    useEffect(() => {
    async function fetchData() {
    // You can await here
    const response = await profileService.fetchAllCertifiedProfessors();
    console.log(response);

    if (response) {
        const fullProfessors = await Promise.all(
            response.map(async ({ id, firstname, lastname, email, is_certified, profile_pic, teaching_city }) => {
            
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
            }) // fermeture propre de map
        ); // fermeture claire de Promise.all
        
        setProfessors(fullProfessors);
    }
  }

  fetchData();
}, []); // tableau de dépendances vide pour empêcher la boucle infinie

    return (
        <div className="flex flex-col w-full h-full">
            <div className="w-full mx-auto px-6 space-y-8 mt-16 rounded-2xl">
                <Hero />

            <h2 className="justify-center section-title animate-fade-in-up">+ de {Math.max(2, professors.length)} professeurs certifiés par nos soins</h2>
            <div className="w-full overflow-hidden mb-16 animate-fade-in-up delay-200">
                <div className="flex gap-8 animate-scroll">
                    {/* Premier groupe de cartes */}
                    {professors.map((prof, index) => (
                        <ProfessorCard allowExpand={false} expandParam={false} key={`prof-${prof.id}-${index}`} professor={prof} />
                    ))}

                    {/* Groupe dupliqué pour le défilement continu */}
                    {professors.map((prof, index) => (
                        <ProfessorCard allowExpand={false} expandParam={false} key={`prof-dup-${prof.id}-${index}`} professor={prof} />
                    ))}
                </div>
            </div>

            <HowItWorks />
            <ParentReviews />
            <WhyUs />

            </div>
            
            <Footer />
        </div>
    );
}

