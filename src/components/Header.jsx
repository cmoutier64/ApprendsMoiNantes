import Image from "next/image";
import Link from "next/link";


export default function Header({ isConnect }) {
    return (
        <header className="w-full bg-base-200 shadow-2xl fixed top-0 left-0 z-10">
            <div className="navbar container mx-auto px-4">
                <Image 
                    src="/logo.jpg"
                    width={40}
                    height={40}
                    className="rounded-md"
                    alt="logo app"
                />
                <div className="flex-1">
                    <Link href="/" className="text-xl font-bold">
                        Apprends-moi
                    </Link>
                </div>
                <div className="flex-none">
                    <ul className="menu menu-horizontal px-1 gap-2">
                        <li><Link href="/">Accueil</Link></li>
                        <li><Link href="/about">À propos</Link></li>
                        <li><Link href="/contact">Contact</Link></li>
                    </ul>
                </div>
                {!isConnect && (
                    <div className="flex-none">
                        <ul className="menu menu-horizontal px-10 gap-2">
                            <li className="border-primary border rounded-sm"><Link href="/login">Log in</Link></li>
                            <li className="bg-primary rounded-sm text-white"><Link href="/signup">Sign in</Link></li>
                        </ul>
                    </div>
                )}
                {isConnect && 
                    <div className="flex-none">
                        <ul className="menu menu-horizontal px-10 gap-2">
                            <li className="">
                                <Link href="/profil">
                                    <Image 
                                        src="/profil_icon.svg"
                                        width={40}
                                        height={40}
                                        alt="profil icon"
                                    />
                                </Link>
                            </li>
                        </ul>
                    </div>
                }
            </div>
        </header>
    );
}