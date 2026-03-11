// components/ui/Input.jsx

export default function Input({
  label,
  name,
  type = "text",
  placeholder = "",
  value,
  onChange,
  error = "",
  hint = "",
  disabled = false,
  required = false,
  leftIcon = null,
  rightIcon = null,
}) {
  const inputBase =
    "w-full rounded-lg border text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:bg-gray-100 disabled:cursor-not-allowed";

  const inputPadding = leftIcon
    ? "pl-10 pr-4 py-2.5"
    : rightIcon
    ? "pl-4 pr-10 py-2.5"
    : "px-4 py-2.5";

  const borderColor = error
    ? "border-red-400 focus:ring-red-400"
    : "border-gray-300";

  return (
    <div className="flex flex-col gap-1">
      {/* Label */}
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Input Wrapper */}
      <div className="relative">
        {/* Left Icon */}
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            {leftIcon}
          </div>
        )}

        <input
          type={type}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className={`${inputBase} ${inputPadding} ${borderColor}`}
        />

        {/* Right Icon */}
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            {rightIcon}
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}

      {/* Hint */}
      {!error && hint && (
        <p className="text-xs text-gray-400">{hint}</p>
      )}
    </div>
  );
}

/*
===== CARA PAKAI =====

import Input from '@/components/ui/Input'
import { useState } from 'react'

const [email, setEmail] = useState('')

// Basic
<Input
  label="Email"
  type="email"
  placeholder="contoh@email.com"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>

// Dengan validasi error
<Input
  label="Password"
  type="password"
  required
  error="Password minimal 8 karakter"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
/>

// Dengan hint
<Input
  label="Username"
  hint="Gunakan huruf kecil dan angka saja"
  value={username}
  onChange={(e) => setUsername(e.target.value)}
/>

// Dengan icon (gunakan library seperti lucide-react)
import { Mail } from 'lucide-react'
<Input
  label="Email"
  leftIcon={<Mail size={16} />}
  placeholder="masukkan email"
/>
*/
