export default function SubjectCardList({ userSubjects }) {
    const subjectColors = {
        "Mathématiques": { card: "bg-red-50", badge: "bg-red-200 text-red-800" },
        "Français": { card: "bg-green-50", badge: "bg-green-200 text-green-800" },
        "Physique": { card: "bg-purple-50", badge: "bg-purple-200 text-purple-800" },
        "Chimie": { card: "bg-pink-50", badge: "bg-pink-200 text-pink-800" },
        "Histoire": { card: "bg-yellow-50", badge: "bg-yellow-200 text-yellow-800" },
        "Anglais": { card: "bg-blue-50", badge: "bg-blue-200 text-blue-800" },
    };

    return (
        <div className="flex gap-5 items-start flex-wrap">
            {Object.entries(userSubjects).map(([subject, levels]) => {
                const colors = subjectColors[subject] || { card: "bg-gray-50", badge: "bg-gray-200 text-gray-800" };
                return (
                    <div key={subject} className={`card card-sm ${colors.card} max-w-[10vw] shadow-md`}>
                        <div className="card-body">
                            <h2 className="card-title">{subject}</h2>

                            <div className="flex flex-wrap gap-2 mt-2">
                                {levels.map((level) => (
                                    <div key={level} className={`badge ${colors.badge}`}>
                                        {level}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}