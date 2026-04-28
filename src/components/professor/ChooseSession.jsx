"use client";

import { useState, useEffect } from "react";
import { useAuthUser } from "@/components/providers/userProvider";
import { format, addDays, startOfWeek } from "date-fns";
import { fr } from "date-fns/locale";
import { disponibilityService } from "@/services/DisponibilityService";
import { sessionService } from "@/services/SessionService";
import { userService } from "@/services/UserService";
import toast from "react-hot-toast";

export default function ChooseSession({ professorId, subjects = [] }) {
    const authUser = useAuthUser();
    const [availabilities, setAvailabilities] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [children, setChildren] = useState([]);
    const [parentProfile, setParentProfile] = useState(null);

    const [selectedChildId, setSelectedChildId] = useState("");
    const [selectedSubjectId, setSelectedSubjectId] = useState("");

    const handleSessionSubmit = async () => {
        if (!selectedChildId || !selectedSubjectId) {
            toast.error("Veuillez sélectionner un enfant et une matière");
            return;
        }

        if (selection) {
            const selectedSubject = subjects.find(s => String(s.id) === String(selectedSubjectId));
            const childProfile = children.find(c => String(c.id) === String(selectedChildId));

            const sessionPayload = {
                prof_id: parseInt(professorId),
                parent_id: parseInt(parentProfile?.id || authUser?.profile_id || authUser?.id),
                student_id: parseInt(childProfile?.id),
                subject_id: parseInt(selectedSubjectId),
                title: `Session ${selectedSubject?.name || ''}`,
                start_time: new Date(selection.dayKey + " " + timeSlots[selection.startIndex]),
                end_time: new Date(selection.dayKey + " " + timeSlots[selection.endIndex]),
                visio: false, // À configurer si besoin plus tard
                price: parseFloat(selectedSubject?.price || 0)
            }

            const result = await sessionService.createSession(sessionPayload);
            if (result) {
                // Succès : on rafraîchit les dispos/sessions
                setSelection(null);
                setSelectedChildId("");
                setSelectedSubjectId("");
                getAllData();
            }
        }
    }

    async function getAllData() {
        if (authUser && professorId) {
            // 1. fetch availabilities from the professor
            const fetchedAvailabilities = await disponibilityService.getByProfileId(professorId);
            setAvailabilities(fetchedAvailabilities); 
            console.log("availabilities", fetchedAvailabilities);

            // 2. fetch sessions validated from the professor 
            const fetchedSessions = await sessionService.getSessions(professorId);
            const validatedSessions = fetchedSessions.filter(s => s.status === 'VALIDEE');
            setSessions(validatedSessions);

            // 3. fetch profiles for the logged-in user
            const profiles = await userService.fetchProfilesByParentId(authUser.id);
            if (profiles) {
                const parentProf = profiles.find(p => p.role === 'PARENT' || p.role === 'ADMIN');
                setParentProfile(parentProf);

                const students = profiles.filter(p => p.role === 'STUDENT');
                setChildren(students);
                // Pré-selectionner s'il n'y a qu'un enfant
                if (students.length === 1) {
                    setSelectedChildId(students[0].id.toString());
                }
            }
        } else {
            return []
        }
    }

    useEffect(() => {
        getAllData()
    }, [authUser, professorId])


    // === PARAMÈTRES ET VARIABLES MOCKÉES ===
    const [currentDate, setCurrentDate] = useState(new Date());

    // Génère les 7 jours de la semaine affichée
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // 1 = Lundi
    const days = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

    // Naviguer dans les semaines
    const goToPrevWeek = () => {
        const nextDate = addDays(currentDate, -7);
        const realCurrentWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
        const targetWeekStart = startOfWeek(nextDate, { weekStartsOn: 1 });

        if (targetWeekStart >= realCurrentWeekStart) {
            setCurrentDate(nextDate);
        }
    }
    const goToNextWeek = () => {
        setCurrentDate(addDays(currentDate, 7));
    }

    const startDateFormatted = format(days[0], "d MMM", { locale: fr });
    const endDateFormatted = format(days[6], "d MMM", { locale: fr });

    // Génère les créneaux toutes les 30 minutes
    const timeSlots = [];
    for (let h = 8; h <= 22; h++) {
        timeSlots.push(`${h.toString().padStart(2, '0')}:00`);
        if (h < 22) timeSlots.push(`${h.toString().padStart(2, '0')}:30`);
    }

    // === GESTION DE LA SÉLECTION ===
    const [selection, setSelection] = useState(null);
    const [expanded, setExpanded] = useState(false);

    const handleSlotClick = (dayKey, timeSlot) => {
        const timeIndex = timeSlots.indexOf(timeSlot);
        const MIN_SLOTS = 2; // 2 x 30min = 1h minimum

        if (isSlotSelected(dayKey, timeIndex)) {
            setSelection(null);
            return;
        }

        if (!selection || selection.dayKey !== dayKey) {
            setSelection({
                dayKey: dayKey,
                startIndex: timeIndex,
                endIndex: Math.min(timeIndex + MIN_SLOTS, timeSlots.length - 1)
            });
            return;
        }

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

    // Computations relatives aux matières et enfants
    const selectedChild = children.find(c => String(c.id) === selectedChildId);

    // On filtre les matières qui ont le même level_id que l'enfant sélectionné
    const availableSubjects = selectedChild
        ? subjects.filter(s => s.level === selectedChild.level)
        : [];

    useEffect(() => {
        // Reset la matière sélectionnée si l'enfant change et que la matière ne fait pas partie des nouvelles options
        if (selectedSubjectId && !availableSubjects.some(s => String(s.id) === selectedSubjectId)) {
            setSelectedSubjectId("");
        }
    }, [selectedChildId, availableSubjects, selectedSubjectId]);

    const activeSubject = availableSubjects.find(s => String(s.id) === selectedSubjectId);

    // Calcul de la durée en heures du créneau
    let hoursDuration = 0;
    if (selection) {
        hoursDuration = (selection.endIndex - selection.startIndex) / 2; // parce que des blocs de 30 mins
    }
    const totalPrice = activeSubject && selection ? parseFloat(activeSubject.price) * hoursDuration : 0;

    return (
        <div className="flex flex-col w-full bg-white rounded-xl py-6 relative">

        {authUser && availabilities.length === 0 && (
            <div className="flex flex-col italic text-lg items-center absolute top-0 left-0 w-full h-full bg-white/60 backdrop-blur-[3px] flex flex-col items-center justify-center z-1000">
                <p>Aucune disponibilité</p>
            </div>
        )}

            {/* En-tête Navigation */}
            <div className="flex items-center justify-between mb-8 px-2 border-b border-gray-100 pb-6">
                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <div className="flex border border-gray-200 rounded-lg overflow-hidden shrink-0">
                        <button onClick={goToPrevWeek} className="px-5 py-2 hover:bg-gray-50 border-r border-gray-200 text-gray-600 transition cursor-pointer">
                            <i className="fa-solid fa-chevron-left text-[13px]"></i>
                        </button>
                        <button onClick={goToNextWeek} className="px-5 py-2 hover:bg-gray-50 text-gray-600 transition cursor-pointer">
                            <i className="fa-solid fa-chevron-right text-[13px]"></i>
                        </button>
                    </div>
                    <div className="text-[17px] font-bold text-neutral">
                        Du {startDateFormatted} au {endDateFormatted} <span className="text-[#3b82f6] text-sm underline decoration-1 underline-offset-2 font-semibold">({format(new Date(), "OOOO")})</span>
                    </div>
                </div>
            </div>

            {/* LA GRILLE DES CRÉNEAUX */}
            <div className="relative w-full">
                {(!authUser || authUser?.role === 'STUDENT') && (
                    <div className="absolute inset-0 z-1000 bg-white/60 backdrop-blur-[2px] flex flex-col items-center justify-center rounded-xl">
                        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-blue-100 flex flex-col items-center gap-3 max-w-md text-center">
                            <i className="fa-solid fa-lock text-blue-500 text-4xl mb-2"></i>
                            <h3 className="text-xl font-bold text-slate-800">Réservation sécurisée</h3>
                            {!authUser ? (
                                <>
                                    <p className="text-gray-600 font-medium">Connectez-vous pour accéder au calendrier et réserver une session avec ce professeur.</p>
                                    <a href="/login" className="btn btn-primary text-white w-full mt-1">Se connecter</a>
                                </>
                            ) : (
                                <p className="text-gray-600 font-medium">L'accès au calendrier et la réservation de créneaux sont strictement réservés aux profils <strong>Parents</strong>.</p>
                            )}
                        </div>
                    </div>
                )}
                <div className={`flex w-full overflow-x-auto custom-scrollbar transition-all duration-300 ${expanded ? 'pb-6' : 'max-h-[340px] overflow-y-hidden'}`}>

                    {/* Colonne des Heures */}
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
                                    <div className="py-2 text-center mb-3">
                                        <span className="block text-[15px] font-bold text-neutral">
                                            {format(day, "EEEE", { locale: fr })}
                                        </span>
                                        <span className="block text-[13px] text-[#8e949e] font-medium mt-[2px]">
                                            {format(day, "dd MMM", { locale: fr }).replace('.', '')}
                                        </span>
                                    </div>

                                    <div className="flex flex-col gap-[8px] px-1 relative mt-1">
                                        {timeSlots.slice(0, -1).map((time, index) => {
                                            const selected = isSlotSelected(dayKey, index);

                                            let available = false;
                                            const [slotH, slotM] = time.split(':').map(Number);
                                            const slotStartMins = slotH * 60 + slotM;
                                            const slotEndMins = slotStartMins + 60;
                                            const dayOfWeek = day.getDay();

                                            const now = new Date();
                                            const isToday = day.getFullYear() === now.getFullYear() &&
                                                day.getMonth() === now.getMonth() &&
                                                day.getDate() === now.getDate();
                                            const nowMins = now.getHours() * 60 + now.getMinutes();

                                            if (isToday && slotStartMins < nowMins) {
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

                                            if (available) {
                                                const currentSlotStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), slotH, slotM).getTime();
                                                const currentSlotEnd = currentSlotStart + 60 * 60 * 1000;

                                                for (const session of sessions) {
                                                    const sStart = new Date(session.start_time).getTime();
                                                    const sEnd = new Date(session.end_time).getTime();

                                                    if (currentSlotStart < sEnd && currentSlotEnd > sStart) {
                                                        available = false;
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

                {authUser?.role === 'PARENT' && (
                    !expanded ? (
                        <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none flex items-end justify-center pb-1">
                            <button
                                onClick={() => setExpanded(true)}
                                className="pointer-events-auto text-[14px] font-bold text-white z-10 px-6 py-2 bg-neutral rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.15)] hover:-translate-y-0.5 transition-all cursor-pointer">
                                Voir plus
                            </button>
                        </div>
                    ) : (
                        <div className="w-full flex justify-center mt-2">
                            <button
                                onClick={() => setExpanded(false)}
                                className="cursor-pointer text-[14px] font-bold text-neutral hover:text-black px-6 py-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors font-semibold">
                                Voir moins
                            </button>
                        </div>
                    )
                )}
            </div>

            {/* VALIDATION DE LA SÉLECTION EN BAS */}
            {selection && authUser?.role === 'PARENT' && (
                <div className="mt-8 p-6 bg-white rounded-2xl flex flex-col md:flex-row items-stretch justify-between border border-gray-200 shadow-xl animate-in slide-in-from-bottom-2 fade-in sticky bottom-4 z-10 w-full mx-auto max-w-4xl gap-6">

                    {/* DETAILS DATE */}
                    <div className="flex-1 flex flex-col justify-center">
                        <div className="font-bold text-lg text-neutral mb-2 flex items-center gap-2">
                            Créneau sélectionné
                        </div>
                        <div className="text-[15px] text-gray-600 font-medium bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <span className="capitalize text-neutral font-semibold block mb-1">
                                {format(new Date(selection.dayKey), "EEEE d MMMM yyyy", { locale: fr })}
                            </span>
                            De <strong className="text-primary">{timeSlots[selection.startIndex]}</strong> à <strong className="text-primary">{timeSlots[selection.endIndex]}</strong>
                            <span className="ml-2 text-sm text-gray-500 font-normal">({hoursDuration}h)</span>
                        </div>
                    </div>

                    {/* SELECTIONS */}
                    <div className="flex-1 flex flex-col justify-center gap-3 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Pour quel enfant ?</label>
                            <select
                                className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary focus:border-primary block p-2.5 cursor-pointer"
                                value={selectedChildId}
                                onChange={(e) => setSelectedChildId(e.target.value)}
                            >
                                <option value="" disabled>-- Choisir un enfant --</option>
                                {children.map(child => (
                                    <option key={child.id} value={child.id}>{child.firstname} (Niveau: {child.level})</option>
                                ))}
                            </select>
                            {children.length === 0 && (
                                <p className="text-xs text-red-500 mt-1">Vous n'avez pas de profil enfant associé à ce compte pour réserver.</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Matière</label>
                            <select
                                className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary focus:border-primary block p-2.5 cursor-pointer disabled:opacity-50"
                                value={selectedSubjectId}
                                onChange={(e) => setSelectedSubjectId(e.target.value)}
                                disabled={!selectedChildId || availableSubjects.length === 0}
                            >
                                <option value="" disabled>-- Choisir une matière --</option>
                                {availableSubjects.map(sub => (
                                    <option key={sub.id} value={sub.id}>{sub.name} - {sub.price}€/h</option>
                                ))}
                            </select>
                            {selectedChildId && availableSubjects.length === 0 && (
                                <p className="text-xs text-red-500 mt-1">Le professeur n'enseigne aucune matière pour ce niveau.</p>
                            )}
                        </div>
                    </div>

                    {/* PRIX ET BOUTON */}
                    <div className="flex flex-row md:flex-col items-center justify-between md:justify-center border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6 min-w-[150px]">
                        <div className="text-center w-full mb-0 md:mb-4">
                            <span className="block text-xs uppercase text-gray-500 font-bold tracking-wider mb-1">Total à régler</span>
                            <span className={`text-2xl font-black ${totalPrice > 0 ? 'text-neutral' : 'text-gray-300'}`}>
                                {totalPrice > 0 ? `${totalPrice} €` : '-'}
                            </span>
                        </div>
                        <button
                            className="cursor-pointer w-full px-6 py-3 bg-primary text-white font-bold rounded-xl shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-md transition-all active:scale-95"
                            onClick={handleSessionSubmit}
                            disabled={!selectedChildId || !selectedSubjectId}
                        >
                            <span className="flex items-center justify-center gap-2">
                                Valider
                                <i className="fa-solid fa-arrow-right"></i>
                            </span>
                        </button>
                    </div>

                </div>
            )}
        </div>
    );
}
