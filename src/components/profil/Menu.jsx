"use client"

import { userService } from "@/services/UserService";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import SelectProfileDialog from "../login/SelectProfileDialog";
import { profileService } from "@/services/ProfileService";
import { useState } from "react";

export default function Menu({MenuList, authUser}) {
    const pathname = usePathname();
    const pageName = pathname.split("/").filter(Boolean).pop();
    const router = useRouter();
    const [profiles, setProfiles] = useState([]);

    async function logout () {
        await userService.logout();
        router.push("/");
        router.refresh();
    };
    
    async function handleChangeProfile(profile) {
        await userService.logout();
        await userService.login({ 
                id: profile.owner_id,
                profile_id: profile.id,
                role: profile.role,
                firstname: profile.firstname,
                lastname: profile.lastname,
                email: authUser.email,
                password: authUser.password
        });
        router.push("/profil")
        router.refresh();
    }
    
    const openProfilesModal = async () => {
        const datas = await userService.fetchProfilesByParentId(authUser.id);
        if (datas) {
            setProfiles(datas)
            document.getElementById("profiles_modal").showModal();
        }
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
                <li key="change" >
                    <div className="px-4 py-2 pr-10 text-neutral font-semibold text-sm" onClick={openProfilesModal}> 
                        <Image
                            src="/logout.svg"
                            width={24}
                            height={24}
                            alt={`logout icon`}
                        />
                        Changer de profil
                    </div>
                </li>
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
            <SelectProfileDialog handleLogin={handleChangeProfile} profiles={profiles}/>
        </menu>
    )
}