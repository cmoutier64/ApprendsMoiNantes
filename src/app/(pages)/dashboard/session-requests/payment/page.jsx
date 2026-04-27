"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import MenuTitleLine from "@/components/MenuTitleLine";
import { sessionService } from "@/services/SessionService";
import toast from "react-hot-toast";
import SessionRequestCard from "@/components/requests/SessionRequestCard";

export default function PaymentPage() {
    const router = useRouter();
    const [requests, setRequests] = useState([]);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        const storedRequests = localStorage.getItem('paymentRequests');
        if (storedRequests) {
            try {
                const parsedRequests = JSON.parse(storedRequests);
                setRequests(parsedRequests);

                // Calculate total
                const sum = parsedRequests.reduce((acc, req) => {
                    const diffInMs = new Date(req.end_time) - new Date(req.start_time);
                    const durationInHours = diffInMs / (1000 * 60 * 60);
                    return acc + ((Number(req.price) || 0) * durationInHours);
                }, 0);
                setTotal(sum);
            } catch (error) {
                console.error("Error parsing stored requests:", error);
            }
        } else {
            // Redirect back if no requests are found
            router.push('/dashboard/session-requests');
        }
    }, [router]);

    const handleConfirm = async () => {
        try {
            await Promise.all(
                requests.map(req => sessionService.updateSession(req.id, { status: "VALIDEE" }))
            );
            toast.success("Paiement effectué avec succès !");
            localStorage.removeItem('paymentRequests');
            router.push('/dashboard/session-requests');
        } catch (error) {
            console.error("Erreur lors du paiement:", error);
            toast.error("Erreur lors du paiement");
        }
    };



    if (requests.length === 0) {
        return (
            <div className="flex justify-center p-10">
                <span className="loading loading-spinner text-primary"></span>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full min-h-0">
            <MenuTitleLine> Récapitulatif de paiement </MenuTitleLine>

            <div className="flex flex-col md:flex-row gap-8 flex-1 min-h-0">
                {/* Details Section */}
                <div className="flex-1 flex flex-col min-h-0">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 border-b border-gray-200 pb-2 shrink-0">
                        Détails des sessions ({requests.length})
                    </h3>

                    <div className="flex-1 overflow-y-auto pr-2 special-scrollbar flex flex-col gap-4">
                        {requests.map((req, index) => (
                            <SessionRequestCard key={req.id || index} req={req} isParent={true} isPaymentMode={true} />
                        ))}
                    </div>
                </div>

                {/* Summary & Checkout Section */}
                <div className="w-full md:w-80 flex flex-col gap-6 shrink-0 pt-10 md:pt-0">
                    <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-200">
                        <h3 className="text-xl font-bold text-gray-800 mb-6 border-b border-gray-200 pb-4">Total</h3>

                        <div className="flex justify-between items-end mb-6">
                            <span className="text-lg font-bold text-gray-800">Total à payer</span>
                            <span className="text-3xl font-black text-primary">{total} €</span>
                        </div>

                        <button
                            onClick={handleConfirm}
                            className="btn btn-primary w-full text-white"
                        >
                            Confirmer le paiement
                        </button>
                    </div>

                    <button
                        onClick={() => router.back()}
                        className="btn btn-outline w-full text-gray-600"
                    >
                        Retour
                    </button>
                </div>
            </div>
        </div>
    );
}
