"use client"

// import MyCalendar from "@/components/ui/Calendar";
import { useParams, useRouter } from "next/navigation";

export default function ProfProfilePage(){
    const prof_id = (useParams()).id
    return (
        <>
            {/*<MyCalendar/>*/}
            <p>{prof_id}</p>
        </>
    )
}