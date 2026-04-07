export default function MenuTitleLine({ children }) {
    return (
        <div>
            <h3 className="text-xl font-bold text-neutral">{children}</h3>
            <div className="grow h-[3px] bg-[#F6F6F6] my-5"></div>
        </div>
    )
}