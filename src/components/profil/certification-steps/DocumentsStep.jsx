import React, { useState, useEffect} from 'react';
import toast from 'react-hot-toast';
import FileUploader from '@/components/FileUploader';
import { useAuthUser } from '@/components/providers/userProvider';

export default function DocumentsStep({ onNext, onPrevious, validationData }) {
    const authUser = useAuthUser();
    const [identityUploaded, setIdentityUploaded] = useState(false);
    const [diplomaUploaded, setDiplomaUploaded] = useState(false);

    const handleNextStep = async () => {
        if (identityUploaded && diplomaUploaded) {
            onNext();
        } else {
            toast.error("Veuillez télécharger les documents nécessaires");
        }
    }  

    
    console.log(validationData)

    useEffect(() => {
        if (validationData?.identity_card_url) {
            setIdentityUploaded(true);
        }
        if (validationData?.diploma_url) {
            setDiplomaUploaded(true);
        }
    }, [validationData]);


    return (
        <div className="w-full mx-auto animate-fade-in">
            <h3 className="text-xl text-center font-bold">
                Étape 4 : Justificatifs
            </h3>

            <div className="bg-white p-6">
                <p className="text-accent mb-6 font-medium text-center">
                    Pour valider votre compte en tant que professeur, nous avons besoin de certains documents justificatifs.
                </p>

                <div className="flex flex-col gap-6">

                    <FileUploader 
                        statusprops={validationData?.identity_card_url ? "success" : "idle"}
                        label="Pièce d'identité (Recto / Verso)"
                        profileId={authUser?.profile_id}
                        documentType="identity"
                        onUploadSuccess={(path) => {
                            if (path) {
                                setIdentityUploaded(true);
                            } else {
                                setIdentityUploaded(false);
                            }
                        }}
                    />

                    <FileUploader
                        label="Diplôme"
                        statusprops={validationData?.diploma_url ? "success" : "idle"}
                        profileId={authUser?.profile_id}
                        documentType="diploma"
                        onUploadSuccess={(path) => {
                            if (path) {
                                setDiplomaUploaded(true);
                            } else {
                                setDiplomaUploaded(false);
                            }
                        }}
                    />

                </div>

                <div className="flex justify-between mt-10 pt-4 border-t border-base-200">
                    <button onClick={onPrevious} className="btn btn-outline text-slate-600">
                        Retour
                    </button>
                    <button onClick={handleNextStep} className={`btn text-white btn-primary px-8 ${identityUploaded && diplomaUploaded ? "" : "opacity-50 cursor-not-allowed"}`}>
                        Suivant
                    </button>
                </div>
            </div>
        </div>
    );
}
