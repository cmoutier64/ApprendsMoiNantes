export default function WhyUs() {
    return (
        <section className="w-full mx-auto px-6 space-y-8 pt-8 rounded-2xl">
            <div data-aos="fade-down" className="w-full mx-auto px-12 space-y-8 pt-8 rounded-2xl pt-5 pb-8 bg-radial from-zinc-100 to-stone-200 rounded-3xl inline-flex flex-col justify-start items-center gap-14">
                <h2 className="section-title justify-center animate-fade-in-up text-center mb-10">Pourquoi nous choisir ?</h2>

                <div className="flex flex-wrap justify-center items-center gap-14 px-14">
                    <div className="text-3xl">
                        <p className="text-center">🔒</p>
                        <p className="text-center">Sécurité et encadrement légale (contrats)</p></div>

                    <div className="text-3xl">
                        <p className="text-center">🧾</p>
                        <p className="text-center">Réduction fiscale jusqu’à 50%</p></div>

                    <div className="text-3xl">
                        <p className="text-center">💳</p>
                        <p className="text-center">Paiement sécurisé</p></div>

                    <div className="text-3xl">
                        <p className="text-center">🎓</p>
                        <p className="text-center">Professeurs vérifiés</p></div>

                    <div className="text-3xl">
                        <p className="text-center">📄</p>
                        <p className="text-center">Facture fournie automatiquement</p></div>
                </div>
                <button className="btn btn-primary btn-lg shadow-md hover:opacity-90 transition transform hover:scale-105" >
                    <div className="text-center justify-center text-white font-bold font-['Poppins']">Trouver votre professeur</div>
                </button>

            </div>
        </section>

    )
}