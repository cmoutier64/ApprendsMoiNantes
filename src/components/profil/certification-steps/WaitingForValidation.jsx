export default function WaitingForValidation() {
    return (
        <div className="">
            <div className="mx-auto py-8 animate-fade-in">

                <h3 className="text-xl text-center font-bold mb-6">
                    <i className="fa-solid fa-hourglass-half mr-2"></i>Profil en cours d'examen
                </h3>

                <div className="text-center italic text-lg">
                    Nous avons bien reçu votre dossier et nous vous remercions de l'intérêt que vous portez à notre plateforme. 
                    <br /> Notre équipe est en train d'examiner attentivement votre profil et les documents que vous avez fournis. 
                    <br /> Vous recevrez un email dans les plus brefs délais pour vous informer de l'avancement de votre dossier.
                </div>
            </div>
        </div>
    );
}