"use client"

import { Calendar, dateFnsLocalizer } from "react-big-calendar"
import { format, parse, startOfWeek, getDay } from "date-fns"
import fr from "date-fns/locale/fr"
import "react-big-calendar/lib/css/react-big-calendar.css"
import toast from "react-hot-toast"
import { useMemo } from "react"

const locales = { fr }

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales
})

export default function AvailabilityCalendar() {

  // Exemple : créneaux disponibles
  const availableSlots = [
    {
      start: new Date(2026, 2, 17, 18, 0),
      end: new Date(2026, 2, 17, 20, 0),
      title: "Disponible"
    },
    {
      start: new Date(2026, 2, 18, 14, 0),
      end: new Date(2026, 2, 7, 16, 0),
      title: "Disponible"
    },
    {
      start: new Date(2026, 2, 18, 17, 0),
      end: new Date(2026, 2, 18, 21, 0),
      title: "Disponible"
    }
  ]

  function handleSelect(slot) {
    console.log(slot)
    // Vérifie si le slot correspond à un créneau disponible
    const matched = availableSlots.find(s =>
      slot.start >= s.start && slot.end <= s.end
    )
    
    if (matched) {
      toast.success(`Créneau réservé : ${slot.start.toLocaleTimeString()} - ${slot.end.toLocaleTimeString()}`)
      // Ici tu peux appeler ton API pour créer la réservation
    } else {
      toast.error("Créneau indisponible")
    }
  }

  const messages = {
    previous: "Précédent",
    next: "Suivant",
    today: "Aujourd’hui",
    month: "Mois",
    week: "Semaine",
    day: "Jour",
    date: "Date",
    time: "Heure",
    event: "Événement",
    noEventsInRange: "Aucun événement dans cette période",
  }

  return (
    <div className="w-[70%] h-[80%]">

      <Calendar
        localizer={localizer}
        events={availableSlots}          // seules les disponibilités sont visibles
        startAccessor="start"
        endAccessor="end"
        defaultView="week"
        selectable
        onSelectSlot={handleSelect}
        onSelectEvent={handleSelect}
        views={["week", "day"]}
        step={30}
        timeslots={2}
        min={new Date(2026, 1, 9, 8, 0)}
        max={new Date(2026, 2, 11, 22, 0)}
        messages={messages}
      />

    </div>
  )
}