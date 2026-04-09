import { validationService } from "@/services/ValidationService"
import { profileService } from "@/services/ProfileService"
import CertifBadgeInfo from "./CertifBadgeInfo";




export function CertifRequestsContent ({ requests, isHist = false }) {
    if (requests.length === 0) {
        return (
            <div className="flex flex-col gap-4">
                <p className="text-center py-10 text-gray-500">Aucune demande trouvée.</p>
            </div>
        );
    }

    const handleClick = async (profile_id, status) => {
        let comment = null
        if (status === "REJETE") {
            comment = prompt("Motif du rejet :")
            await validationService.updateStatus(profile_id, status, comment)
        } else {
            await validationService.updateStatus(profile_id, status)
            await profileService.updateProfileById(profile_id, { is_certified: true })
        }
        window.location.reload();
    }

    return ( 
        <div className="flex flex-col gap-4">   
        {requests.map((req) => {
            return (
            <div key={req.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
                
                {/* Infos Profil */}
                <div className="flex items-center gap-4">
                <div className="h-[6vh] w-[6vh] bg-white-100 flex items-center justify-center">
                    <img
                        src={req.profile?.profile_pic ? (req.profile.profile_pic.includes('?') ? req.profile.profile_pic : `${req.profile.profile_pic}?t=${new Date().getTime()}`) : "/profil_icon.svg"} 
                        className="h-[6vh] w-[6vh] rounded-full border-neutral border-3"
                    />
                </div>
                <div>
                    <p className="font-semibold">{req.profile?.firstname}</p>
                    <p className="text-xs text-accent uppercase">{req.profile?.role}</p>
                </div>
                </div>

                {/* Liens Documents */}
                <div className="hidden md:flex gap-3">
                    <a href={req.identity_card_url} target="_blank" className="text-lg hover:underline">Carte ID</a>
                    <a href={req.diploma_url} target="_blank" className="text-lg hover:underline">Diplôme</a>
                </div>
                <CertifBadgeInfo status={req.status} />
                {/* Actions */}
                {!isHist ? (<div className="flex gap-2">
                    
                    <button 
                        onClick={() => handleClick(req.profile?.id, "REJETE")}
                        className="px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 cursor-pointer transition-colors"
                    >
                        Rejeter
                    </button>
                    <button 
                        onClick={() => handleClick(req.profile?.id, "VALIDE")}
                        className="btn btn-primary text-white transition-colors shadow-sm cursor-pointer"
                    >
                        Accepter
                    </button>
                </div>) : (<button 
                        onClick={() => handleClick(req.profile?.id, "EN_ATTENTE_DE_VALIDATION")}
                        className="px-3 py-1.5 text-sm font-medium text-amber-600 bg-amber-50 rounded-md hover:bg-amber-100 transition-colors cursor-pointer"
                    >
                        Remettre en attente
                    </button>)}
            </div>
            )}
        )}
    </div>)
}