import { useState, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Button, IconButton, Input } from '../../components/ui/primitives'
import type { StaffAuth } from '../../data/adapters/staff-auth'

export function StaffSignIn({ signIn }: { signIn: StaffAuth['signIn'] }) {
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    const form = event.currentTarget
    const data = new FormData(form)
    const email = String(data.get('email') ?? '').trim()
    const password = String(data.get('password') ?? '')
    if (!email || !password) {
      setError('Enter your staff email and password.')
      return
    }
    setError(null)
    setSubmitting(true)
    const failure = await signIn(email, password)
    form.reset()
    setVisible(false)
    setError(failure)
    setSubmitting(false)
  }

  const VisibilityIcon = visible ? EyeOff : Eye
  return <form className="staff-sign-in" onSubmit={(event) => void submit(event)} aria-busy={submitting}>
    <label htmlFor="staff-email">Staff email</label>
    <Input id="staff-email" name="email" type="email" autoComplete="username" required maxLength={254} disabled={submitting} />
    <label htmlFor="staff-password">Password</label>
    <div className="staff-password">
      <Input id="staff-password" name="password" type={visible ? 'text' : 'password'}
        autoComplete="current-password" required maxLength={1024} disabled={submitting} />
      <IconButton aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)} disabled={submitting}>
        <VisibilityIcon size={18} aria-hidden="true" />
      </IconButton>
    </div>
    {error && <p role="alert">{error}</p>}
    <Button type="submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</Button>
  </form>
}
