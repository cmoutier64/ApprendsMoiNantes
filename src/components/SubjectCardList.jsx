export default function SubjectCardList({ userSubjects, mode = 3 }) {
    const subjectColors = {
        "Mathématiques": { card: "bg-red-50", badge: "bg-red-200 text-red-800", inner: "bg-white/80 text-red-700" },
        "Français": { card: "bg-green-50", badge: "bg-green-200 text-green-800", inner: "bg-white/80 text-green-700" },
        "Physique": { card: "bg-purple-50", badge: "bg-purple-200 text-purple-800", inner: "bg-white/80 text-purple-700" },
        "Chimie": { card: "bg-pink-50", badge: "bg-pink-200 text-pink-800", inner: "bg-white/80 text-pink-700" },
        "Histoire": { card: "bg-yellow-50", badge: "bg-yellow-200 text-yellow-800", inner: "bg-white/80 text-yellow-700" },
        "Anglais": { card: "bg-blue-50", badge: "bg-blue-200 text-blue-800", inner: "bg-white/80 text-blue-700" },
    };

    if (!userSubjects || Object.keys(userSubjects).length === 0) return null;

    // Mode 1: Seulement la matière (badge simple)
    if (mode === 1) {
        return (
            <div className="flex flex-wrap gap-2">
                {Object.keys(userSubjects).map((subject) => {
                    const colors = subjectColors[subject] || { badge: "bg-gray-200 text-gray-800" };
                    return (
                        <div key={subject} className={`badge border-none font-semibold px-3 py-3 shadow-xs ${colors.badge}`}>
                            {subject}
                        </div>
                    );
                })}
            </div>
        );
    }

    // Mode 2: Matière + Niveaux (Badge dans un badge)
    if (mode === 2) {
        return (
            <div className="flex flex-wrap items-start gap-1.5">
                {Object.entries(userSubjects).map(([subject, levels]) => {
                    const colors = subjectColors[subject] || { badge: "bg-gray-200 text-gray-800", inner: "bg-white/80 text-gray-700" };
                    return (
                        <div key={subject} className={`badge border-none text-xs font-bold p-1.5 shadow-sm h-auto flex flex-wrap items-center gap-1 ${colors.badge}`}>
                            <span className="px-0.5">{subject}</span>
                            
                            {levels.map((l, idx) => {
                                const levelName = typeof l === 'object' ? l.level : l;
                                return (
                                    <div key={`${subject}-lvl-${idx}`} className={`badge border-none h-auto min-h-0 px-1.5 py-0.5 text-[10px] shadow-xs font-bold ${colors.inner}`}>
                                        {levelName}
                                    </div>
                                );
                            })}
                        </div>
                    );
                })}
            </div>
        );
    }

    // Mode 3: Design original de la page prof (Card)
    return (
        <div className="columns-[11.5vw] gap-5">
            {Object.entries(userSubjects).map(([subject, levels]) => {
                const colors = subjectColors[subject] || { card: "bg-gray-50", badge: "bg-gray-200 text-gray-800" };
                
                return (
                    <div key={subject} className={`card card-sm ${colors.card} break-inside-avoid mb-5 w-full shadow-md`}>
                        <div className="card-body">
                            <h2 className="card-title">{subject}</h2>

                            <div className="flex flex-wrap gap-2 mt-2">
                                {levels.map(({ level, price }) => (
                                    <div key={level} className={`badge ${colors.badge} gap-2 text-center whitespace-normal`}>
                                        <span>{level}</span>
                                        <span className="opacity-25">-</span>
                                        <span className="font-bold tracking-wide">{price} €/h</span>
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