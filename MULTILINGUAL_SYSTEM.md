# Multilingual System Implementation Guide

## Overview
The website now has a complete i18n (internationalization) system supporting three languages:
- English (en)
- Russian (ru)
- Uzbek (uz)

## Architecture

### 1. Translation Files
**File**: `/lib/translations.ts`
- Contains all translation strings organized by category (nav, common, auth, portal)
- Supports three languages with nested key structure
- Type-safe with TypeScript

### 2. Language Context Provider
**File**: `/lib/language-context.tsx`
- Global state management for language selection
- Automatically loads saved language preference from localStorage
- Provides `useLanguage()` hook for accessing current language and translation function
- Persists language choice and updates HTML lang attribute

### 3. Root Layout Integration
**File**: `/app/layout.tsx`
- Wraps entire app with `LanguageProvider`
- Ensures language state is available across all pages and portals

### 4. Language Selectors
**Files**:
- `/components/language-menu.tsx` - Dropdown menu for navbars (desktop)
- `/components/language-selector-sidebar.tsx` - Visible buttons for sidebars (portal pages)

Both components:
- Use `useLanguage()` hook
- Trigger real-time language updates
- Show checkmark for active language
- Display flag emoji for visual recognition

## How to Use

### In Components/Pages
```tsx
'use client'

import { useLanguage } from '@/lib/language-context'

export default function MyComponent() {
  const { t, language } = useLanguage()
  
  return (
    <div>
      <h1>{t('nav.dashboard')}</h1>
      <p>{t('common.loading')}</p>
    </div>
  )
}
```

### Adding New Translations
1. Open `/lib/translations.ts`
2. Add your key-value pairs to all three language objects (en, ru, uz)
3. Use nested objects for organization (e.g., `nav.dashboard`)
4. Use in components with dot notation: `t('nav.dashboard')`

### Translation Examples
- Navigation: `t('nav.login')` → "Log In" / "Вход" / "Kirish"
- Common: `t('common.language')` → "Language" / "Язык" / "Til"
- Auth: `t('auth.createAccount')` → "Create Account" / "Создать аккаунт" / "Hisob yaratish"
- Portal: `t('portal.clientPortal')` → "CLIENT PORTAL" / "ПОРТАЛ КЛИЕНТА" / "KLIENT PORTALI"

## Real-Time Language Switching
When a user selects a new language:
1. Language context state updates
2. Component re-renders with new translations
3. localStorage saves preference (key: 'language')
4. HTML lang attribute updates for accessibility
5. Entire page content updates in real-time

## Features
✅ Persistent language preference (survives page refreshes)
✅ Real-time language switching across all pages
✅ Works in all portals (client, admin, engineer)
✅ Responsive design (dropdown for small screens, visible buttons for sidebars)
✅ Accessible (ARIA labels, role attributes)
✅ Type-safe translations with TypeScript
✅ Organized translation structure
✅ No page reload required

## Supported Locations
- Public navbar (dropdown menu with globe icon)
- Admin navbar (dropdown menu with globe icon)
- Client navbar (dropdown menu with globe icon)
- Auth navbar (dropdown menu with globe icon)
- Client sidebar (visible language buttons at bottom)
- Admin sidebar (can add visible buttons)
- Engineer sidebar (can add visible buttons)

All components use the same global language state, so switching on one page updates everywhere simultaneously.
