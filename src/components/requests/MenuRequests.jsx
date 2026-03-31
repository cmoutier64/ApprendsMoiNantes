"use client"

import { useState } from "react";
import { CertifRequestsContent } from "./CertifRequestsContent";

export default function RequestsPage({contentReq, contentHist}) {
    const [activeTab, setActiveTab] = useState("PENDING");
    
    return (
        <>
            <div className="relative border-b border-gray-200">
                <div className="flex gap-8">
                    <button
                        onClick={() => setActiveTab("PENDING")}
                        className={`pb-4 text-lg font-semibold transition-colors duration-300 ${
                            activeTab === "PENDING" ? "text-primary" : "text-accent hover:text-neutral"
                        }`}
                    >
                        Requêtes à traiter
                    </button>

                    <button
                        onClick={() => setActiveTab("HISTORY")}
                        className={`pb-4 text-lg font-semibold transition-colors duration-300 ${
                            activeTab === "HISTORY" ? "text-primary" : "text-accent hover:text-neutral"
                        }`}
                    >
                        Historique des requêtes
                    </button>
                </div>

                <div 
                    className="absolute bottom-0 h-0.5 bg-primary transition-all duration-300 ease-in-out"
                    style={{
                        // On calcule la position et la largeur dynamiquement
                        left: activeTab === "PENDING" ? "0" : "165px", 
                        width: activeTab === "PENDING" ? "135px" : "165px"
                    }}
                />
            </div>

            <div>
                {activeTab === "PENDING" ? (
                    <div className="animate-fadeIn">
                        <CertifRequestsContent requests={contentReq}/>
                    </div>
                ) : (
                    <div className="animate-fadeIn">
                        <CertifRequestsContent requests={contentHist} isHist/>
                    </div>
                )}
            </div>
        </>
    );
}