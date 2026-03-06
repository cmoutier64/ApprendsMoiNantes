export default function MailConfirmationStep({ onNext, onPrevious }) {
    return (
        <div className="w-full mx-auto animate-fade-in">
            <h3 className="text-xl text-center font-bold mb-6 text-slate-800">
                Étape 1 : Confirmation email
            </h3>

            <div className="bg-white p-6 md:p-10 rounded-xl">
                <p className="text-slate-600 mb-6 text-center">
                    Veuillez confirmer votre adresse email en cliquant sur le lien qui vous a été envoyé par email.
                </p>

                <div className="flex justify-between w-full mt-8 pt-4 border-t border-base-200">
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