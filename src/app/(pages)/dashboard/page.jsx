'use client'

import { redirect } from 'next/navigation'
import { useAuthUser } from '@/components/providers/userProvider'

export default function ClientRedirect() {
    const authUser = useAuthUser()
    if (authUser.role === 'STUDENT') {
        redirect('/dashboard/children-session-requests')
    } else if (authUser.role === 'PARENT') {
        redirect('/dashboard/session-requests')
    } else if (authUser.role === 'PROFESSOR') {
        redirect('/dashboard/calendar')
    } else if (authUser.role === 'ADMIN') {
        redirect('/dashboard/users')
    }
}   