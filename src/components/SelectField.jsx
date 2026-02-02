"use client"

export default function SelectField({
  label,
  placeholder = "un élément",
  containerClassName = "",
  className = "",
  value,
  onChange = () => { },
  options = [],
  ...props
}) {

  return (
    <div className="select select-lg w-full focus-within:outline-primary rounded-lg">
      <select
        {...props}
        value={value}
        onChange={onChange}
        className={`
          bg-white
          ${className}
        `}
      > 
        <option value="" disabled hidden>Sélectionner {placeholder}</option>
        {options.map((opt) => (
          <option key={opt.id || opt} value={opt.id || opt}>
            {opt.name || opt}
          </option>
        ))}
      </select>
    </div>
  );
}
