'use client'

import { useEffect } from 'react'
import { getCurrentLanguage } from './language-switcher'

declare global {
  interface Window {
    googleTranslateElementInit?: () => void
    google?: { translate: { TranslateElement: new (opts: Record<string, unknown>, id: string) => unknown } }
  }
}

/**
 * The translator swaps text nodes for translated <font> elements, which makes React's
 * removeChild/insertBefore throw on re-render. Fall back gracefully instead of crashing.
 */
function patchDomForTranslation() {
  const proto = Node.prototype as Node & { __rcPatched?: boolean }
  if (proto.__rcPatched) return
  proto.__rcPatched = true
  const removeChild = proto.removeChild
  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child
    return removeChild.call(this, child) as T
  }
  const insertBefore = proto.insertBefore
  proto.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return insertBefore.call(this, node, null) as T
    return insertBefore.call(this, node, ref) as T
  }
}

/** Loads the page translator only when a non-English language has been chosen. */
export function TranslatorLoader() {
  useEffect(() => {
    const lang = getCurrentLanguage()
    document.documentElement.lang = lang
    if (lang === 'en') return

    patchDomForTranslation()
    window.googleTranslateElementInit = () => {
      if (!window.google?.translate) return
      new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element')
    }
    if (document.getElementById('google-translate-script')) return
    const script = document.createElement('script')
    script.id = 'google-translate-script'
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
    script.async = true
    document.body.appendChild(script)
  }, [])

  return <div id="google_translate_element" className="hidden" aria-hidden="true" />
}
