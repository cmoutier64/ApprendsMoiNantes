"use client"
import { useState, useEffect } from "react";
import { useAuthUser } from "@/components/providers/userProvider";
import { disponibilityService } from "@/services/DisponibilityService";
import { profileService } from "@/services/ProfileService";
import { sessionService } from "@/services/SessionService";
import AvailabilityCalendar from "@/components/calendar/Calendar";
import AddDisponibilityModal from "@/components/calendar/AddDisponibilityModal";
import EditDisponibilityModal from "@/components/calendar/EditDisponibilityModal";
import MenuTitleLine from "@/components/MenuTitleLine";
import toast from "react-hot-toast";

export default function AvailabilitiesPage() {
    const [availabilities, setAvailabilities] = useState([])
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    
    // Nouveaux états pour les filtres "Voir Disponibilités" et "Voir Cours"
    const [showDispo, setShowDispo] = useState(true);
    const [showCours, setShowCours] = useState(true);

    const authUser = useAuthUser();

    const loadAvailabilities = async (profileId) => {
        const dispoData = await disponibilityService.getByProfileId(profileId);
        const sessionsData = await profileService.fetchSessionsByProfileId(profileId);
        
        let expandedEvents = [];

        if (dispoData) {
            dispoData.forEach(item => {
                const baseStart = new Date(item.start_time);
                const baseEnd = new Date(item.end_time);

                if (item.is_recurring) {
                    for (let i = 0; i < 52; i++) {
                        const nextStart = new Date(baseStart.getTime() + (i * 7 * 24 * 60 * 60 * 1000));
                        const nextEnd = new Date(baseEnd.getTime() + (i * 7 * 24 * 60 * 60 * 1000));
                        
                        expandedEvents.push({
                            ...item,
                            id: `avail_${item.id}_${i}`,
                            original_id: item.id,
                            start: nextStart,
                            end: nextEnd,
                            title: "Récurrent",
                            type: "availability"
                        });
                    }
                } else {
                    expandedEvents.push({
                        ...item,
                        id: `avail_${item.id}`,
                        original_id: item.id,
                        start: baseStart,
                        end: baseEnd,
                        title: "Disponible",
                        type: "availability"
                    });
                }
            });
        }
        
        if (sessionsData) {
            const validatedSessions = sessionsData.filter(s => s.status === 'VALIDEE'); 
            console.log(validatedSessions);
            
            for (const session of validatedSessions) {
                const students = await sessionService.getStudentsInSessionById(session.id);
                // Construction de la chaîne : Prénom (Niveau), Prénom2 (Niveau2)
                const studentsInfo = students.map(s => `${s.firstname}${s.level ? ` (${s.level})` : ''}`).join(", ");
                
                // On essaie de récupérer le nom de la matière si possible sinon le titre
                const subjectName = session.subject_name || session.subject || session.title;

                expandedEvents.push({
                    ...session,
                    id: `session_${session.id}`,
                    original_id: session.id,
                    start: new Date(session.start_time),
                    end: new Date(session.end_time),
                    type: "session",
                    studentName: studentsInfo,
                    subject: subjectName
                });
            }
        }

        setAvailabilities(expandedEvents);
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
            return;
        }

        // Sinon, c'est une disponibilité libre qu'on peut modifier/supprimer
        setSelectedEvent({
            ...event,
            id: event.original_id || event.id
        });
        setIsEditModalOpen(true);
    };

    const filteredAvailabilities = availabilities.filter(ev => {
        if (ev.type === 'availability') return showDispo;
        if (ev.type === 'session') return showCours;
        return true;
    });

    return (
        <div className="flex flex-col gap-4">
            <MenuTitleLine> Mon Calendrier </MenuTitleLine>

            <AvailabilityCalendar 
                availabilities={filteredAvailabilities}
                onAddClick={() => setIsAddModalOpen(true)} // On ouvre la modale d'ajout
                onSelectEvent={handleEventClick} // On ouvre la modale de modification
                showDispo={showDispo}
                setShowDispo={setShowDispo}
                showCours={showCours}
                setShowCours={setShowCours}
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