import React, { useState } from 'react';

export default function DocumentsStep({ onNext, onPrevious }) {
    const [fileUploaded, setFileUploaded] = useState(false);

    // Simulation de file upload
    const handleFileUpload = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setFileUploaded(true);
        }
    }

    return (
        <div className="w-full max-w-2xl mx-auto py-8 animate-fade-in">
            <h3 className="text-xl text-center font-bold mb-6 text-slate-800">
                Étape 4 : Justificatifs
            </h3>

            <div className="bg-white p-6 rounded-xl border border-base-200 shadow-sm">
                <p className="text-slate-600 mb-6 font-medium">
                    Pour valider votre compte en tant que professeur, nous avons besoin de certains documents justificatifs.
                </p>

                <div className="flex flex-col gap-6">
                    {/* Zone de téléchargement simulée */}
                    <div className="flex flex-col gap-2">
                        <label className="font-semibold text-slate-700">Pièce d'identité (Recto / Verso)</label>
                        <div className={`w-full border-2 border-dashed ${fileUploaded ? 'border-success bg-success/5' : 'border-slate-300 hover:border-primary'} rounded-xl p-8 text-center transition-colors cursor-pointer relative`}>

                            <input
                                type="file"
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                onChange={handleFileUpload}
                                accept="image/png, image/jpeg, application/pdf"
                            />

                            {!fileUploaded ? (
                                <div className="flex flex-col items-center gap-3">
                                    <div className="p-3 bg-slate-100 rounded-full text-slate-500">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                        </svg>
                                    </div>
                                    <div className="text-slate-600">
                                        <span className="text-primary font-semibold">Cliquez pour ajouter un fichier</span> ou glissez le ici
                                    </div>
                                    <p className="text-xs text-slate-400">PDF, PNG, JPG (max 5MB)</p>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-3 text-success">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="font-semibold">Document prêt à l'envoi !</span>
                                    <button className="text-sm underline text-slate-500 hover:text-slate-800" onClick={(e) => { e.preventDefault(); setFileUploaded(false); }}>
                                        Changer de fichier
                                    </button>
                                </div>
                            )}

                        </div>
                    </div>


                    <div className="flex flex-col gap-2">
                        <label className="font-semibold text-slate-700">Justificatif de domicile (moins de 3 mois)</label>
                        <input type="file" className="file-input file-input-bordered w-full max-w-xs" />
                    </div>

                </div>

                <div className="flex justify-between mt-10 pt-4 border-t border-base-200">
                    <button onClick={onPrevious} className="btn btn-outline text-slate-600">
                        Retour
                    </button>
                    <button onClick={onNext} className="btn text-white btn-primary px-8">
                        Suivant
                    </button>
                </div>
            </div>
        </div>
    );
}
