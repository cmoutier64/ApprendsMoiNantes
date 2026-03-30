"use client"
import { useState, useEffect } from "react";
import { useAuthUser } from "@/components/providers/userProvider";
import { disponibilityService } from "@/services/DisponibilityService";
import AvailabilityCalendar from "@/components/calendar/Calendar";
import AddDisponibilityModal from "@/components/calendar/AddDisponibilityModal";
import EditDisponibilityModal from "@/components/calendar/EditDisponibilityModal";
import MenuTitleLine from "@/components/MenuTitleLine";
import toast from "react-hot-toast";

export default function ProfCalendar(){
    
    return (
            <MenuTitleLine> Calendrier </MenuTitleLine>
    )
}