'use client'

import React, { useState, useEffect } from 'react'
import { MdWarning } from 'react-icons/md'

interface ValidationErrorProps {
  message: string
  show: boolean
}

export function ValidationError({ message, show }: ValidationErrorProps) {
  return (
    <div
      className={`fixed top-6 right-6 z-50 transform transition-all duration-300 ease-out ${
        show ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
    >
      <div className="bg-red-50 border border-red-200 rounded-lg shadow-lg p-4 flex items-center gap-3 min-w-80">
        <MdWarning className="text-red-600 flex-shrink-0" size={24} />
        <div className="flex-1">
          <p className="text-red-800 font-medium text-sm">{message}</p>
        </div>
      </div>
    </div>
  )
}
