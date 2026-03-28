"use client"
import { useState } from "react"
import toast from "react-hot-toast"

export default function AddDisponibilityModal({ isOpen, onClose, onSave }) {
    const [date, setDate] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [isRecurring, setIsRecurring] = useState(false);
    const [isAllDay, setIsAllDay] = useState(false);
    const [loading, setLoading] = useState(false);

    // Fonction pour générer les options d'heures (de 08h à 22h, toutes les 30m)
    const timeOptions = Array.from({ length: 29 }, (_, i) => {
        const hour = Math.floor(i / 2) + 8;
        const minutes = i % 2 === 0 ? "00" : "30";
        return `${hour.toString().padStart(2, '0')}:${minutes}`;
    });

    if (!isOpen) return null;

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

        const now = new Date();
        if (startDateTime < now && date === now.toISOString().split('T')[0]) {
             toast.error("L'heure de début est déjà passée");
             return;
        }

        if (startDateTime >= endDateTime) {
            toast.error("L'heure de fin doit être après l'heure de début");
            return;
        }

        setLoading(true);
        try {
            await onSave({
                start_time: startDateTime.toISOString(),
                end_time: endDateTime.toISOString(),
                is_recurring: isRecurring
            });
            // Réinitialiser les champs
            setDate("");
            setStartTime("");
            setEndTime("");
            setIsRecurring(false);
            setIsAllDay(false);
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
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
                    Ajouter
                </h2>
                <div className="text-sm text-center font-medium text-gray-500 mb-6">
                    Ces créneaux seront visibles par tes futurs élèves.
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-gray-700">Date <span className="text-red-500">*</span></label>
                        <input 
                            type="date" 
                            min={new Date().toISOString().split('T')[0]} // Empêche la sélection d'une date passée
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="input input-bordered w-full h-10"
                            required
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <input 
                            type="checkbox" 
                            id="allday"
                            checked={isAllDay}
                            onChange={(e) => setIsAllDay(e.target.checked)}
                            className="checkbox checkbox-sm checkbox-primary text-white rounded-md"
                            style={{ borderColor: "#f19138" }}
                        />
                        <label htmlFor="allday" className="text-sm font-medium text-gray-700 cursor-pointer">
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
                            Si cochée, cette disponibilité sera répétée toutes les semaines au même jour et aux mêmes heures.
                        </p>
                    </div>

                    <div className="flex justify-between gap-4 mt-6">
                        <button 
                            type="button" 
                            className="flex-1 py-[10px] px-4 rounded-xl border border-gray-200 text-gray-900 font-bold hover:bg-gray-50 transition" 
                            onClick={onClose} 
                            disabled={loading}
                        >
                            Annuler
                        </button>
                        <button 
                            type="submit" 
                            className="flex-1 py-[10px] px-4 rounded-xl bg-[#273848] text-white font-bold hover:brightness-90 transition shadow-sm" 
                            disabled={loading}
                        >
                            {loading ? <span className="loading loading-spinner"></span> : "Ajouter"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    )
}
