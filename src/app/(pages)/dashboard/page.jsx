'use client'

import { redirect } from 'next/navigation'

export default function ClientRedirect() {
    redirect('/dashboard/session-requests')
}   