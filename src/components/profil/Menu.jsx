"use client"

import { userService } from "@/services/UserService";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import SelectProfileDialog from "../login/SelectProfileDialog";
import { profileService } from "@/services/ProfileService";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";

export default function Menu({MenuList, mainPage, authUser}) {
    const pathname = usePathname();
    const currentMenuPage = pathname.split("/").filter(Boolean).pop();

    const router = useRouter();
    const [profiles, setProfiles] = useState([]);
    const [dashboardNotif, setDashboardNotif] = useState(false);

    useEffect(() => {
        if (!authUser?.profile_id) return;

        const checkSessions = async () => {
            try {
                const requests = await profileService.fetchSessionsByProfileId(authUser.profile_id);
                if (requests && Array.isArray(requests)) {
                    const currentState = requests.map(r => `${r.id}:${r.status}`).sort().join(',');
                    const storageKey = `sessions_notif_${authUser.profile_id}`;
                    const savedState = localStorage.getItem(storageKey);

                    if (pathname === '/dashboard/session-requests') {
                        localStorage.setItem(storageKey, currentState);
                        setDashboardNotif(false);
                    } else {
                        if (savedState && savedState !== currentState) {
                            setDashboardNotif(true);
                        }
                    }
                }
            } catch (err) { }
        };

        checkSessions();
    }, [pathname, authUser?.profile_id]);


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
        toast.success(`Connecté en tant que ${profile.firstname} (${profile.role === "STUDENT" ? "Élève" : "Parent"})`);
        router.push("/profil");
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
                    return (
                        <li key={menu.name} className={`${currentMenuPage === menu.path ? selectedMenu : ''}`}>
                            <Link 
                                href={menu.path == mainPage ? `/${mainPage}`: `/${mainPage}/${menu.path}`} 
                                className="px-4 py-2 pr-20 text-neutral font-semibold text-sm"
                            >
                                <span className="relative flex items-center gap-2">
                                    <Image
                                        src={`/${mainPage}/menu/${menu.path}.svg`}
                                        width={24}
                                        height={24}
                                        alt={`${mainPage} icon menu ${menu.path}`}
                                    />
                                    {menu.name}
                                    {menu.path === 'session-requests' && dashboardNotif && (
                                        <span className="absolute top-0 -right-3 rounded-full h-2 w-2 bg-orange-500"></span>
                                    )}
                                </span>
                            </Link>
                        </li>
                    )})}
                {mainPage == "profil" && (<>
                {(authUser.role == "PARENT" || authUser.role == "STUDENT") && (
                    <li key="change" >
                        <div className="px-4 py-2 pr-10 text-neutral font-semibold text-sm" onClick={openProfilesModal}> 
                            <Image
                                src="/profil/menu/change_profile.svg"
                                width={24}
                                height={24}
                                alt={`change profile icon`}
                            />
                            Changer de profil
                        </div>
                    </li>)}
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
                    </>
                )}
            </ul>
            {mainPage == "profil" && <SelectProfileDialog handleLogin={handleChangeProfile} profiles={profiles}/>}
        </menu>
    )
}