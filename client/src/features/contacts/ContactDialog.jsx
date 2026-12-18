import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

const emptyContact = {
  name: '',
  email: '',
  phone: '',
  company: '',
  jobTitle: '',
  category: 'personal',
  notes: '',
}

export default function ContactDialog({ contact, onClose, onSave }) {
  const [form, setForm] = useState(contact ? { ...emptyContact, ...contact } : emptyContact)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSave(form)
      onClose()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="contact-modal" role="dialog" aria-modal="true" aria-labelledby="contact-modal-title">
        <div className="modal-heading">
          <div><span className="eyebrow">{contact ? 'CONTACT DETAILS' : 'NEW CONNECTION'}</span><h2 id="contact-modal-title">{contact ? 'Edit contact' : 'Add a contact'}</h2></div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        </div>
        {error && <div className="alert" role="alert">{error}</div>}
        <form className="contact-form" onSubmit={handleSubmit}>
          <label className="field full-field"><span>Full name *</span><input name="name" value={form.name} onChange={updateField} required maxLength={100} autoFocus placeholder="e.g. Jordan Lee" /></label>
          <label className="field"><span>Email</span><input name="email" value={form.email} onChange={updateField} type="email" maxLength={254} placeholder="jordan@example.com" /></label>
          <label className="field"><span>Phone</span><input name="phone" value={form.phone} onChange={updateField} type="tel" maxLength={40} placeholder="+1 (555) 000-0000" /></label>
          <label className="field"><span>Company</span><input name="company" value={form.company} onChange={updateField} maxLength={100} placeholder="Company name" /></label>
          <label className="field"><span>Job title</span><input name="jobTitle" value={form.jobTitle} onChange={updateField} maxLength={100} placeholder="What they do" /></label>
          <label className="field full-field"><span>Category</span>
            <select name="category" value={form.category} onChange={updateField}>
              <option value="personal">Personal</option><option value="work">Work</option><option value="family">Family</option><option value="other">Other</option>
            </select>
          </label>
          <label className="field full-field"><span>Notes</span><textarea name="notes" value={form.notes} onChange={updateField} maxLength={2000} rows="3" placeholder="A detail worth remembering…" /></label>
          <div className="modal-actions full-field">
            <button className="button button-quiet" type="button" onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : contact ? 'Save changes' : 'Add contact'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}
