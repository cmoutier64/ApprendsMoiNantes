import Image from "next/image";

export default function InputField({
  label,
  className = "",
  onChange = () => { },
  handleClick = () => { },
  error = false,
  errorMessage = "",
  modifiable = false,
  width = "full",
  ...props
}) {
  return (
    <div className={`w-${width}`}>
      {label && (
        <label className={`block text-sm font-medium mb-2 ${error ? "text-error" : "text-neutral"}`}>
          {label}
        </label>
      )}

      <div className={`input input-lg w-full rounded-lg flex items-center gap-2 ${error ? "border-error focus-within:outline-error border-2" : "focus-within:outline-primary"} ${props.readOnly ? "bg-gray-50" : "bg-white"} ${props.disabled ? "bg-gray-100" : ""}`}>
        <input
          {...props}
          value={props.value || ''}
          onChange={onChange}
          className={`
            grow h-full bg-transparent outline-none
            ${props.disabled ? "cursor-not-allowed" : ""}
            ${className}
          `}
        />
        {error && (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-error" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        )}
        {modifiable && !error && (<Image
          src="/edit_icon.svg"
          className="cursor-pointer"
          width={40}
          height={40}
          onClick={handleClick}
          alt="modify"
        />)}
      </div>
      {error && errorMessage && (
        <span className="text-error text-xs mt-1 block px-1 font-medium">{errorMessage}</span>
      )}
    </div>
  );

} 
