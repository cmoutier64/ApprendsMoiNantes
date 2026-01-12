"use client"

import { userService } from "@/services/UserService";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Menu({MenuList}) {
    const pathname = usePathname();
    const pageName = pathname.split("/").filter(Boolean).pop();
    const router = useRouter();

    async function logout () {
        //console.log("s")
        await userService.logout();
        router.push("/");
        router.refresh();
    };
    const selectedMenu = "relative bg-primary/25 before:absolute before:h-full before:w-1 before:bg-neutral"
    return (
        <menu>
            <ul className="menu w-full menu-vertical">
                {MenuList.map(menu => {
                    const lowerMenu = menu.toLowerCase();
                    return (
                        <li key={menu} className={`${pageName === lowerMenu ? selectedMenu : ''}`}>
                            <Link 
                                href={lowerMenu == "profil" ? `/profil`: `/profil/${lowerMenu}`} 
                                className="px-4 py-2 pr-20 text-neutral font-semibold text-sm"
                            >
                                <Image
                                    src={`/profil/menu/${lowerMenu}.svg`}
                                    width={24}
                                    height={24}
                                    alt={`profil icon menu ${lowerMenu}`}
                                />
                                {menu}
                            </Link>
                        </li>
                    )})}
                <li key="logout" >
                    <div className="px-4 py-2 pr-10 text-neutral font-semibold text-sm" onClick={logout}> 
                    <Image
                        src="/logout.svg"
                        width={24}
                        height={24}
                        alt={`logout icon`}
                    />
                    Déconnexion
                    </div>
                </li>
            </ul>
        </menu>
    )
}