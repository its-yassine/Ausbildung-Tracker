'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircle, Play } from 'lucide-react'
import { seedDemoApplications } from '@/app/actions/demo'
import { signUp } from '@/lib/auth-client'
import { DEMO_EMAIL_DOMAIN } from '@/lib/demo'
import { demoCopy, type Language } from './translations'

type DemoButtonProps = {
  language: Language
  variant?: 'primary' | 'outline'
}

export function DemoButton({ language, variant = 'primary' }: DemoButtonProps) {
  const router = useRouter()
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle')
  const t = demoCopy[language]

  async function startDemo() {
    if (state === 'busy') return
    setState('busy')
    try {
      const id = crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      const result = await signUp.email({
        email: `guest-${id}@${DEMO_EMAIL_DOMAIN}`,
        password: crypto.randomUUID() + crypto.randomUUID(),
        name: 'Demo guest',
      })
      if (result.error) throw new Error(result.error.message ?? 'sign-up failed')
      await seedDemoApplications()
      router.push('/')
      router.refresh()
    } catch (error) {
      console.error('[demo] start failed:', error instanceof Error ? error.message : 'Unknown error')
      setState('error')
    }
  }

  return (
    <span className="demo-action">
      <button
        className={`button button-${variant === 'outline' ? 'outline' : 'primary'}`}
        type="button"
        onClick={startDemo}
        disabled={state === 'busy'}
        aria-busy={state === 'busy'}
      >
        {state === 'busy'
          ? <LoaderCircle className="auth-spinner" aria-hidden="true" />
          : <Play aria-hidden="true" />}
        <span>{state === 'busy' ? t.busy : t.idle}</span>
      </button>
      {state === 'error' && <span className="demo-error" role="alert">{t.error}</span>}
    </span>
  )
}
