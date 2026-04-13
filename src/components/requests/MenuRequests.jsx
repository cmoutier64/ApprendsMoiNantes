"use client"

import { CertifRequestsContent } from "./CertifRequestsContent";
import { SessionRequestsContent } from "./SessionRequestsContent";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RequestsPage({ content = {}, type = "certif", isParent, userRole, loading }) {
    const [activeTab, setActiveTab] = useState("PENDING");
    const router = useRouter();

    const handlePayment = (requestsToPay) => {
        localStorage.setItem('paymentRequests', JSON.stringify(requestsToPay));
        router.push('/dashboard/session-requests/payment');
    };

    const getTabStyles = () => {
        if (activeTab === "PENDING") return { left: "0px", width: "14vw" };
        if (activeTab === "PAYMENT") return { left: "16vw", width: "16vw" };
        if (activeTab === "UPCOMING") return { left: type === "certif" ? "16vw" : "34vw", width: "13vw" };
        if (activeTab === "HIST") return { left: type === "certif" ? "16vw" : "49vw", width: "10vw" };
        return {};
    };

    const getActiveContent = () => {
        if (activeTab === "HIST") return content?.HIST || [];
        if (activeTab === "PAYMENT") return content?.PAYMENT || [];
        if (activeTab === "UPCOMING") return content?.UPCOMING || [];
        return content?.PENDING || [];
    };

    return (
        <div className="flex flex-col h-full min-h-0">
            <div className="relative border-b border-gray-200 shrink-0">
                <div className="flex gap-[2vw]">
                    <button
                        onClick={() => setActiveTab("PENDING")}
                        className={`pb-4 w-[14vw] text-lg font-semibold transition-colors cursor-pointer duration-300 ${activeTab === "PENDING" ? "text-primary" : "text-accent hover:text-neutral"
                            }`}
                    >
                        {type === "certif" ? "Demandes de certification" : "Demande de sessions"}
                    </button>
                    {type !== "certif" && (
                        <button
                            onClick={() => setActiveTab("PAYMENT")}
                            className={`pb-4 w-[14vw] text-lg font-semibold transition-colors cursor-pointer duration-300 ${activeTab === "PAYMENT" ? "text-primary" : "text-accent hover:text-neutral"
                                }`}
                        >
                            En attente de paiement
                        </button>
                    )}
                    {type !== "certif" && (
                        <button
                            onClick={() => setActiveTab("UPCOMING")}
                            className={`pb-4 w-[12vw] text-lg font-semibold transition-colors cursor-pointer duration-300 ${activeTab === "UPCOMING" ? "text-primary" : "text-accent hover:text-neutral"
                                }`}
                        >
                            Sessions à venir
                        </button>
                    )}
                    <button
                        onClick={() => setActiveTab("HIST")}
                        className={`pb-4 w-[11vw] text-lg font-semibold transition-colors duration-300 cursor-pointer ${activeTab === "HIST" ? "text-primary" : "text-accent hover:text-neutral"
                            }`}
                    >
                        Sessions passées
                    </button>
                </div>

                <div
                    className="absolute bottom-0 h-0.5 bg-primary transition-all duration-300 ease-in-out"
                    style={getTabStyles()}
                />
            </div>

            <div className="mt-4 flex-1 min-h-0 overflow-y-auto pr-2 special-scrollbar">
                {loading ? (
                    <div className="flex justify-center items-center p-10 h-[50vh]">
                        <span className="loading loading-spinner text-primary loading-lg"></span>
                    </div>
                ) : (
                    <div className="animate-fadeIn pb-4">
                        {type === "certif" ? (
                            <CertifRequestsContent
                                requests={getActiveContent()}
                                isHist={activeTab === "HIST"}
                            />
                        ) : (
                            <SessionRequestsContent
                                requests={getActiveContent()}
                                currentTab={activeTab}
                                isParent={isParent}
                                userRole={userRole}
                            />
                        )}
                    </div>
                )}
            </div>

            {type !== "certif" && activeTab === "PAYMENT" && isParent?.current && getActiveContent().length > 1 && (
                <div className="pt-4 border-t border-gray-100 flex justify-end shrink-0">
                    <button
                        onClick={() => handlePayment(getActiveContent())}
                        className="btn btn-primary text-white shadow-md hover:shadow-lg"
                    >
                        Tout payer
                    </button>
                </div>
            )}
        </div>
    );
}