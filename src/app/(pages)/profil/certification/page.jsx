"use client"
import { useState } from "react";
import ValidationStepper from "@/components/profil/ValidationStepper";
import Title from "@/components/Title";

export default function Certification() {
    // For testing/demonstration purposes
    const [currentStep, setCurrentStep] = useState(1);

    return (
        <div className="w-full h-full p-4 md:p-8 bg-base-100 rounded-xl shadow-sm border border-base-200">
            <ValidationStepper currentStep={currentStep} />

            {/* Simulation Controls (To be removed when integrated with real data/forms) */}
            <div className="flex justify-center gap-4 mt-16 border-t pt-8">
                <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                    disabled={currentStep === 1}
                >
                    Étape précédente
                </button>
                <div className="text-sm self-center font-medium">Étape {currentStep} sur 4</div>
                <button
                    className="btn btn-primary btn-sm"
                    onClick={() => setCurrentStep(Math.min(4, currentStep + 1))}
                    disabled={currentStep === 4}
                >
                    Étape suivante
                </button>
            </div>
        </div>
    );
}