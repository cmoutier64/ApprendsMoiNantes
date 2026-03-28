"use client"
import { useState, useEffect } from "react";
import { useAuthUser } from "@/components/providers/userProvider";
import { disponibilityService } from "@/services/DisponibilityService";
import AvailabilityCalendar from "@/components/calendar/Calendar";
import AddDisponibilityModal from "@/components/calendar/AddDisponibilityModal";
import EditDisponibilityModal from "@/components/calendar/EditDisponibilityModal";
import toast from "react-hot-toast";

export default function ProfCalendar(){
    const [availabilities, setAvailabilities] = useState([]) 
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const authUser = useAuthUser();

    const formatAndSet = (data) => {
        let expandedAvailabilities = [];

        data.forEach(item => {
            const baseStart = new Date(item.start_time);
            const baseEnd = new Date(item.end_time);

            if (item.is_recurring) {
                // Dupliquer le créneau sur 52 semaines (1 an)
                for (let i = 0; i < 52; i++) {
                    // Les dates en Javascript répercutent proprement les changements de mois 
                    // via l'ajout de millisecondes (7 jours)
                    const nextStart = new Date(baseStart.getTime() + (i * 7 * 24 * 60 * 60 * 1000));
                    const nextEnd = new Date(baseEnd.getTime() + (i * 7 * 24 * 60 * 60 * 1000));
                    
                    expandedAvailabilities.push({
                        ...item,
                        start: nextStart,
                        end: nextEnd,
                        title: "Récurrent",
                        type: "availability"
                    });
                }
            } else {
                expandedAvailabilities.push({
                    ...item,
                    start: baseStart,
                    end: baseEnd,
                    title: "Disponible",
                    type: "availability"
                });
            }
        });

        setAvailabilities(expandedAvailabilities);
    };

    const loadAvailabilities = async (profileId) => {
        const data = await disponibilityService.getByProfileId(profileId);
        
        // --- Code pour l'EXEMPLE : création automatique si aucun créneau ---
        if (data && data.length === 0) {
            console.log("Création d'une disponibilité d'exemple automatique...");
            const today = new Date();
            const startExample = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 14, 0); // 14h aujourd'hui
            const endExample = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 16, 0); // 16h aujourd'hui

            await disponibilityService.addAvailability({
                prof_id: profileId,
                start_time: startExample.toISOString(),
                end_time: endExample.toISOString(),
                is_recurring: false
            });

            // On re-récupère depuis l'API pour être sûr
            const newData = await disponibilityService.getByProfileId(profileId);
            if (newData) formatAndSet(newData);
        } else if (data) {
            formatAndSet(data);
        }
    };

    useEffect(() => {
        // On s'assure que profile_id est chargé avant d'exécuter l'appel
        if (authUser && authUser.profile_id) {
            loadAvailabilities(authUser.profile_id);
        }
    }, [authUser]);

    const handleAddDisponibility = async (disponibilityData) => {
        if (!authUser?.profile_id) return;

        const result = await disponibilityService.addAvailability({
            prof_id: authUser.profile_id,
            ...disponibilityData
        });

        if (result) {
            loadAvailabilities(authUser.profile_id); // Recharger la vue immédiatement
        }
    }

    const handleUpdateDisponibility = async (id, disponibilityData) => {
        if (!authUser?.profile_id) return;

        const result = await disponibilityService.updateAvailability(id, disponibilityData);

        if (result) {
            loadAvailabilities(authUser.profile_id);
        }
    }

    const handleDeleteDisponibility = async (id) => {
        if (!authUser?.profile_id) return;

        const result = await disponibilityService.deleteAvailability(id);

        if (result) {
            loadAvailabilities(authUser.profile_id);
        }
    }

    const handleEventClick = (event) => {
        if (event.type === 'session') {
            // Plus tard, ouvrir une modale de gestion de la séance élève
            toast("Détails de la séance réservée (à venir !)", { icon: '🧑‍🎓' });
            return;
        }

        // Sinon, c'est une disponibilité libre qu'on peut modifier/supprimer
        setSelectedEvent(event);
        setIsEditModalOpen(true);
    };
    
    return (
        <div className="bg-white p-6 rounded-lg flex flex-col gap-15 relative">
            <div>
                <h3 className="text-xl font-bold text-neutral">Calendrier</h3>
                <div className="grow h-[3px]  bg-[#F6F6F6] my-5"></div>
            </div> 

            <AvailabilityCalendar 
                availabilities={availabilities}
                onAddClick={() => setIsAddModalOpen(true)} // On ouvre la modale d'ajout
                onSelectEvent={handleEventClick} // On ouvre la modale de modification
            />

            <AddDisponibilityModal 
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSave={handleAddDisponibility}
            />

            <EditDisponibilityModal 
                isOpen={isEditModalOpen}
                onClose={() => { setIsEditModalOpen(false); setSelectedEvent(null); }}
                onSave={handleUpdateDisponibility}
                onDelete={handleDeleteDisponibility}
                eventData={selectedEvent}
            />
        </div>
    )
}