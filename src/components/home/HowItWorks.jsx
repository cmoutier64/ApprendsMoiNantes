export default function HowItWorks() {

  const steps = [
    {
      id: 1,
      title: "Recherchez un professeur : filtrez par matière, niveau et lieu",
      description: "Toutes les identités de nos professeurs ainsi que leurs qualifications sont rigoureusement vérifiées par nos soins.",
      bgColor: "bg-red-50", // Couleur de fond (style image 1)
      numberColor: "bg-red-700",
      aos: "fade-up",
      imgContent: <img src="/diego_professor.svg" alt="image professor" />
    },
    {
      id: 2,
      title: "Réservez votre créneau en quelques clics",
      description: "Échangez directement via notre messagerie sécurisée et convenez d'un rendez-vous qui vous arrange.",
      bgColor: "bg-blue-50", // Couleur de fond (style image 2)
      numberColor: "bg-blue-600",
      aos: "fade-up",
      imgContent: null
    },

    {
      id: 3,
      title: "Payez en ligne en toute sécurité",
      description: "paiement sécurisé, contrat encadré et réduction fiscale automatique.",
      bgColor: "bg-green-50", // Couleur de fond (style image 2)
      numberColor: "bg-green-600",
      aos: "fade-up",
      imgContent: null
    }
  ]
  return (
    <section className="w-full mx-auto px-6 space-y-8 pt-8 rounded-2xl">
      <div data-aos="fade-down" className="w-full mx-auto px-6 space-y-8 pt-8 rounded-2xl">
        <h2 className="justify-center section-title text-center animate-fade-in-up">Comment ça fonctionne en trois étapes simples</h2>
      </div>

      {/* Conteneur des étapes (Sticky Stack) */}
      <div className="flex flex-col">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className={`sticky rounded-3xl border border-base-200 shadow-lg overflow-hidden ${step.bgColor}`}
            style={{
              // Calcul du décalage pour l'effet "pile de cartes"
              top: `${index * 30 + 100}px`,
              // Le zIndex doit augmenter : 10, 20, 30... pour que le suivant passe DESSUS
              zIndex: (index + 1) * 10,
              // Marge en bas pour permettre de scroller jusqu'à la fin de l'animation
              marginBottom: `${(steps.length - index) * 30}px`
            }}
          >
            <div className={`absolute top-0 left-0 w-full h-32 bg-gradient-to-b ${step.numberColor.replace("bg-", "from-")} to-transparent opacity-20 blur-2xl pointer-events-none`} />
            <div
              data-aos={step.aos}
              className="flex flex-col md:flex-row items-center p-8 md:p-12 gap-8 md:gap-16 h-full min-h-[400px]"
            >
              {/* Partie Gauche : Texte */}
              <div className="flex-1 space-y-6">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-2xl font-bold shadow-md ${step.numberColor}`}>
                  {step.id}
                </div>
                <h3 className="text-2xl md:text-3xl text-slate-800 text-gray-800 leading-tight">
                  {step.title}
                </h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  {step.description}
                </p>
              </div>

              {/* Partie Droite : Visuel */}
              <div className="flex-1 w-full flex justify-center items-center">
                {step.imgContent}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}