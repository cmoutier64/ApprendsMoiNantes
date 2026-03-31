const STATUS_CONFIG = {
    VALIDE: {
        type: "Validé",
        icon: "fa-solid fa-check",
        badgeBg: "bg-green-100",
        badgeText: "text-green-700",
        badgeBorder: "border-green-300",
        ringColor: "ring-green",
        borderColor: "border-green-400",
    },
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
        type: "Attente de validation",
        text: "Profil en cours d'examen",
        textHover: "Votre profil est en cours d'examen",
        badgeBg: "bg-amber-100",
        badgeText: "text-amber-700",
        badgeBorder: "border-amber-300",
        ringColor: "ring-amber",
        borderColor: "border-amber-400",
    },
    DOCUMENTS_MANQUANTS: {
        type: "Documents manquant",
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
        type: "Rejeté",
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

export default function CertifBadgeInfo ({isLink = false, status}) {
    const statusConfig = STATUS_CONFIG[status]
    return (isLink ? <Link href="/dashboard/certification" className="hidden sm:flex" title={statusConfig.textHover}>
        <div className={`
            flex items-center gap-1.5 px-3 py-1 rounded-full height-[20px] opacity-70 border shadow-sm
            ${statusConfig.badgeBg} ${statusConfig.badgeText} ${statusConfig.badgeBorder}
            text-xs font-semibold tracking-wide hover:opacity-80 transition-opacity cursor-pointer
        `}>
            <i className={`${statusConfig.icon} text-[10px]`} />
            {statusConfig.text}
        </div>
    </Link>
    :  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full height-[20px] opacity-70 border shadow-sm
            ${statusConfig.badgeBg} ${statusConfig.badgeText} ${statusConfig.badgeBorder}
            text-xs font-semibold tracking-wide hover:opacity-80 transition-opacity cursor-pointer
        `}>
            <i className={`${statusConfig.icon} text-[10px]`} />
            {statusConfig.type}
        </div>
            
    )
}