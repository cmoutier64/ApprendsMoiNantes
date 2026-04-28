import Link from "next/link";
import Image from "next/image";

export default function Footer() {
    return (
        <footer className="footer flex justify-between p-10 bg-base-200 text-base-content border-t border-base-300 w-full mt-24 px-6 md:px-20 pb-16">
            <aside>
                <div className="flex items-center mb-2">
                    <Image
                        src="/logo.svg"
                        width={40}
                        height={40}
                        className="rounded-md"
                        alt="logo app"
                    />
                    <div className="flex-1 ml-2">
                        <span className="text-xl font-bold">
                            Apprends<span className="text-primary">Moi</span>
                        </span>
                    </div>
                </div>
                <p>
                    ApprendsMoi. <br />
                    Mettre en relation élèves et professeurs <br /> certifiés depuis 2024.
                </p>
                <div className="flex gap-4 mt-2">
                    <Link href="#" className="text-2xl hover:text-primary transition-colors"><i className="fa-brands fa-facebook"></i></Link>
                    <Link href="#" className="text-2xl hover:text-primary transition-colors"><i className="fa-brands fa-instagram"></i></Link>
                    <Link href="#" className="text-2xl hover:text-primary transition-colors"><i className="fa-brands fa-twitter"></i></Link>
                </div>
            </aside>
            <nav>
                <h6 className="footer-title text-base">Services</h6>
                <Link href="/search" className="link link-hover">Trouver un professeur</Link>
                <Link href="/signup" className="link link-hover">Devenir professeur</Link>
                <Link href="/dashboard" className="link link-hover">Espace d'apprentissage</Link>
            </nav>
            <nav>
                <h6 className="footer-title text-base">Plateforme</h6>
                <Link href="/about" className="link link-hover">À propos de nous</Link>
                <Link href="/contact" className="link link-hover">Nous contacter</Link>
                <Link href="#" className="link link-hover">Foire aux questions</Link>
            </nav>
            <nav>
                <h6 className="footer-title text-base">Légal</h6>
                <Link href="#" className="link link-hover">Conditions d'utilisation</Link>
                <Link href="#" className="link link-hover">Politique de confidentialité</Link>
                <Link href="#" className="link link-hover">Mentions légales</Link>
            </nav>
        </footer>
    );
}
