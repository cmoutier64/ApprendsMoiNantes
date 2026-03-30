"use client"

import {useEffect, useState } from "react"
import { Calendar, dateFnsLocalizer, Views } from "react-big-calendar"
import { format, parse, startOfWeek, getDay } from "date-fns"
import fr from "date-fns/locale/fr"
import "react-big-calendar/lib/css/react-big-calendar.css"
import "./Calendar.css"
import toast from "react-hot-toast"

const locales = { fr }

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: (date) => startOfWeek(date, { weekStartsOn: 1 }),
  getDay,
  locales
})

console.log(localizer)

// Messages entièrement en français
const messages = {
  allDay: "Toute la journée",
  previous: "<",
  next: ">",
  today: "Aujourd'hui",
  month: "Mois",
  week: "Semaine",
  day: "Jour",
  agenda: "Agenda",
  date: "Date",
  time: "Heure",
  event: "Créneau",
  noEventsInRange: "Aucune disponibilité pour cette période",
  showMore: (total) => `+ ${total} événement(s) supplémentaire(s)`
}

const formats = {
  dayRangeHeaderFormat: ({ start, end }, culture, local) => {
    return `${local.format(start, "EEEE d MMMM yyyy", culture)} – ${local.format(end, "EEEE d MMMM yyyy", culture)}`
  },
  dayFormat: "EEE d"
}

/**
 * Composant de calendrier pour afficher et sélectionner des disponibilités.
 * @param {Array} availabilities - Liste des créneaux (ex: [{ start: Date, end: Date, title: String }])
 * @param {Function} onSelectSlot - Action déclenchée à la sélection d'une case vide
 * @param {Function} onSelectEvent - Action déclenchée au clic sur une disponibilité existante
 * @param {Function} onAddClick - Action pour le bouton "Saisir une disponibilité" du header
 */
export default function AvailabilityCalendar({ 
  availabilities = [], 
  //onSelectSlot, 
  onSelectEvent,
  onAddClick
}) {
  
  // État local pour faire fonctionner correctement les boutons de navigation Précédent/Suivant
const [currentDate, setCurrentDate] = useState(null)

useEffect(() => {
  setCurrentDate(new Date())
}, [])



  // Barre d'outils personnalisée (en-tête du calendrier)
  const CustomToolbar = (toolbar) => {
    const goToBack = () => { toolbar.onNavigate('PREV') }
    const goToNext = () => { toolbar.onNavigate('NEXT') }
    const goToCurrent = () => { toolbar.onNavigate('TODAY') }

    return (
      <div className="rbc-toolbar !mb-6 flex justify-between items-center w-full">
        <span className="rbc-btn-group">
          <button type="button" onClick={goToBack}>{'<'}</button>
          <button type="button" onClick={goToCurrent}>aujourd'hui</button>
          <button type="button" onClick={goToNext}>{'>'}</button>
        </span>
        
        <div className="flex items-center gap-6">
          <span className="rbc-toolbar-label font-bold text-lg text-neutral capitalize m-0">
            {toolbar.label}
          </span>
          <button 
            type="button" 
            onClick={onAddClick || (() => toast.success("Ouverture de l'ajout de créneau"))}
            className="addDisponibility"
            style={{  }}
          >
            <i className="fa fa-plus mr-2"></i> Saisir une disponibilité
          </button>
        </div>
      </div>
    )
  }

  // Injection dynamique de classes CSS spéciales dans Calendar.css
  const eventStyleGetter = (event, start, end, isSelected) => {
    if (event.type === 'session') {
      return { className: 'rbc-event-session' }
    }
    return { className: 'rbc-event-disponibility' }
  }

  // Composant React injecté pour l'intérieur d'un bloc d'événement
  const DisponibilityEvent = ({ event }) => {
    // Formater "9:00 - 19:30"
    const startTime = event.start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const endTime = event.end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

    if (event.type === 'session') {
      return (
        <div className="flex flex-col h-full overflow-hidden p-[6px] text-left event-session">
          <div className="flex text-white items-center gap-[6px] text-[13px] mb-[2px] font-bold">
            <i className="fa-solid fa-graduation-cap text-[11px]"></i>
            <span className="leading-tight">Séance réservée</span>
          </div>
          <div className="text-gray-200 text-xs font-normal">
            {event.studentName || `${startTime} - ${endTime}`}
          </div>
        </div>
      )
    }

    // Affichage par défaut d'une disponibilité pure
    return (
      <div className="flex flex-col mt-2 h-full overflow-hidden p-[2px] text-left event-disponibility">
        <div className="flex text-neutral justify-center items-center gap-[6px] text-[15px]">
          {event.is_recurring ? (
            <i className="fa-solid fa-arrows-rotate text-neutral text-[11px]"></i>
          ) : (
            ""
          )}
          <span className="leading-tight font-medium">Disponibilité</span>
        </div>
      </div>
    )
  }

  // const handleSelectSlot = (slotInfo) => {
  //   if (onSelectSlot) {
  //     onSelectSlot(slotInfo)
  //   } else {
  //     console.log("Zone vide sélectionnée :", slotInfo)
  //     toast(`Créneau sélectionné : ${slotInfo.start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`, { icon: '🗓️' })
  //   }
  // }

  const handleSelectEvent = (event) => {
    if (onSelectEvent) {
      onSelectEvent(event)
    } else {
      console.log("Créneau cliqué :", event)
      toast.success("Disponibilité sélectionnée")
    }
  }

  return (
    <div className="w-full h-[600px] text-neutral bg-white rounded-xl p-4 flex flex-col relative">
      <Calendar
        culture="fr"
        localizer={localizer}
        events={availabilities}
        startAccessor="start"
        endAccessor="end"
        date={currentDate}
        onNavigate={(date) => setCurrentDate(date)}
        defaultView={Views.WEEK}
        views={[Views.WEEK]} // Ne garder que la vue Semaine retire automatiquement les boutons de droite ("Mois", "Semaine", "Jour")
        formats={formats}
        selectable={false}
        onSelectEvent={handleSelectEvent}
        step={30}
        timeslots={2}
        min={new Date(0, 0, 0, 8, 0, 0)} // Début à 8h
        max={new Date(0, 0, 0, 22, 0, 0)} // Fin à 22h
        messages={messages}
        eventPropGetter={eventStyleGetter}
        components={{
          event: DisponibilityEvent,
          toolbar: CustomToolbar
        }}
      />
    </div>
  )
}