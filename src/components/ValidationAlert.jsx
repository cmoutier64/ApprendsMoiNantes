import Link from "next/link";

export default function ValidationAlert() {
    return (
        <div className="fixed w-[42%] px-2 pt-6 pb-2 top-14 right-1 z-50">
            <div role="alert" className="alert alert-warning shadow-md border border-primary/40 bg-primary/10 text-warning-content rounded-xl flex items-center justify-center backdrop-blur-md bg-opacity-95">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 shrink-0 stroke-primary mt-0.5"
                    fill="none"
                    viewBox="0 0 24 24">
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div className="flex flex-col gap-1 w-full">
                    <h3 className="font-bold text-base">Profil en attente de validation</h3>
                    <div className="text-sm opacity-90">
                        Votre profil n'est pas encore validé.{" "}
                        <Link href="/profil/certification" className="font-semibold underline decoration-2 underline-offset-2 hover:opacity-80 transition-opacity">
                            Veuillez compléter votre certification
                        </Link>{" "}
                        pour pouvoir enseigner.
                    </div>
                </div>
            </div>
        </div>
    )
}