"use client"
import { useState, useEffect } from "react"
import toast from "react-hot-toast"

export default function EditDisponibilityModal({ isOpen, onClose, onSave, onDelete, eventData }) {
    const [date, setDate] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [isRecurring, setIsRecurring] = useState(false);
    const [isAllDay, setIsAllDay] = useState(false);
    const [loading, setLoading] = useState(false);
    
    // Nouveaux états pour la modale de suppression calquée sur la maquette
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
    const [deleteType, setDeleteType] = useState("single");

    // Fonction pour générer les options d'heures (de 08h à 22h, toutes les 30m)
    const timeOptions = Array.from({ length: 29 }, (_, i) => {
        const hour = Math.floor(i / 2) + 8;
        const minutes = i % 2 === 0 ? "00" : "30";
        return `${hour.toString().padStart(2, '0')}:${minutes}`;
    });

    useEffect(() => {
        if (eventData && isOpen) {
            // initialiser les champs à partir de l'event originel
            // l'event possède .start_time et .end_time (ou on peut utiliser .start/.end qui sont des objets Date)
            const startDateObj = new Date(eventData.start);
            const endDateObj = new Date(eventData.end);

            setDate(startDateObj.getFullYear() + "-" + String(startDateObj.getMonth()+1).padStart(2,'0') + "-" + String(startDateObj.getDate()).padStart(2, '0'));
            
            const startH = startDateObj.getHours().toString().padStart(2, '0');
            const startM = startDateObj.getMinutes() < 15 ? "00" : "30";
            setStartTime(`${startH}:${startM}`);

            const endH = endDateObj.getHours().toString().padStart(2, '0');
            const endM = endDateObj.getMinutes() < 15 ? "00" : "30";
            setEndTime(`${endH}:${endM}`);

            setIsRecurring(eventData.is_recurring || false);

            if (`${startH}:${startM}` === "08:00" && `${endH}:${endM}` === "22:00") {
                setIsAllDay(true);
            } else {
                setIsAllDay(false);
            }
        }
    }, [eventData, isOpen]);

    if (!isOpen || !eventData) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        let finalStartTime = startTime;
        let finalEndTime = endTime;

        if (isAllDay) {
            finalStartTime = "08:00";
            finalEndTime = "22:00";
        }

        if (!date || !finalStartTime || !finalEndTime) {
            toast.error("Veuillez remplir toutes les informations");
            return;
        }

        const startDateTime = new Date(`${date}T${finalStartTime}`);
        const endDateTime = new Date(`${date}T${finalEndTime}`);

        if (startDateTime >= endDateTime) {
            toast.error("L'heure de fin doit être après l'heure de début");
            return;
        }

        setLoading(true);
        try {
            await onSave(eventData.id, {
                prof_id: eventData.prof_id,
                start_time: startDateTime.toISOString(),
                end_time: endDateTime.toISOString(),
                is_recurring: isRecurring
            });
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    const handleDelete = async () => {
        setLoading(true);
        try {
            // Passe explicitement le 'deleteType' au parent si on veut le gérer plus tard côté backend (exception single vs all)
            await onDelete(eventData.id, deleteType, eventData.start);
            setIsConfirmingDelete(false);
            onClose();
        } finally {
            setLoading(false);
        }
    }

    if (isConfirmingDelete) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity">
                <div className="bg-white rounded-[20px] shadow-lg w-full max-w-sm p-6 relative animate-in fade-in zoom-in duration-200">
                    <div className="flex justify-between items-center mb-6">
                        <button onClick={() => setIsConfirmingDelete(false)} className="text-gray-800 hover:text-black">
                            <i className="fa-solid fa-arrow-left text-lg"></i>
                        </button>
                        <h2 className="text-2xl font-bold flex-grow text-center text-gray-900">Supprimer</h2>
                        <button onClick={() => { setIsConfirmingDelete(false); onClose(); }} className="text-gray-800 hover:text-black">
                            <i className="fa-solid fa-times text-lg"></i>
                        </button>
                    </div>

                    <p className="text-[#D32F2F] text-center text-[14px] font-medium px-4 mb-6">
                        Es-tu sûr de vouloir supprimer ce créneau de disponibilité ?
                    </p>

                    {eventData.is_recurring && (
                        <div className="flex flex-col gap-4 mb-8 px-2">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input 
                                    type="radio" 
                                    name="deleteType" 
                                    value="single"
                                    checked={deleteType === "single"}
                                    onChange={() => setDeleteType("single")}
                                    className="radio radio-success radio-sm"
                                />
                                <span className="text-[15px] font-medium text-gray-800">Seulement pour ce jour</span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input 
                                    type="radio" 
                                    name="deleteType" 
                                    value="all"
                                    checked={deleteType === "all"}
                                    onChange={() => setDeleteType("all")}
                                    className="radio radio-success radio-sm"
                                />
                                <span className="text-[15px] font-medium text-gray-800">Pour toutes les semaines</span>
                            </label>
                        </div>
                    )}

                    <div className="flex justify-between gap-4 mt-6">
                        <button 
                            type="button"
                            onClick={() => setIsConfirmingDelete(false)} 
                            className="flex-1 py-[10px] px-4 rounded-xl border border-gray-200 text-gray-900 font-bold hover:bg-gray-50 transition"
                            disabled={loading}
                        >
                            Annuler
                        </button>
                        <button 
                            type="button"
                            onClick={handleDelete} 
                            className="flex-1 py-[10px] px-4 rounded-xl bg-[#c62828] text-white font-bold hover:bg-red-800 transition shadow-sm"
                            disabled={loading}
                        >
                            {loading ? <span className="loading loading-spinner"></span> : "Supprimer"}
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity">
            <div className="bg-white rounded-[20px] shadow-lg w-full max-w-sm p-6 relative animate-in fade-in zoom-in duration-200">
                <button 
                    onClick={onClose}
                    className="absolute top-6 right-6 text-gray-800 hover:text-black transition-colors"
                >
                    <i className="fa-solid fa-times text-lg"></i>
                </button>

                <h2 className="text-2xl font-bold text-[#273848] text-center mb-1">
                    Modifier
                </h2>
                <div className="text-sm font-medium text-center text-gray-500 mb-6">
                    Ajuste tes horaires ou supprime ce créneau.
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-gray-700">Date <span className="text-red-500">*</span></label>
                        <input 
                            type="date" 
                            min={new Date().toISOString().split('T')[0]}
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="input input-bordered w-full h-10"
                            required
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <input 
                            type="checkbox" 
                            id="edit-allday"
                            checked={isAllDay}
                            onChange={(e) => setIsAllDay(e.target.checked)}
                            className="checkbox checkbox-sm checkbox-primary text-white rounded-md"
                            style={{ borderColor: "#f19138" }}
                        />
                        <label htmlFor="edit-allday" className="text-sm font-medium text-gray-700 cursor-pointer">
                            Toute la journée (08h00 - 22h00)
                        </label>
                    </div>

                    {!isAllDay && (
                        <div className="flex gap-4">
                            <div className="flex flex-col gap-2 w-1/2">
                                <label className="text-sm font-semibold text-gray-700">De <span className="text-red-500">*</span></label>
                                <select 
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    className="select select-bordered w-full min-h-[2.5rem] h-10"
                                    required={!isAllDay}
                                >
                                    <option value="" disabled>Sélectionner</option>
                                    {timeOptions.map((time) => (
                                        <option key={`start-${time}`} value={time}>{time.replace(":", "h")}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-col gap-2 w-1/2">
                                <label className="text-sm font-semibold text-gray-700">À <span className="text-red-500">*</span></label>
                                <select 
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    className="select select-bordered w-full min-h-[2.5rem] h-10"
                                    required={!isAllDay}
                                >
                                    <option value="" disabled>Sélectionner</option>
                                    {timeOptions.map((time) => (
                                        <option key={`end-${time}`} value={time}>{time.replace(":", "h")}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col gap-2 mt-2 bg-slate-50 p-4 rounded-lg border border-slate-100">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={isRecurring}
                                onChange={(e) => setIsRecurring(e.target.checked)}
                                className="checkbox checkbox-sm text-white checkbox-primary rounded-md"
                                style={{ borderColor: "#f19138" }}
                            />
                            <span className="text-sm font-medium text-gray-700">
                                Récurrent chaque semaine
                            </span>
                        </label>
                        <p className="text-xs text-gray-500 pl-8 leading-tight">
                            Si cochée, cette disponibilité sera répétée toutes les semaines.
                        </p>
                    </div>

                    <div className="flex justify-between gap-3 mt-6">
                        <button 
                            type="button" 
                            className="flex-none px-4 rounded-xl border border-red-200 text-[#D32F2F] font-bold hover:bg-red-50 transition" 
                            onClick={() => setIsConfirmingDelete(true)} 
                            disabled={loading}
                        >
                            <i className="fa-solid fa-trash"></i>
                        </button>
                        <button 
                            type="button" 
                            className="flex-1 py-[10px] px-2 rounded-xl border border-gray-200 text-gray-900 font-bold hover:bg-gray-50 transition" 
                            onClick={onClose} 
                            disabled={loading}
                        >
                            Annuler
                        </button>
                        <button 
                            type="submit" 
                            className="flex-1 py-[10px] px-2 rounded-xl bg-[#273848] text-white font-bold hover:brightness-90 transition shadow-sm" 
                            disabled={loading}
                        >
                            {loading ? <span className="loading loading-spinner"></span> : "Valider"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    )
}
