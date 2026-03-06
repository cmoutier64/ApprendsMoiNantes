"use client"
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";


export default function Header({ isConnect }) {


    const path = usePathname();
    const pageName = path.split('/')[1];
    console.log(isConnect);

    return (
        <header className="w-full bg-base-200 shadow-lg fixed top-0 left-0 z-1000">
            <div className="navbar justify-between px-20">
                <div className="flex items-center">
                    <Image
                        src="/logo.svg"
                        width={40}
                        height={40}
                        className="rounded-md"
                        alt="logo app"
                    />
                    <div className="flex-1">
                        <Link href="/" className="text-xl font-bold">
                            Apprends<span className="text-primary">Moi</span>
                        </Link>
                    </div>
                </div>
                <div className="flex-none">
                    <ul className="menu menu-horizontal text-base font-medium px-1 gap-2">
                        <li className={pageName === '' ? 'font-bold' : ''}><Link href="/">Accueil</Link></li>
                        <li className={pageName === 'search' ? 'font-bold' : ''}><Link href="/search">Recherche</Link></li>
                        <li className={pageName === 'about' ? 'font-bold' : ''}><Link href="/about">À propos</Link></li>
                        <li className={pageName === 'contact' ? 'font-bold' : ''}><Link href="/contact">Contact</Link></li>
                        {isConnect && (
                            <li className={pageName === 'messages' ? 'font-bold' : ''}><Link href="/messages">Messagerie</Link></li>
                        )}
                    </ul>
                </div>
                {!isConnect ? (
                    <div className="flex-none">
                        <ul className="menu menu-horizontal gap-2">
                            <li className="border-primary border rounded-sm"><Link href="/login">Log in</Link></li>
                            <li className="bg-primary rounded-sm text-white"><Link href="/signup">Sign up</Link></li>
                        </ul>
                    </div>
                ) : (
                    <Link href="/profil">
                        <Image
                            src="/profil_icon.svg"
                            width={35}
                            height={35}
                            alt="profil icon"
                        />
                    </Link>
                )}
            </div>
        </header>
    );
}