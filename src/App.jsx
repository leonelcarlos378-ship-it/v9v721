import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'
import Liquidacion from './components/Liquidacion'
import Mantenimiento from './components/Mantenimiento'
import Cochera from './components/Cochera'
import './App.css'

export default function App() {
  const [session, setSession] = useState(null)
  const [tab, setTab] = useState('liquidacion')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => subscription.unsubscribe()
  }, [])

  if (!session) return <Auth />

  return (
    <div className="app">
      <div className="header">
        <div>
          <h1>Unidad V9V 721</h1>
          <p>Gestión financiera de transporte</p>
        </div>
        <button className="btn-logout" onClick={() => supabase.auth.signOut()}>Salir</button>
      </div>

      <div className="tabs">
        {[
          { id: 'liquidacion', label: 'Liquidación' },
          { id: 'mantenimiento', label: 'Taller' },
          { id: 'cochera', label: 'Cochera' },
          { id: 'dashboard', label: 'Dashboard' },
        ].map(t => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="panel">
        {tab === 'liquidacion' && <Liquidacion />}
        {tab === 'mantenimiento' && <Mantenimiento />}
        {tab === 'cochera' && <Cochera />}
        {tab === 'dashboard' && <Dashboard />}
      </div>
    </div>
  )
}