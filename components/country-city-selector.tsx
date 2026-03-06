'use client'

import React, { useState, useEffect } from 'react'
import { ChevronDown, MapPin } from 'lucide-react'
import { getCitiesByCountry, getAllCountries } from '@/lib/countries-cities'

interface CountryCitySelectorProps {
  selectedCountry: string
  selectedCity: string
  onCountryChange: (country: string) => void
  onCityChange: (city: string) => void
  countryLabel?: string
  cityLabel?: string
  required?: boolean
  disabled?: boolean
}

export default function CountryCitySelector({
  selectedCountry,
  selectedCity,
  onCountryChange,
  onCityChange,
  countryLabel = 'Country',
  cityLabel = 'City',
  required = false,
  disabled = false,
}: CountryCitySelectorProps) {
  const [cities, setCities] = useState<string[]>([])
  const countries = getAllCountries()

  useEffect(() => {
    if (selectedCountry) {
      const newCities = getCitiesByCountry(selectedCountry)
      setCities(newCities)
      // Reset city selection if the current city is not in the new list
      if (selectedCity && !newCities.includes(selectedCity)) {
        onCityChange('')
      }
    } else {
      setCities([])
    }
  }, [selectedCountry, selectedCity, onCityChange])

  return (
    <div className="space-y-4">
      {/* Country Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {countryLabel}
          {required && <span className="text-red-600 ml-1">*</span>}
        </label>
        <div className="relative">
          <select
            value={selectedCountry}
            onChange={(e) => onCountryChange(e.target.value)}
            disabled={disabled}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg appearance-none bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 disabled:bg-gray-100 disabled:text-gray-500"
          >
            <option value="">Select a country...</option>
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
          <ChevronDown size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none" />
        </div>
      </div>

      {/* City Selector - Only shown if country is selected */}
      {selectedCountry && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {cityLabel}
            {required && <span className="text-red-600 ml-1">*</span>}
          </label>
          <div className="relative">
            <select
              value={selectedCity}
              onChange={(e) => onCityChange(e.target.value)}
              disabled={disabled || cities.length === 0}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg appearance-none bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 disabled:bg-gray-100 disabled:text-gray-500"
            >
              <option value="">Select a city...</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none" />
          </div>
          {cities.length === 0 && selectedCountry && (
            <p className="mt-2 text-sm text-gray-500 flex items-center gap-1.5">
              <MapPin size={14} />
              No cities available for this country
            </p>
          )}
        </div>
      )}
    </div>
  )
}
