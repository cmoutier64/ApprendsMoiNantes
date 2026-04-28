"use client"
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { userService } from "@/services/UserService";
import { useState, useEffect } from "react";
import { validationService } from "@/services/ValidationService";
import SelectProfileDialog from "@/components/login/SelectProfileDialog";
import toast from "react-hot-toast";
import { conversationService } from "@/services/ConversationService";
import { profileService } from "@/services/ProfileService";

/** Bannière affichée pour les comptes suspendus (visible sur /compte-suspendu) */
const ACCOUNT_STATUS_CONFIG = {
    SUSPENDU: {
        icon: "fa-solid fa-ban",
        text: "Compte suspendu",
        message: "Votre accès est restreint. Contactez admin@example.com si vous pensez qu'il s'agit d'une erreur.",
        bg: "bg-red-600",
        textColor: "text-white",
    },
};

const STATUS_CONFIG = {
    BROUILLON: {
        icon: "fa-solid fa-pen-to-square",
        text: "Certification à compléter",
        textHover: "Veuillez compléter votre certification pour enseigner",
        badgeBg: "bg-slate-100",
        badgeText: "text-slate-700",
        badgeBorder: "border-slate-300",
        ringColor: "ring-slate-400",
        borderColor: "border-slate-400",
    },
    EN_ATTENTE_DE_VALIDATION: {
        icon: "fa-solid fa-hourglass-half",
        text: "Profil en cours d'examen",
        textHover: "Votre profil est en cours d'examen",
        badgeBg: "bg-amber-100",
        badgeText: "text-amber-700",
        badgeBorder: "border-amber-300",
        ringColor: "ring-amber",
        borderColor: "border-amber-400",
    },
    DOCUMENTS_MANQUANTS: {
        icon: "fa-solid fa-file-circle-exclamation",
        text: "Documents requis",
        textHover: "Veuillez fournir les documents requis pour enseigner",
        badgeBg: "bg-orange-100",
        badgeText: "text-orange-700",
        badgeBorder: "border-orange-300",
        ringColor: "ring-orange-400",
        borderColor: "border-orange-400",
    },
    REJETE: {
        icon: "fa-solid fa-circle-xmark",
        text: "Refusée",
        textHover: "Votre profil a été refusé",
        badgeBg: "bg-red-100",
        badgeText: "text-red-700",
        badgeBorder: "border-red-300",
        ringColor: "ring-red-500",
        borderColor: "border-red-500",
    },
};

