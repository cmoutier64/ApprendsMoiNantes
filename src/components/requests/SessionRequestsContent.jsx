import SessionRequestCard from "./SessionRequestCard";

export function SessionRequestsContent({ requests, currentTab, isParent }) {
    return (
        <div className="flex flex-col gap-4">

            {requests.length === 0 && (
                <p className="text-center py-10 text-gray-500">Aucune demande trouvée.</p>
            )}

            {requests.map((req) => (
                <SessionRequestCard 
                    key={req.id} 
                    req={req} 
                    isParent={isParent.current}
                    currentTab={currentTab}
                />
            ))}
        </div>
    );
}
