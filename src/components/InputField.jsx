import Image from "next/image";

export default function InputField({
  label,
  className = "",
  onChange = () => {},
  handleClick = () => {},
  modifiable = false,
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-neutral mb-2">
          {label}
        </label>
      )}

      <div className="input input-lg w-full focus-within:outline-primary rounded-lg">
        <input
          
          {...props}
          value={props.value || ''}
          onChange={onChange}
          className={`
            ${props.disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"}
            ${props.readOnly ? "bg-gray-50" : ""}
            ${className}
          `}
        />
        {modifiable && (<Image
          src="/edit_icon.svg"
          className="cursor-pointer"
          width={40}
          height={40}
          onClick={handleClick}
          alt="modify"
        />)}
      </div>
    </div>
  );
}
