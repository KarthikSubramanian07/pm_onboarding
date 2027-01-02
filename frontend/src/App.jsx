import { useState, useEffect } from 'react'
import InventoryList from './components/InventoryList'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL
  ?? (import.meta.env.DEV ? 'http://localhost:3001' : 'https://pm-onboarding.onrender.com')
const EMPTY_FORM = { name: '', category: '', quantity: '', status: 'Available' }

function App() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function fetchInventory() {
    try {
      const res = await fetch(`${API_URL}/inventory`)
      if (!res.ok) throw new Error(`status ${res.status}`)
      setItems(await res.json())
    } catch {
      setError('Could not load the inventory. Reload the page to try again.')
    } finally {
      setLoading(false)
    }
  }

  // fetch inventory when the page loads
  useEffect(() => {
    fetchInventory()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const res = await fetch(`${API_URL}/inventory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, quantity: Number(form.quantity) })
      })
      if (!res.ok) {
        const reason = await res.json().then(data => data.error, () => null)
        setError(`The item was not added: ${reason ?? 'the server had a problem'}.`)
        return
      }
      setForm(EMPTY_FORM)
      await fetchInventory()
    } catch {
      setError('The item was not added: the server could not be reached.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Inventory Management Dashboard</h1>
      </header>
      <main>
        <form className="add-form" onSubmit={handleSubmit}>
          <h2>Add Item</h2>
          <input
            placeholder="Name"
            maxLength={100}
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            placeholder="Category"
            maxLength={100}
            value={form.category}
            onChange={e => setForm({ ...form, category: e.target.value })}
            required
          />
          <input
            placeholder="Quantity"
            type="number"
            min="0"
            value={form.quantity}
            onChange={e => setForm({ ...form, quantity: e.target.value })}
            required
          />
          <select
            value={form.status}
            onChange={e => setForm({ ...form, status: e.target.value })}
          >
            <option>Available</option>
            <option>Unavailable</option>
          </select>
          <button type="submit" disabled={saving}>{saving ? 'Adding…' : 'Add'}</button>
          <p className="form-error" role="alert">{error}</p>
        </form>
        <InventoryList items={items} loading={loading} />
      </main>
    </div>
  )
}

export default App
