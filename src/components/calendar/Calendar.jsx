"use client"

import { useEffect, useState } from "react"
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
  onAddClick,
  showDispo,
  setShowDispo,
  showCours,
  setShowCours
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
      <>
      {/* Légende reproduisant le modèle ergonomique */}
      <div className="flex items-center justify-center gap-8 py-4 mb-4 rounded-md bg-white shadow-sm w-full max-w-2xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded" style={{ backgroundColor: "#d1f2d6", border: "1px solid #a3e4b0" }}></div>
          <span className="text-[13px] font-medium">Disponibilités</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded" style={{ backgroundColor: "#1a73e8" }}></div>
          <span className="text-[13px] font-medium">Cours Planifié</span>
        </div>
      </div>
      <div className="rbc-toolbar !mb-6 flex justify-between items-center w-full"> 

      
        <span className="rbc-btn-group mb-8">
          <button type="button" onClick={goToBack}>{'<'}</button>
          <button type="button" onClick={goToCurrent}>Aujourd'hui</button>
          <button type="button" onClick={goToNext}>{'>'}</button>
        </span>

        <div className="flex items-center gap-6">
          {/* Toggles ajoutés */}
          <div className="flex items-center gap-4 pl-4 border-l border-gray-200">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="toggle toggle-sm bg-[#1a73e8] border-[#1a73e8] hover:bg-[#1557b0]" style={{ backgroundColor: showDispo ? '#1a73e8' : '' }} checked={showDispo} onChange={(e) => setShowDispo(e.target.checked)} />
              <span className="text-sm font-medium">Voir Disponibilités</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="toggle toggle-sm bg-[#1a73e8] border-[#1a73e8] hover:bg-[#1557b0]" style={{ backgroundColor: showCours ? '#1a73e8' : '' }} checked={showCours} onChange={(e) => setShowCours(e.target.checked)} />
              <span className="text-sm font-medium">Voir Cours</span>
            </label>
          </div>
          <span className="rbc-toolbar-label font-bold text-lg text-neutral capitalize m-0">
            {toolbar.label}
          </span>



          <button
            type="button"
            onClick={onAddClick || (() => toast.success("Ouverture de l'ajout de créneau"))}
            className="addDisponibility"
            style={{}}
          >
            <i className="fa fa-plus mr-2"></i> Saisir une disponibilité
          </button>
        </div>
      </div>
    </>)
  }

  // Injection dynamique de classes CSS spéciales dans Calendar.css
  const eventStyleGetter = (event, start, end, isSelected) => {
    if (event.type === 'session') {
      return { className: 'rbc-event-session' }
    }
    return { className: 'rbc-event-disponibility' }
  }

  const DisponibilityEvent = ({ event }) => {
    if (event.type === 'session') {
      const subjectText = event.subject ? `${event.subject}` : "Cours Planifié";
      const startTime = event.start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      const endTime = event.end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

      // Affiche la matière, les élèves (et leur niveau) ainsi que les horaires
      return (
        <div className="flex flex-col h-full w-full justify-between p-1 text-left text-white overflow-hidden" title={event.studentName ? `Élèves : ${event.studentName}\nHoraires : ${startTime} - ${endTime}` : ""}>
          <div className="flex flex-col w-full min-w-0">
            <span className="text-[13px] font-bold leading-tight truncate block w-full">
              {subjectText}
            </span>
            {event.studentName && (
              <span className="text-[11px] font-medium opacity-90 leading-tight mt-0.5 truncate block w-full">
                {event.studentName}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold opacity-80 mt-auto truncate block w-full">
            {startTime} - {endTime}
          </span>
        </div>
      )
    }

    // Affichage par défaut d'une disponibilité pure (aucun texte, fond géré dans le CSS)
    return (
      <div className="w-full h-full group relative" title="Disponibilité pour réservation">
        {event.is_recurring && (
          <div className="absolute top-[3px] right-[4px] opacity-60 text-[#273848] z-20" title="Disponibilité récurrente">
            <i className="fa-solid fa-arrows-rotate text-[11px]"></i>
          </div>
        )}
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