"use client"

import { useRouter } from "next/navigation";
import { userService } from "@/services/UserService";

const ADMIN_EMAIL = "admin@example.com";

export default function CompteSuspenduPage() {
    const router = useRouter();

    const handleLogout = async () => {
        await userService.logout();
        router.push("/");
        router.refresh();
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] px-4">
            <div className="max-w-lg w-full bg-white rounded-2xl shadow-lg border border-red-100 overflow-hidden">

                {/* Bandeau rouge */}
                <div className="bg-red-600 px-6 py-5 flex items-center gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                        <i className="fa-solid fa-ban text-white text-xl"></i>
                    </div>
                    <div>
                        <h1 className="text-white font-bold text-xl">Compte suspendu</h1>
                        <p className="text-red-100 text-sm mt-0.5">Votre accès à la plateforme a été restreint</p>
                    </div>
                </div>

                {/* Corps */}
                <div className="px-6 py-8 flex flex-col gap-6">
                    <p className="text-gray-700 leading-relaxed">
                        Votre compte a été suspendu par un administrateur.
                        Vous ne pouvez plus réserver de cours, proposer des sessions ou accéder aux fonctionnalités de la plateforme.
                    </p>

                    {/* Bloc contact */}
                    <div className="rounded-xl bg-gray-50 border border-gray-200 p-5 flex flex-col gap-3">
                        <p className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <i className="fa-solid fa-circle-info text-primary"></i>
                            Vous pensez qu'il s'agit d'une erreur ?
                        </p>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            Contactez notre équipe d'administration. Précisez votre adresse email et l'objet de votre demande.
                        </p>
                        <a
                            href={`mailto:${ADMIN_EMAIL}?subject=Demande de réactivation de compte&body=Bonjour,%0A%0AJe souhaite contester la suspension de mon compte sur ApprендsMoi.%0A%0ACordialement`}
                            className="btn btn-primary text-white w-full gap-2"
                        >
                            <i className="fa-solid fa-envelope"></i>
                            Contacter l'administrateur
                        </a>
                        <p className="text-xs text-gray-400 text-center">
                            {ADMIN_EMAIL}
                        </p>
                    </div>

                    {/* Déconnexion */}
                    <button
                        onClick={handleLogout}
                        className="btn btn-ghost btn-sm text-gray-500 hover:text-error hover:bg-error/10 gap-2 self-center"
                    >
                        <i className="fa-solid fa-right-from-bracket"></i>
                        Se déconnecter
                    </button>
                </div>
            </div>
        </div>
    );
}
