export default function NumberInput({
  label,
  value,
  onChange,
  disabled = false,
  readOnly = false,
  min = 0,
  className = '',
}) {
  const handleChange = (e) => {
    const val = e.target.value
    if (val === '') {
      onChange(0)
      return
    }
    const num = parseInt(val, 10)
    if (!isNaN(num) && num >= min) {
      onChange(num)
    }
  }

  return (
    <label
      className={`block bg-white border border-slate-200 rounded-xl p-3 sm:p-3 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all cursor-text ${
        disabled ? 'opacity-60 cursor-not-allowed' : ''
      } ${className}`}
    >
      <span className="block text-xs font-medium text-slate-500 mb-1 leading-snug">
        {label}
      </span>
      <input
        type="number"
        inputMode="numeric"
        pattern="[0-9]*"
        min={min}
        value={value ?? 0}
        onChange={handleChange}
        onFocus={(e) => {
          if (!readOnly && !disabled) e.target.select()
        }}
        disabled={disabled}
        readOnly={readOnly}
        className={`w-full text-lg font-semibold text-slate-800 bg-transparent border-0 outline-none focus:ring-0 p-0 py-0.5
          ${readOnly ? 'text-blue-700 cursor-default' : ''}
          ${disabled ? 'cursor-not-allowed' : ''}`}
      />
    </label>
  )
}
