const STATUS_CONFIG = {
    VALIDEE: {
        type: "Validée",
        icon: "fa-solid fa-check",
        badgeBg: "bg-green-100",
        badgeText: "text-green-700",
        badgeBorder: "border-green-300",
        ringColor: "ring-green",
        borderColor: "border-green-400",
    },
    ATTENTE: {
        icon: "fa-solid fa-hourglass-half",
        type: "Attente de validation",
        badgeBg: "bg-amber-100",
        badgeText: "text-amber-700",
        badgeBorder: "border-amber-300",
        ringColor: "ring-amber",
        borderColor: "border-amber-400",
    },
    ATTENTE_DE_PAIEMENT: {
        icon: "fa-solid fa-hourglass-half",
        type: "Attente de paiement",
        badgeBg: "bg-blue-100",
        badgeText: "text-blue-700",
        badgeBorder: "border-blue-300",
        ringColor: "ring-blue",
        borderColor: "border-blue-400",
    },
    REJETEE: {
        type: "Rejetée",
        icon: "fa-solid fa-circle-xmark",
        text: "Refusée",
        badgeBg: "bg-red-100",
        badgeText: "text-red-700",
        badgeBorder: "border-red-300",
        ringColor: "ring-red-500",
        borderColor: "border-red-500",
    },
};

export default function SessionBadgeInfo({ status }) {
    const statusConfig = STATUS_CONFIG[status]
    return (<div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full height-[20px] opacity-70 border shadow-sm
            ${statusConfig.badgeBg} ${statusConfig.badgeText} ${statusConfig.badgeBorder}
            text-xs font-semibold tracking-wide hover:opacity-80 transition-opacity
        `}>
        <i className={`${statusConfig.icon} text-[10px]`} />
        {statusConfig.type}
    </div>
    )
}