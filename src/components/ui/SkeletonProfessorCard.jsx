export function SkeletonProfessorCard () {
    return (
        <div className="flex-col items-center card h-auto w-[508px] shrink-0">

            {/* Image */}
            <div className="w-full rounded-[2rem] overflow-hidden mb-4">
                <div className="skeleton w-full h-80 rounded-3xl"></div>
            </div>

            {/* Infos bas */}
            <div className="w-full flex justify-between items-center px-2">

                {/* Ville */}
                <div className="flex items-center gap-2">
                    <div className="skeleton w-5 h-5 rounded-full"></div>
                    <div className="skeleton h-5 w-24"></div>
                </div>

                {/* Note */}
                <div className="flex items-center gap-2">
                    <div className="skeleton w-6 h-6 rounded-full"></div>
                    <div className="flex gap-1">
                        <div className="skeleton h-5 w-12"></div>
                        <div className="skeleton h-4 w-32"></div>
                    </div>
                </div>
            </div>
        </div>
    )
}