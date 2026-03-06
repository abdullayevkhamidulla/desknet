# Portal Translation Implementation Guide

## Quick Start

All portal pages now support multilingual translations (English, Russian, Uzbek) using the `useTranslation()` hook.

## Usage

### In Any Client Component:

```tsx
'use client'

import { useTranslation } from '@/hooks/useTranslation'

export default function MyComponent() {
  const { t } = useTranslation()
  
  return (
    <div>
      <h1>{t('client.dashboard.title')}</h1>
      <p>{t('client.dashboard.welcome')}</p>
      <button>{t('common.save')}</button>
    </div>
  )
}
```

## Available Translation Keys

### Client Portal
- `client.dashboard.*` - Dashboard page
- `client.logTicket.*` - Log ticket page
- `client.myTickets.*` - My tickets page
- `client.billing.*` - Billing section
- `client.userManagement.*` - User management
- `client.companyProfile.*` - Company profile
- `client.helpSupport.*` - Help & support
- `client.opportunities.*` - Opportunities

### Admin Portal
- `admin.dashboard.*` - Admin dashboard
- `admin.engineers.*` - Engineers management
- `admin.customers.*` - Customers
- `admin.jobs.*` - Jobs management
- `admin.billing.*` - Billing
- `admin.quotations.*` - Quotations
- `admin.messages.*` - Messages
- `admin.news.*` - News management
- `admin.reports.*` - Reports
- `admin.settings.*` - Settings

### Engineer Portal
- `engineer.profile.*` - Profile section
- `engineer.jobs.*` - Jobs
- `engineer.messages.*` - Messages

### Common Keys
- `common.*` - Common UI elements (save, cancel, etc.)
- `nav.*` - Navigation items

## Example: Translating a Client Dashboard Page

```tsx
'use client'

import { useTranslation } from '@/hooks/useTranslation'

export default function DashboardPage() {
  const { t } = useTranslation()
  
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-2">{t('client.dashboard.title')}</h1>
      <p className="text-gray-600 mb-6">{t('client.dashboard.welcome')}</p>
      
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">{t('client.dashboard.quickActions')}</h2>
        <button className="btn">{t('client.dashboard.newOpportunity')}</button>
      </section>
      
      <section>
        <h2 className="text-xl font-semibold mb-4">{t('client.dashboard.activeTickets')}</h2>
        {/* Content */}
      </section>
    </div>
  )
}
```

## Language Switching

Language is controlled globally through the language selector in the navbar and sidebar. When a user selects a language:
1. The context state updates
2. All components using `useTranslation()` automatically re-render with new translations
3. The choice is saved to localStorage and persists across sessions

## Adding New Translations

To add new translations:

1. Open `/lib/portal-translations.ts`
2. Add your keys to the appropriate section (client, admin, engineer)
3. Add translations for all three languages (en, ru, uz)
4. Use in components with `t('section.subsection.key')`

Example:
```ts
client: {
  myPage: {
    title: 'My Page Title',
    description: 'My description',
  }
}
```

Then use: `t('client.myPage.title')`

## Key Principles

- Always use translation keys instead of hardcoded strings
- All portal pages should be `'use client'` components
- The `useTranslation()` hook works in any client component
- Fallback to English ('en') if translation key is not found
- Language preference persists across page navigation and refreshes
