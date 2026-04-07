"use client"

import { CertifRequestsContent } from "./CertifRequestsContent";
import { SessionRequestsContent } from "./SessionRequestsContent";
import { useState } from "react";

export default function RequestsPage({ content = {}, type = "certif", isParent }) {
    const [activeTab, setActiveTab] = useState("PENDING");

    const getTabStyles = () => {
        if (activeTab === "PENDING") return { left: "0px", width: "13vw" };
        if (activeTab === "PAYMENT") return { left: "13vw", width: "14vw" };
        if (activeTab === "HIST") return { left: type === "certif" ? "13vw" : "27vw", width: "14vw" };
        return {};
    };

    const getActiveContent = () => {
        if (activeTab === "HIST") return content?.HIST || [];
        if (activeTab === "PAYMENT") return content?.PAYMENT || [];
        return content?.PENDING || [];
    };

    return (
        <>
            <div className="relative border-b border-gray-200">
                <div className="flex gap-[2vw]">
                    <button
                        onClick={() => setActiveTab("PENDING")}
                        className={`pb-4 w-[12vw] text-lg font-semibold transition-colors cursor-pointer duration-300 ${activeTab === "PENDING" ? "text-primary" : "text-accent hover:text-neutral"
                            }`}
                    >
                        Requêtes à traiter
                    </button>
                    {type !== "certif" && (
                        <button
                            onClick={() => setActiveTab("PAYMENT")}
                            className={`pb-4 w-[12vw] text-lg font-semibold transition-colors cursor-pointer duration-300 ${activeTab === "PAYMENT" ? "text-primary" : "text-accent hover:text-neutral"
                                }`}
                        >
                            Attente de paiement
                        </button>
                    )}
                    <button
                        onClick={() => setActiveTab("HIST")}
                        className={`pb-4 w-[12vw] text-lg font-semibold transition-colors duration-300 cursor-pointer ${activeTab === "HIST" ? "text-primary" : "text-accent hover:text-neutral"
                            }`}
                    >
                        Historique des requêtes
                    </button>
                </div>

                <div
                    className="absolute bottom-0 h-0.5 bg-primary transition-all duration-300 ease-in-out"
                    style={getTabStyles()}
                />
            </div>

            <div>
                <div className="animate-fadeIn">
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
                        />
                    )}
                </div>
            </div>
        </>
    );
}