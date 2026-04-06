"use client"
import { useState, useEffect } from "react";
import toast from 'react-hot-toast';
import ValidationStepper from "@/components/profil/ValidationStepper";
import PersonalInfoStep from "@/components/profil/certification-steps/PersonalInfoStep";
import DocumentsStep from "@/components/profil/certification-steps/DocumentsStep";
import VerificationStep from "@/components/profil/certification-steps/VerificationStep";
import MailConfirmationStep from "@/components/profil/certification-steps/MailConfirmationStep";
import TeacherProfileStep from "@/components/profil/certification-steps/TeacherProfileStep";
import WaitingForValidation from "@/components/profil/certification-steps/WaitingForValidation";

import { useAuthUser } from "@/components/providers/userProvider";
import { validationService } from "@/services/ValidationService";
import { userService } from "@/services/UserService";
import MenuTitleLine from "@/components/MenuTitleLine";

export default function Certification() {
    const authUser = useAuthUser();
    const [currentStep, setCurrentStep] = useState(1);
    const [profileId, setProfileId] = useState(null);
    const [loading, setLoading] = useState(true); 
    const [validationData, setValidationData] = useState(null);
    

    useEffect(() => {
        const fetchValidationStep = async () => {
            try {
                let currentProfileId = authUser?.profile_id;

                // Si le profileId n'est pas dans le token, on le recherche
                if (!currentProfileId && authUser?.id) {
                    const profiles = await userService.fetchProfilesByParentId(authUser.id);
                    if (profiles && profiles.length > 0) {
                        const profProfile = profiles.find(p => p.role === 'PROFESSOR') || profiles[0];
                        currentProfileId = profProfile.id;
                    }
                }

                if (currentProfileId) {
                    setProfileId(currentProfileId);
                    const validation = await validationService.getValidationByProfileId(currentProfileId);
                    if (validation?.status === "VALIDE") {
                        window.location.href = "/dashboard";
                        return;
                    }
                    if (validation && validation.step) {
                        setCurrentStep(validation.step);
                        setValidationData(validation);
                    }
                }
            } catch (error) {
                console.error("Error fetching validation:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchValidationStep();
    }, [authUser]);

    const handleNext = async () => {
        const nextStep = Math.min(5, currentStep + 1);
        setCurrentStep(nextStep);
        if (profileId) {
            try {
                await validationService.updateStep(profileId, nextStep);
            } catch (error) {
                console.error("Erreur lors de la mise à jour de l'étape", error);
            }
        }
    };

    const handlePrevious = async () => {
        const prevStep = Math.max(1, currentStep - 1);
        setCurrentStep(prevStep);
        if (profileId) {
            try {
                await validationService.updateStep(profileId, prevStep);
            } catch (error) {
                console.error("Erreur lors de la mise à jour de l'étape", error);
            }
        }
    };

    const handleSubmit = async () => {
        toast.success("Profil soumis avec succès !");

        if (profileId) {
            try {
                await validationService.updateStatus(profileId, "EN_ATTENTE_DE_VALIDATION");
            } catch (error) {
                console.error("Erreur lors de la soumission de la validation", error);
            }
        }

        setTimeout(() => {
            window.location.href = "/dashboard";
        }, 1500)
    }

    const renderStep = () => {
        if (loading) {
            return <div className="w-full flex justify-center items-center py-20 min-h-[400px]"><span className="loading loading-spinner w-[50px] text-[#F48B29]"></span></div>;
        }

        // Si le statut est en attente, afficher WaitingForValidation directement
        if (validationData?.status === "EN_ATTENTE_DE_VALIDATION") {
            return <WaitingForValidation />;
        }

        switch (currentStep) {
            case 1:
                return <MailConfirmationStep onNext={handleNext} onPrevious={handlePrevious} />;
            case 2:
                return <PersonalInfoStep onNext={handleNext} onPrevious={handlePrevious} />;
            case 3:
                return <TeacherProfileStep onNext={handleNext} onPrevious={handlePrevious} />;
            case 4:
                return <DocumentsStep onNext={handleNext} onPrevious={handlePrevious} validationData={validationData} />;
            case 5:
                return <VerificationStep onPrevious={handlePrevious} onSubmit={handleSubmit} />;
            default:
                return <MailConfirmationStep onNext={handleNext} onPrevious={handlePrevious} />;
        }
    }

    return (
       <>
            <MenuTitleLine> Certification </MenuTitleLine>
            <ValidationStepper currentStep={currentStep} validationStatus={validationData?.status} />

            <div className="w-full px-4 md:px-10 flex-1 flex items-start justify-center">
                {renderStep()}
            </div>

        </>
    );
}