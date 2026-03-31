"use client"

import MenuTitleLine from "@/components/MenuTitleLine";
import { sessionService } from "@/services/SessionService";
import { useAuthUser } from "@/components/providers/userProvider";
import {useState, useEffect} from "react";
import DropDownCard from "@/components/ui/DropDownCard";

export default function SessionRequestsPage() {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = useAuthUser();
    useEffect(() => {
        const getSessions = async () => {
            const data = await sessionService.getSessions(user.id)    
            setSessions(data);
            setLoading(false);
        }
        getSessions();
    }, []);
    console.log(sessions);


    return (
        <>
            <MenuTitleLine> Demandes de sessions </MenuTitleLine>
            {loading ? 
            <div className="flex justify-center items-center h-full">
                <span className="loading loading-spinner text-primary loading-xl"></span>
            </div> : <div>
                
            </div>
            }
        </>
    )   
}