export default function Header({ isConnect }) {

    const path = usePathname();
    const router = useRouter();
    const pageName = path.split('/')[1];
    console.log(isConnect);

    const handleLogout = async () => {
        await userService.logout();
        router.push("/");
        router.refresh();
    };

    const [profiles, setProfiles] = useState([]);

    const openProfilesModal = async () => {
        const datas = await userService.fetchProfilesByParentId(isConnect.id);
        if (datas) {
            setProfiles(datas);
            document.getElementById("profiles_modal").showModal();
        }
    };

    async function handleChangeProfile(profile) {
        await userService.logout();
        await userService.login({
            id: profile.owner_id,
            profile_id: profile.id,
            role: profile.role,
            firstname: profile.firstname,
            lastname: profile.lastname,
            email: isConnect.email,
            password: isConnect.password
        });
        toast.success(`Connecté en tant que ${profile.firstname} (${profile.role === "STUDENT" ? "Élève" : "Parent"})`);
        router.push("/profil");
        router.refresh();
    }

    const [profilePic, setProfilePic] = useState(null);
    const [picError, setPicError] = useState(false);
    const [validationStatus, setValidationStatus] = useState(null);
    const [validationStep, setValidationStep] = useState(1);
    const [unreadCount, setUnreadCount] = useState(0);
    const [dashboardNotif, setDashboardNotif] = useState(false);

    // Vérifier les sessions et MAJ des notifications dashboard
    useEffect(() => {
        if (!isConnect?.profile_id) return;

        const checkSessions = async () => {
            try {
                const requests = await profileService.fetchSessionsByProfileId(isConnect.profile_id);
                if (requests && Array.isArray(requests)) {
                    // Stringify id + status to track changes
                    const currentState = requests.map(r => `${r.id}:${r.status}`).sort().join(',');
                    const storageKey = `sessions_notif_${isConnect.profile_id}`;
                    const savedState = localStorage.getItem(storageKey);

                    if (path === '/dashboard/session-requests') {
                        localStorage.setItem(storageKey, currentState);
                        setDashboardNotif(false);
                    } else {
                        if (!savedState) {
                            localStorage.setItem(storageKey, currentState);
                        } else if (savedState !== currentState) {
                            setDashboardNotif(true);
                        }
                    }
                }
            } catch (err) {
                console.error("Erreur notif sessions:", err);
            }
        };

        checkSessions();
    }, [path, isConnect?.profile_id]);

    // Récupérer la photo de profil via l'API et le statut de validation
    useEffect(() => {
        if (!isConnect?.profile_id) return;

        const fetchUnreadCount = async () => {
            try {
                const convs = await conversationService.fetchConversationsByProfile(isConnect.profile_id);
                const unread = convs?.filter(c => c.last_message_is_read === false && Number(c.last_message_sender_id) !== Number(isConnect.profile_id)) || [];
                setUnreadCount(unread.length);
            } catch (err) {
                console.error("Erreur unread messages:", err);
            }
        };
        fetchUnreadCount();

        window.addEventListener("messageRead", fetchUnreadCount);

        const fetchProfileData = async () => {
            try {
                // Fetch profile pic
                const res = await fetch(`/api/profiles/${isConnect.profile_id}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.profile_pic) {
                        const cacheBustedUrl = data.profile_pic.includes('?')
                            ? data.profile_pic
                            : `${data.profile_pic}?t=${new Date().getTime()}`;
                        setProfilePic(cacheBustedUrl);
                    }
                }

                // Fetch validation status if user is a professor
                if (isConnect.role === 'PROFESSOR') {
                    const validation = await validationService.getValidationByProfileId(isConnect.profile_id);
                    if (validation?.status) {
                        setValidationStatus(validation.status);
                    }
                    if (validation?.step) {
                        setValidationStep(validation.step);
                    }
                }
            } catch (err) {
                console.error("Erreur lors de la récupération des données de profil:", err);
            }
        };

        fetchProfileData();

        const handleProfilePicUpdated = (event) => {
            if (event.detail) {
                const newPic = event.detail.includes('?')
                    ? event.detail
                    : `${event.detail}?t=${new Date().getTime()}`;
                setProfilePic(newPic);
            } else {
                fetchProfileData();
            }
        };

        window.addEventListener("profilePicUpdated", handleProfilePicUpdated);
        return () => {
            window.removeEventListener("profilePicUpdated", handleProfilePicUpdated);
            window.removeEventListener("messageRead", fetchUnreadCount);
        };

    }, [isConnect?.profile_id, isConnect?.role]);

    const statusConfig = validationStatus ? STATUS_CONFIG[validationStatus] : null;
    const ringClass = (isConnect?.role === 'PROFESSOR' && statusConfig)
        ? `ring-4 ring-offset-1 ring-offset-base-200 ${statusConfig.ringColor}`
        : '';

    let percentage = 0;
    if (validationStatus === 'EN_ATTENTE_DE_VALIDATION' || validationStatus === 'VALIDE') {
        percentage = 100;
    } else {
        percentage = (validationStep / 5) * 100;
    }

    return (
        <header className="w-full bg-base-200 shadow-lg fixed top-0 left-0 z-[1000]">
            <div className="navbar justify-between px-6 md:px-20">
                <div className="flex items-center gap-6">
                    <div className="flex items-center">
                        <Image
                            src="/logo.svg"
                            width={40}
                            height={40}
                            className="rounded-md"
                            alt="logo app"
                        />
                        <div className="flex-1 ml-2">
                            <Link href="/" className="text-xl font-bold">
                                Apprends<span className="text-primary">Moi</span>
                            </Link>
                        </div>
                    </div>


                </div>

                <div className="flex-none hidden lg:flex">
                    <ul className="menu menu-horizontal text-base font-medium px-1 gap-2">
                        <li className={pageName === '' ? 'font-bold' : ''}><Link href="/">Accueil</Link></li>
                        <li className={pageName === 'search' ? 'font-bold' : ''}><Link href="/search">Recherche</Link></li>
                        {isConnect && (<>
                            <li className={pageName === 'messages' ? 'font-bold' : ''}>
                                <Link href="/messages">
                                    <span className="relative inline-block">
                                        Messagerie
                                        {unreadCount > 0 && (
                                            <span className="absolute -top-0.5 -right-2.5 rounded-full h-2 w-2 bg-primary"></span>
                                        )}
                                    </span>
                                </Link>
                            </li>
                            <li className={pageName === 'dashboard' ? 'font-bold' : ''}>
                                <Link href="/dashboard">
                                    <span className="relative inline-block">
                                        Mon espace
                                        {dashboardNotif && (
                                            <span className="absolute -top-0.5 -right-2.5 rounded-full h-2 w-2 bg-primary"></span>
                                        )}
                                    </span>
                                </Link>
                            </li>
                        </>
                        )}
                    </ul>
                </div>

                {!isConnect ? (
                    <div className="flex-none">
                        <ul className="menu menu-horizontal gap-2">
                            <button className="btn btn-outline btn-neutral hover:cursor-pointer rounded-sm shadow-md hover:opacity-90 transition transform hover:scale-105"><Link href="/login">Se connecter</Link></button>
                            <button className="btn btn-primary rounded-sm text-white shadow-md hover:opacity-90 transition transform hover:scale-105"><Link href="/signup">S'inscrire</Link></button>
                        </ul>
                    </div>
                ) : (
                    <div className="flex flex-row pl-4 gap-10">
                        {/* Badge de certification dans la navbar à gauche */}
                        {isConnect?.role === 'PROFESSOR' && statusConfig && validationStatus !== 'VALIDE' && (
                            <Link href="/dashboard/certification" className="hidden sm:flex" title={statusConfig.textHover}>
                                <div className={`
                                    flex items-center gap-1.5 px-3 py-1.5 rounded-full height-[20px] opacity-70 border shadow-sm
                                    ${statusConfig.badgeBg} ${statusConfig.badgeText} ${statusConfig.badgeBorder}
                                    text-xs font-semibold tracking-wide hover:opacity-80 transition-opacity cursor-pointer
                                `}>
                                    <i className={`${statusConfig.icon} text-[10px]`} />
                                    {statusConfig.text}
                                </div>
                            </Link>
                        )}

                        <div className="dropdown dropdown-end">
                            <div tabIndex={0} role="button" className="flex items-center gap-3 p-1">
                                <div className="hidden md:flex flex-col text-right">
                                    <span className="text-sm font-bold text-slate-700">Bonjour, {isConnect.firstname}</span>
                                    <span className="text-[11px] font-bold text-primary uppercase tracking-wider">{isConnect.role === "PROFESSOR" ? "Professeur" : isConnect.role === "PARENT" ? "Parent" : isConnect.role === "STUDENT" ? "Élève" : "Admin"}</span>
                                </div>
                                {isConnect?.role === 'PROFESSOR' && statusConfig && validationStatus !== 'VALIDE' ? (
                                    <div className="relative flex items-center justify-center w-[44px] h-[44px]">
                                        {/* Anneau de fond en pointillés */}
                                        <div className="absolute inset-0 rounded-full border-[3px] border-dashed border-slate-300 opacity-40"></div>

                                        {/* Anneau de progression coloré */}
                                        <div
                                            className={`absolute inset-0 rounded-full border-[3px] border-dashed ${statusConfig.borderColor || statusConfig.ringColor.replace('ring-', 'border-')}`}
                                            style={{
                                                maskImage: `conic-gradient(black ${percentage}%, transparent 0)`,
                                                WebkitMaskImage: `conic-gradient(black ${percentage}%, transparent 0)`
                                            }}
                                        ></div>

                                        {profilePic && !picError ? (
                                            <img
                                                src={profilePic}
                                                width={34}
                                                height={34}
                                                alt="profil"
                                                className="rounded-full object-cover hover:cursor-pointer w-[34px] h-[34px] transition-transform hover:scale-105 z-10"
                                                onError={() => setPicError(true)}
                                            />
                                        ) : (
                                            <Image
                                                src="/profil_icon.svg"
                                                width={34}
                                                height={34}
                                                alt="profil icon"
                                                className="rounded-full bg-white hover:cursor-pointer transition-transform hover:scale-105 z-10"
                                            />
                                        )}
                                    </div>
                                ) : (
                                    profilePic && !picError ? (
                                        <img
                                            src={profilePic}
                                            width={35}
                                            height={35}
                                            alt="profil"
                                            className={`rounded-full object-cover hover:cursor-pointer w-[35px] h-[35px] transition-transform hover:scale-105 ${ringClass}`}
                                            onError={() => setPicError(true)}
                                        />
                                    ) : (
                                        <div className={`rounded-full bg-white transition-transform hover:cursor-pointer hover:scale-105 ${ringClass}`}>
                                            <Image
                                                src="/profil_icon.svg"
                                                width={35}
                                                height={35}
                                                alt="profil icon"
                                                className="rounded-full"
                                            />
                                        </div>
                                    )
                                )}
                            </div>

                            <ul tabIndex={0} className="menu menu-sm dropdown-content bg-base-100 rounded-box z-[1] mt-4 w-52 p-2 shadow border border-base-200">
                                <li>
                                    <Link href="/profil" className="flex items-center gap-2 hover:cursor-pointer text-neutral ">
                                        <Image src="/profil/menu/profil.svg" width={18} height={18} alt="profil icon dropdown" />
                                        Mon Profil
                                    </Link>
                                </li>
                                {isConnect?.role !== "STUDENT" && (

                                    <li>
                                        <Link href="/profil/payments" className="flex items-center gap-2 ">
                                            <Image src="/profil/menu/payments.svg" width={18} height={18} alt="payments icon dropdown" />
                                            Moyens de paiement
                                        </Link>
                                    </li>

                                )}
                                {(isConnect?.role === "PARENT" || isConnect?.role === "STUDENT") && (
                                    <li>
                                        <a onClick={openProfilesModal} className="flex items-center gap-2 ">
                                            <Image src="/profil/menu/change_profile.svg" width={18} height={18} alt="profil icon dropdown" />
                                            Changer de profil
                                        </a>
                                    </li>
                                )}
                                <div className="divider my-1 h-0.5"></div>
                                <li>
                                    <button onClick={handleLogout} className="flex items-center gap-2 text-error hover:bg-error/10 hover:text-error">
                                        <Image src="/logout.svg" width={18} height={18} alt="logout icon dropdown" className="brightness-125 saturate-200" />
                                        Déconnexion
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                )}
            </div>
            {isConnect && <SelectProfileDialog handleLogin={handleChangeProfile} profiles={profiles} />}

            {/* Bannière de statut de compte (suspension / en attente) */}
            {isConnect?.status && ACCOUNT_STATUS_CONFIG[isConnect.status] && (() => {
                const cfg = ACCOUNT_STATUS_CONFIG[isConnect.status];
                return (
                    <div className={`w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium ${cfg.bg} ${cfg.textColor}`}>
                        <i className={`${cfg.icon} text-xs`}></i>
                        <span className="font-semibold">{cfg.text} —</span>
                        <span>{cfg.message}</span>
                    </div>
                );
            })()}
        </header>
    );
}