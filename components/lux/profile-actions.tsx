'use client'

import { useState } from 'react'
import { Ban, CheckCircle2, Gift, KeyRound, Plus, PowerOff, Scale, Target, UserCog, Wallet } from 'lucide-react'
import { gifts, num, type Contractor } from '@/lib/preview/mock-data'
import { cn } from '@/lib/utils'
import { Card, EmptyState, LuxButton } from './ui'

const fieldCls = 'h-12 w-full rounded-2xl border border-lux-line bg-lux-canvas px-4 text-[15px] text-lux-ink focus:border-lux-violet focus:outline-none focus:ring-4 focus:ring-lux-violet/15'
const labelCls = 'mb-1.5 block text-[13px] font-bold text-lux-ink'

function Toast({ text }: { text: string | null }) {
  if (!text) return null
  return (
    <p role="status" className="mt-3 flex items-center gap-2 rounded-2xl bg-lux-green-soft px-4 py-3 text-[14px] font-semibold text-lux-green">
      <CheckCircle2 className="size-4" aria-hidden="true" />{text}
    </p>
  )
}

export function AccountActions({ c }: { c: Contractor }) {
  const [msg, setMsg] = useState<string | null>(null)
  const rows = [
    ['Username', c.username],
    ['Last login', c.lastLogin],
    ['Address', c.address],
  ]
  return (
    <Card title="Account actions" icon={UserCog}>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <LuxButton variant="amber" icon={Ban} onClick={() => setMsg('Account suspended (preview)')}>Suspend</LuxButton>
        <LuxButton variant="danger" icon={PowerOff} onClick={() => setMsg('Account deactivated (preview)')}>Deactivate</LuxButton>
        <LuxButton variant="outline" icon={KeyRound} onClick={() => setMsg('New password sent by SMS (preview)')}>Reset password</LuxButton>
      </div>
      <Toast text={msg} />
      <dl className="mt-5 flex flex-col divide-y divide-lux-line">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-3 text-[14px]">
            <dt className="font-semibold text-lux-muted">{k}</dt>
            <dd className="text-right font-semibold text-lux-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

export function AdjustPoints({ onPost }: { onPost?: () => void }) {
  const [type, setType] = useState<'add' | 'deduct'>('add')
  const [msg, setMsg] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  return (
    <Card title="Adjust points" icon={Scale}>
      <form
        id="adjust"
        className="flex scroll-mt-24 flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          const n = Number(amount)
          if (!n || n <= 0) return setMsg(null)
          setMsg(`${type === 'add' ? '+' : '−'}${num(n)} posted (preview)`)
          setAmount('')
          onPost?.()
        }}
      >
        <fieldset>
          <legend className={labelCls}>Type</legend>
          <div className="grid grid-cols-2 gap-2">
            {(['add', 'deduct'] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={type === t}
                onClick={() => setType(t)}
                className={cn('min-h-12 rounded-2xl border text-[15px] font-bold transition-colors', type === t ? (t === 'add' ? 'border-lux-green bg-lux-green-soft text-lux-green' : 'border-lux-rose bg-lux-rose-soft text-lux-rose') : 'border-lux-line bg-lux-canvas text-lux-muted')}
              >
                {t === 'add' ? '+ Add' : '− Deduct'}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="currency" className={labelCls}>Currency</label>
            <select id="currency" className={fieldCls} defaultValue="points">
              <option value="points">Points</option>
              <option value="tokens">Tokens</option>
            </select>
          </div>
          <div>
            <label htmlFor="amount" className={labelCls}>Amount</label>
            <input id="amount" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} placeholder="e.g. 500" className={cn(fieldCls, 'tabular-nums')} required />
          </div>
        </div>
        <div>
          <label htmlFor="reason" className={labelCls}>Reason</label>
          <input id="reason" placeholder="e.g. Bonus for big order" className={fieldCls} required />
        </div>
        <LuxButton type="submit" icon={Wallet}>Post adjustment</LuxButton>
      </form>
      <Toast text={msg} />
    </Card>
  )
}

export function AssignGift() {
  const [msg, setMsg] = useState<string | null>(null)
  return (
    <Card title="Assign a gift" icon={Gift}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          const g = gifts.find((x) => x.id === new FormData(e.currentTarget).get('gift'))
          setMsg(`${g?.name} assigned (preview)`)
        }}
      >
        <div>
          <label htmlFor="gift" className={labelCls}>Gift</label>
          <select id="gift" name="gift" className={fieldCls} defaultValue="g1">
            {gifts.map((g) => <option key={g.id} value={g.id}>{g.name} ({num(g.points)} pts)</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="gift-note" className={labelCls}>Note</label>
          <input id="gift-note" placeholder="Optional note" className={fieldCls} />
        </div>
        <LuxButton type="submit" variant="gold" icon={Gift}>Assign gift</LuxButton>
      </form>
      <Toast text={msg} />
    </Card>
  )
}

export function EmptyListCard({ title, kind }: { title: string; kind: 'target' | 'ledger' }) {
  const [items, setItems] = useState<string[]>([])
  const Icon = kind === 'target' ? Target : Wallet
  return (
    <Card
      title={title}
      icon={Icon}
      action={<LuxButton variant="outline" icon={Plus} className="min-h-10 px-4 text-[14px]" onClick={() => setItems((v) => [...v, kind === 'target' ? `Target #${v.length + 1}: ₹2,00,000 sales this month` : `Advance #${v.length + 1}: ₹5,000 given`])}>{kind === 'target' ? 'Add target' : 'Add entry'}</LuxButton>}
    >
      {items.length === 0 ? (
        <EmptyState icon={Icon} title={kind === 'target' ? 'No targets yet' : 'No Udhar / Advance yet'} text={kind === 'target' ? 'Set a sales goal to motivate this contractor.' : 'Money given or taken will show here.'} />
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((t) => <li key={t} className="rounded-2xl bg-lux-canvas px-4 py-3 text-[14px] font-semibold text-lux-ink">{t}</li>)}
        </ul>
      )}
    </Card>
  )
}
