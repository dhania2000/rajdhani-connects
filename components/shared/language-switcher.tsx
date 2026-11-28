'use client'

import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ' },
  { code: 'ur', name: 'Urdu', native: 'اردو' },
] as const

export type LanguageCode = (typeof LANGUAGES)[number]['code']

/** Reads the language picked earlier (stored in the "googtrans" cookie used by the translator). */
export function getCurrentLanguage(): LanguageCode {
  if (typeof document === 'undefined') return 'en'
  const match = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]+\/([^;]+)/)
  const code = match ? decodeURIComponent(match[1]) : 'en'
  return (LANGUAGES.some((l) => l.code === code) ? code : 'en') as LanguageCode
}

function writeCookie(value: string, maxAge: number) {
  const host = location.hostname
  // Google's translator may have set the cookie on the bare domain too, so clear/set both.
  const domains = ['', host, `.${host.split('.').slice(-2).join('.')}`]
  for (const d of domains) {
    document.cookie = `googtrans=${value}; path=/; max-age=${maxAge}${d ? `; domain=${d}` : ''}; SameSite=Lax`
  }
}

export function setLanguage(code: LanguageCode) {
  try {
    localStorage.setItem('rc_language', code)
  } catch {}
  if (code === 'en') writeCookie('', 0)
  else writeCookie(`/en/${code}`, 60 * 60 * 24 * 365)
  location.reload()
}

export function useCurrentLanguage() {
  const [lang, setLang] = useState<LanguageCode>('en')
  useEffect(() => setLang(getCurrentLanguage()), [])
  return LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0]
}

export function LanguageDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const current = useCurrentLanguage()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="pr-8">
          <DialogTitle>Choose language</DialogTitle>
          <DialogDescription>The whole app will switch to the language you pick.</DialogDescription>
        </DialogHeader>
        <ul className="grid grid-cols-2 gap-2" translate="no">
          {LANGUAGES.map((l) => {
            const active = l.code === current.code
            return (
              <li key={l.code}>
                <button
                  type="button"
                  lang={l.code}
                  aria-pressed={active}
                  onClick={() => (active ? onOpenChange(false) : setLanguage(l.code))}
                  className={cn(
                    'notranslate flex h-14 w-full items-center justify-between gap-2 rounded-lg border px-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
                    active ? 'border-brand bg-brand/5' : 'border-border bg-white hover:bg-app-bg',
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink">{l.native}</span>
                    <span className="block truncate text-[11px] text-ink-muted">{l.name}</span>
                  </span>
                  {active && <Check className="size-4 shrink-0 text-brand" aria-hidden="true" />}
                </button>
              </li>
            )
          })}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
