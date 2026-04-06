"use client"

import { CertifRequestsContent } from "./CertifRequestsContent";
import TabMenu from "@/components/ui/TabMenu";

export default function RequestsPage({contentReq, contentHist}) {
    const tabs = [
        {
            id: "PENDING",
            label: "Requêtes à traiter",
            content: <CertifRequestsContent requests={contentReq} />
        },
        {
            id: "HISTORY",
            label: "Historique des requêtes",
            content: <CertifRequestsContent requests={contentHist} isHist />
        }
    ];

    return <TabMenu tabs={tabs} />;
}