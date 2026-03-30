import { SkeletonProfessorCard } from "./SkeletonProfessorCard";
import { useRouter } from "next/navigation";

export default function ProfessorCard({expand = false, skeleton = false, professor={firstname: 'Prenom', lastname: 'Nom', city: 'Ville'}}) {

    if (skeleton) return (<SkeletonProfessorCard/>);

    const router = useRouter()

    const ShowProfProfile = () => {
        router.push(`/professor/${professor.id}`)
    }
    return (
        
        <div className="flex-col align-center justify-center items-center card h-auto w-[508px] shrink-0" onClick={ShowProfProfile}>

            <div className="w-full relative rounded-[2rem] overflow-hidden cursor-pointer group h-auto mb-4">
                <img
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                    alt="Diego Profile"
                    className="w-full h-80 object-cover rounded-3xl group-hover:scale-105 transition-all duration-300" />

                <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent"></div>

                <div className="absolute h-70 bottom-5 left-6 text-white flex flex-col justify-between">
                    <div className="badge badge-ghost">Premium</div>
                    <div className="flex flex-col gap-1.5 mb-0">


                        <div className="flex items-center gap-1.5">
                            <h2 className="text-3xl font-bold tracking-tight">{professor.firstname} {professor.lastname}</h2>
                            {/* Badge Vérifié (Badge Bleu) */}
                            <div className="tooltip tooltip-right" data-tip="Profil vérifié">
                                <svg className="w-6 h-6 text-blue-400 fill-current" viewBox="0 0 24 24">
                                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    <path fillRule="evenodd" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.93 16.28l-3.37-3.37 1.42-1.42 2.27 2.27 4.96-7.85 1.63 1.03-6.91 9.34z" clipRule="evenodd" />

                                    <path d="M10.6 15.6L7.4 12.4L8.8 11L10.6 12.8L15.2 8.2L16.6 9.6L10.6 15.6Z" fill="white" />
                                    <circle cx="12" cy="12" r="10" className="text-blue-500" fill="currentColor" />
                                    <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-xl font-light opacity-95">&nbsp;matière</p>
                    </div>
                </div>


            </div>

            <div className="w-full flex justify-between items-center px-2">
                {/* Ville (Gauche) */}
                <div className="flex items-center gap-1.5">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-blue-500">
                        <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                    </svg>
                    <span className="font-bold text-xl">{professor.city}</span>
                </div>

                {/* Note (Droite) */}
                <div className="flex items-center gap-2">
                    {/* Étoile */}
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-amber-400">
                        <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
                    </svg>
                    <div className="flex items-center gap-1.5 text-neutrals">
                        <span className="font-bold text-xl">4.5</span>
                        <span className="text-base text-accent font-normal">(18 avis - 30h données)</span>
                    </div>
                </div>

                {(expand) && (
                    <span>Je suis expand</span>
                )}

        
            </div>

        </div>
    );
}