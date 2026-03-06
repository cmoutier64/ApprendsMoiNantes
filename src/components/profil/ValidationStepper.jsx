import React from 'react';

export default function ValidationStepper({ currentStep = 1 }) {
    const steps = [
        "Confirmation de votre email",
        "Informations personnelles",
        "Profil professeur",
        "Justificatifs",
        "Vérification"
    ];

    return (
        <div className="w-full max-w-4xl mx-auto py-10 px-0">
            <h2 className="text-xl md:text-2xl font-bold text-center text-slate-700 mb-16">
                Plus que quelques étapes pour valider ton compte  et commencer à enseigner !
            </h2>

            <div className="relative w-full flex justify-between items-start mt-10">
                {/* SVG Curves Background */}
                <div className="absolute left-[10%] right-[10%] top-5 md:top-6 h-10 md:h-12 -z-0 mt-[-30px] md:mt-[-40px]">
                    <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 40">
                        {/* Static Dashed Curve 1 */}
                        <path d="M 0,40 Q 12.5,0 25,40" fill="none" stroke="#D1D5DB" strokeWidth="2" strokeDasharray="6,4" vectorEffect="non-scaling-stroke" />
                        {/* Static Dashed Curve 2 */}
                        <path d="M 25,40 Q 37.5,0 50,40" fill="none" stroke="#D1D5DB" strokeWidth="2" strokeDasharray="6,4" vectorEffect="non-scaling-stroke" />
                        {/* Static Dashed Curve 3 */}
                        <path d="M 50,40 Q 62.5,0 75,40" fill="none" stroke="#D1D5DB" strokeWidth="2" strokeDasharray="6,4" vectorEffect="non-scaling-stroke" />
                        {/* Static Dashed Curve 4 */}
                        <path d="M 75,40 Q 87.5,0 100,40" fill="none" stroke="#D1D5DB" strokeWidth="2" strokeDasharray="6,4" vectorEffect="non-scaling-stroke" />

                        {/* Animated/Solid Line 1 */}
                        <path d="M 0,40 Q 12.5,0 25,40" fill="none" stroke="#F97316" strokeWidth="2" vectorEffect="non-scaling-stroke"
                            className={`transition-all duration-700 ease-in-out ${currentStep > 1 ? 'opacity-100' : 'opacity-0'}`} />
                        {/* Animated/Solid Line 2 */}
                        <path d="M 25,40 Q 37.5,0 50,40" fill="none" stroke="#F97316" strokeWidth="2" vectorEffect="non-scaling-stroke"
                            className={`transition-all duration-700 ease-in-out ${currentStep > 2 ? 'opacity-100' : 'opacity-0'}`} />
                        {/* Animated/Solid Line 3 */}
                        <path d="M 50,40 Q 62.5,0 75,40" fill="none" stroke="#F97316" strokeWidth="2" vectorEffect="non-scaling-stroke"
                            className={`transition-all duration-700 ease-in-out ${currentStep > 3 ? 'opacity-100' : 'opacity-0'}`} />
                        {/* Animated/Solid Line 4 */}
                        <path d="M 75,40 Q 87.5,0 100,40" fill="none" stroke="#F97316" strokeWidth="2" vectorEffect="non-scaling-stroke"
                            className={`transition-all duration-700 ease-in-out ${currentStep > 4 ? 'opacity-100' : 'opacity-0'}`} />
                    </svg>
                </div>

                {/* Steps Nodes */}
                {steps.map((step, index) => {
                    const isActive = index < currentStep;

                    return (
                        <div key={index} className="flex flex-col items-center w-1/5 relative z-10">
                            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-colors duration-500 shadow-sm border-[4px] border-base-100
                                ${isActive ? 'bg-orange-500 text-white' : 'bg-orange-200 text-white'}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <span className="mt-3 text-[10px] md:text-sm font-medium text-center text-slate-600 px-1 leading-tight">
                                {step}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
