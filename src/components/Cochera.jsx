import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

const hoy = new Date().toISOString().split('T')[0]

export default function Cochera() {
  const [form, setForm] = useState({ fecha: hoy, pago_por_noche: '', observaciones: '' })
  const [registros, setRegistros] = useState([])
  const [msg, setMsg] = useState('')

  useEffect(() => { cargar() }, [])

  async function cargar() {
    const { data } = await supabase.from('cochera').select('*').order('fecha', { ascending: false }).limit(10)
    if (data) setRegistros(data)
  }

  async function guardar() {
    if (!form.pago_por_noche) { setMsg('Ingresa el monto'); return }
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('cochera').insert({
      ...form, pago_por_noche: parseFloat(form.pago_por_noche) || 0, user_id: user.id
    })
    if (!error) {
      setMsg('✓ Guardado correctamente')
      setForm({ fecha: hoy, pago_por_noche: '', observaciones: '' })
      cargar()
      setTimeout(() => setMsg(''), 3000)
    }
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div>
      <div className="form-group"><label>Fecha</label><input type="date" value={form.fecha} onChange={e => f('fecha', e.target.value)} /></div>
      <div className="form-group"><label>Pago por noche (S/.)</label><input type="number" placeholder="5.00" value={form.pago_por_noche} onChange={e => f('pago_por_noche', e.target.value)} /></div>
      <div className="form-group"><label>Observaciones</label><textarea placeholder="Notas..." value={form.observaciones} onChange={e => f('observaciones', e.target.value)} /></div>
      {msg && <p className="msg-ok">{msg}</p>}
      <button className="btn-primary" onClick={guardar}>Guardar cochera</button>
      <div className="records-list">
        {registros.map(r => (
          <div className="record-card" key={r.id}>
            <div className="rc-top">
              <span className="rc-date">{r.fecha}</span>
              <span className="rc-amount">S/ {parseFloat(r.pago_por_noche).toFixed(2)}</span>
            </div>
            {r.observaciones && <div className="rc-detail">{r.observaciones}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}