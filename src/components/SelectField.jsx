"use client"

export default function SelectField({
  label,
  placeholder,
  containerClassName = "",
  className = "",
  value,
  onChange = () => { },
  options = [],
  ...props
}) {
  const defaultText = placeholder || label || "Sélectionner";

  return (
    <select
      {...props}
      value={value || ""}
      onChange={onChange}
      className={`select select-lg w-full bg-white rounded-lg focus:outline-primary border-none ${className} ${containerClassName}`}
    >
      <option value="" disabled>{defaultText}</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}
