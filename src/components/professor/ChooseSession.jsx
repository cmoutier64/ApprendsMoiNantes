"use client";

import { useState, useEffect } from "react";
import { useAuthUser } from "@/components/providers/userProvider";
import { format, addDays, startOfWeek } from "date-fns";
import { fr } from "date-fns/locale";
import { disponibilityService } from "@/services/DisponibilityService";
import { sessionService } from "@/services/SessionService";


export default function ChooseSession({ professorId }) {
    const authUser = useAuthUser();
    const [availabilities, setAvailabilities] = useState([]);
    const [sessions, setSessions] = useState([]);
    const handleSessionSubmit = () => {

        if (selection) {


            const session = {
                prof_id: parseInt(professorId),
                parent_id: parseInt(authUser?.id),
                subject_id: 1,
                title: "Session",
                start_time: new Date(selection.dayKey + " " + timeSlots[selection.startIndex]),
                end_time: new Date(selection.dayKey + " " + timeSlots[selection.endIndex]),
                visio: false,
                price: 0
            }

            sessionService.createSession(session);
        }
    }

    /**
     * 
     * @returns {Array} Array of availabilities
     */
    async function getAllAvailabilities() {
        if (authUser && professorId) {
            //1. fetch availabilities from the professor
            const fetchedAvailabilities = await disponibilityService.getByProfileId(professorId);
            setAvailabilities(fetchedAvailabilities);
            console.log(fetchedAvailabilities);

            //2. fetch sessions validated from the professor 
            const fetchedSessions = await sessionService.getSessions(professorId);
            const validatedSessions = fetchedSessions.filter(s => s.status === 'VALIDEE');
            setSessions(validatedSessions);

        } else {
            return []
        }
    }

    useEffect(() => {
        getAllAvailabilities()
    }, [authUser])


    // === 1. PARAMÈTRES ET VARIABLES MOCKÉES ===
    const [currentDate, setCurrentDate] = useState(new Date());

    // Génère les 7 jours de la semaine affichée
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // 1 = Lundi
    const days = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

    // Naviguer dans les semaines
    const goToPrevWeek = () => {
        const nextDate = addDays(currentDate, -7);

        // Bloquer l'accès aux semaines passées par rapport à aujourd'hui
        const realCurrentWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
        const targetWeekStart = startOfWeek(nextDate, { weekStartsOn: 1 });

        // On autorise la navigation uniquement si la semaine ciblée n'est pas antérieure à la semaine actuelle
        if (targetWeekStart >= realCurrentWeekStart) {
            setCurrentDate(nextDate);
        }
    }
    const goToNextWeek = () => {
        setCurrentDate(addDays(currentDate, 7));
    }

    // Formater la date en haut "Du XX au YY"
    const startDateFormatted = format(days[0], "d MMM", { locale: fr });
    const endDateFormatted = format(days[6], "d MMM", { locale: fr });

    // Génère les créneaux toutes les 30 minutes (08:00, 08:30, 09:00...)
    const timeSlots = [];
    for (let h = 8; h <= 22; h++) {
        timeSlots.push(`${h.toString().padStart(2, '0')}:00`);
        if (h < 22) timeSlots.push(`${h.toString().padStart(2, '0')}:30`);
    }

    // === 2. GESTION DE LA SÉLECTION ===
    const [selection, setSelection] = useState(null);
    const [expanded, setExpanded] = useState(false);

    const handleSlotClick = (dayKey, timeSlot) => {
        const timeIndex = timeSlots.indexOf(timeSlot);
        const MIN_SLOTS = 2; // 2 x 30min = 1h minimum

        // Si on clique sur un créneau déjà sélectionné, on annule tout
        if (isSlotSelected(dayKey, timeIndex)) {
            setSelection(null);
            return;
        }

        // Nouvelle sélection (ou changement de jour) : minimum 1h dès le premier clic
        if (!selection || selection.dayKey !== dayKey) {
            setSelection({
                dayKey: dayKey,
                startIndex: timeIndex,
                endIndex: Math.min(timeIndex + MIN_SLOTS, timeSlots.length - 1)
            });
            return;
        }

        // Extension : le slot cliqué = heure de fin, minimum 1h garanti
        const minIndex = Math.min(selection.startIndex, timeIndex);
        const maxIndex = Math.max(selection.startIndex, timeIndex);

        setSelection({
            dayKey: dayKey,
            startIndex: minIndex,
            endIndex: Math.min(Math.max(minIndex + MIN_SLOTS, maxIndex), timeSlots.length - 1)
        });
    };

    const isSlotSelected = (dayKey, timeIndex) => {
        if (!selection || selection.dayKey !== dayKey) return false;
        return timeIndex >= selection.startIndex && timeIndex < selection.endIndex;
    };

    return (
        <div className="flex flex-col w-full bg-white rounded-xl py-6 relative">

            {/* En-tête Navigation (calqué sur l'image) */}
            <div className="flex items-center justify-between mb-8 px-2 border-b border-gray-100 pb-6">
                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <div className="flex border border-gray-200 rounded-lg overflow-hidden shrink-0">
                        <button onClick={goToPrevWeek} className="px-5 py-2 hover:bg-gray-50 border-r border-gray-200 text-gray-600 transition">
                            <i className="fa-solid fa-chevron-left text-[13px]"></i>
                        </button>
                        <button onClick={goToNextWeek} className="px-5 py-2 hover:bg-gray-50 text-gray-600 transition">
                            <i className="fa-solid fa-chevron-right text-[13px]"></i>
                        </button>
                    </div>
                    <div className="text-[17px] font-bold text-neutral">
                        Du {startDateFormatted} au {endDateFormatted} <span className="text-[#3b82f6] text-sm   underline decoration-1 underline-offset-2 font-semibold">({format(new Date(), "OOOO")})</span>
                    </div>
                </div>

            </div>

            {/* LA GRILLE DES CRÉNEAUX */}
            <div className="relative w-full">
                <div className={`flex w-full overflow-x-auto custom-scrollbar transition-all duration-300 ${expanded ? 'pb-6' : 'max-h-[340px] overflow-y-hidden'}`}>

                    {/* Colonne des Heures (Fixe à gauche, alignement absolu) */}
                    <div className="flex flex-col min-w-[50px] flex-none border-r border-gray-100 pr-2 mr-2">
                        <div className="py-2 text-right mb-3">
                            <span className="block text-[15px] font-bold text-transparent">H</span>
                            <span className="block text-[13px] text-transparent mt-[2px]">&nbsp;</span>
                        </div>
                        <div className="relative w-full mt-1" style={{ height: `${timeSlots.length * 48}px` }}>
                            {timeSlots.map((time, index) => (
                                <div
                                    key={`label-${time}`}
                                    className="absolute right-0 text-[13px] font-bold text-[#8e949e] -translate-y-1/2"
                                    style={{ top: `${index * 48}px` }}
                                >
                                    {time}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex w-full gap-3">
                        {days.map((day) => {
                            const dayKey = format(day, "yyyy-MM-dd");

                            return (
                                <div key={dayKey} className="flex flex-col min-w-[100px] flex-1">
                                    {/* En-tête de la colonne jour */}
                                    <div className="py-2 text-center mb-3">
                                        <span className="block text-[15px] font-bold text-neutral">
                                            {format(day, "EEEE", { locale: fr })}
                                        </span>
                                        <span className="block text-[13px] text-[#8e949e] font-medium mt-[2px]">
                                            {format(day, "dd MMM", { locale: fr }).replace('.', '')}
                                        </span>
                                    </div>

                                    {/* Liste déroulante des horaires de ce jour */}
                                    <div className="flex flex-col gap-[8px] px-1 relative mt-1">
                                        {timeSlots.slice(0, -1).map((time, index) => {
                                            const selected = isSlotSelected(dayKey, index);

                                            // === VÉRIFICATION DE LA DISPONIBILITÉ ===
                                            let available = false;
                                            const [slotH, slotM] = time.split(':').map(Number);
                                            const slotStartMins = slotH * 60 + slotM;
                                            const slotEndMins = slotStartMins + 60; // 1 heure de créneau
                                            const dayOfWeek = day.getDay();

                                            // === MASQUER LES CRÉNEAUX PASSÉS (aujourd'hui uniquement) ===
                                            const now = new Date();
                                            const isToday = day.getFullYear() === now.getFullYear() &&
                                                day.getMonth() === now.getMonth() &&
                                                day.getDate() === now.getDate();
                                            const nowMins = now.getHours() * 60 + now.getMinutes();
                                            if (isToday && slotStartMins < nowMins) {
                                                // Créneau passé : on affiche un tiret gris sans interaction
                                                return (
                                                    <div key={`${dayKey}-${time}`} className="h-[40px] rounded-xl flex items-center justify-center text-gray-200 font-bold bg-transparent">
                                                        —
                                                    </div>
                                                );
                                            }

                                            for (const avail of availabilities) {
                                                const availStart = new Date(avail.start_time);
                                                const availEnd = new Date(avail.end_time);
                                                const startMins = availStart.getHours() * 60 + availStart.getMinutes();
                                                const endMins = availEnd.getHours() * 60 + availEnd.getMinutes();

                                                if (avail.is_recurring) {
                                                    if (availStart.getDay() === dayOfWeek) {
                                                        if (slotStartMins >= startMins && slotEndMins <= endMins) {
                                                            available = true; break;
                                                        }
                                                    }
                                                } else {
                                                    if (availStart.getFullYear() === day.getFullYear() &&
                                                        availStart.getMonth() === day.getMonth() &&
                                                        availStart.getDate() === day.getDate()) {
                                                        if (slotStartMins >= startMins && slotEndMins <= endMins) {
                                                            available = true; break;
                                                        }
                                                    }
                                                }
                                            }

                                            // === VÉRIFICATION DU CHEVAUCHEMENT AVEC LES SESSIONS VALIDÉES ===
                                            if (available) {
                                                const currentSlotStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), slotH, slotM).getTime();
                                                const currentSlotEnd = currentSlotStart + 60 * 60 * 1000; // +1h

                                                for (const session of sessions) {
                                                    const sStart = new Date(session.start_time).getTime();
                                                    const sEnd = new Date(session.end_time).getTime();

                                                    if (currentSlotStart < sEnd && currentSlotEnd > sStart) {
                                                        available = false; // Chevauchement avec une session existante
                                                        break;
                                                    }
                                                }
                                            }

                                            if (!available && !selected) {
                                                return (
                                                    <div key={`${dayKey}-${time}`} className="h-[40px] rounded-xl flex items-center justify-center text-gray-300 font-bold bg-transparent">
                                                        —
                                                    </div>
                                                );
                                            }

                                            return (
                                                <button
                                                    key={`${dayKey}-${time}`}
                                                    onClick={() => handleSlotClick(dayKey, time)}
                                                    className={`h-[40px] rounded-xl flex items-center justify-center w-full text-[14px] font-semibold transition-colors hover:cursor-pointer
                                                    ${selected
                                                            ? 'bg-[#f19138] text-white shadow-sm'
                                                            : 'bg-gray-300 text-white hover:bg-[#E5E7EB]'
                                                        }
                                                `}
                                                >
                                                    {time}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* VOIR PLUS / VOIR MOINS GLOBAL */}
                {!expanded ? (
                    <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none flex items-end justify-center pb-1">
                        <button
                            onClick={() => setExpanded(true)}
                            className="pointer-events-auto text-[14px] font-bold text-white z-10 px-6 py-2 bg-neutral rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.15)] hover:-translate-y-0.5 transition-all hover:cursor-pointer">
                            Voir plus
                        </button>
                    </div>
                ) : (
                    <div className="w-full flex justify-center mt-2">
                        <button
                            onClick={() => setExpanded(false)}
                            className="hover:cursor-pointer text-[14px] font-bold text-neutral hover:text-black px-6 py-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors font-semibold">
                            Voir moins
                        </button>
                    </div>
                )}
            </div>

            {/* VALIDATION DE LA SÉLECTION EN BAS */}
            {selection && (
                <div className="mt-4 p-5 bg-white rounded-2xl flex items-center justify-between border-2 border-gray-200 shadow-lg animate-in slide-in-from-bottom-2 fade-in sticky bottom-4 z-10 w-full mx-auto max-w-4xl">
                    <div>
                        <div className="font-bold text-lg text-neutral">Créneau sélectionné :</div>
                        <div className="text-[15px] mt-1 text-gray-600 font-medium">
                            <span className="capitalize">{format(new Date(selection.dayKey), "EEEE d MMMM yyyy", { locale: fr })}</span> <br />
                            De <strong className="text-neutral">{timeSlots[selection.startIndex]}</strong> à <strong className="text-neutral">{timeSlots[selection.endIndex]}</strong>
                        </div>
                    </div>
                    <button className="hover:cursor-pointer px-8 py-3 bg-primary text-white font-bold rounded-xl shadow-md hover:opacity-90 transition transform hover:scale-105" onClick={handleSessionSubmit}>
                        Confirmer
                    </button>
                </div>
            )}
        </div>
    );
}