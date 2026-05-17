import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

const hoy = new Date().toISOString().split('T')[0]

export default function Mantenimiento() {
  const [form, setForm] = useState({ fecha: hoy, descripcion: '', kilometraje: '', monto: '' })
  const [registros, setRegistros] = useState([])
  const [msg, setMsg] = useState('')

  useEffect(() => { cargar() }, [])

  async function cargar() {
    const { data } = await supabase.from('mantenimiento').select('*').order('fecha', { ascending: false }).limit(10)
    if (data) setRegistros(data)
  }

  async function guardar() {
    if (!form.descripcion || !form.monto) { setMsg('Completa descripción y monto'); return }
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('mantenimiento').insert({
      ...form, monto: parseFloat(form.monto) || 0,
      kilometraje: form.kilometraje ? parseInt(form.kilometraje) : null,
      user_id: user.id
    })
    if (!error) {
      setMsg('✓ Guardado correctamente')
      setForm({ fecha: hoy, descripcion: '', kilometraje: '', monto: '' })
      cargar()
      setTimeout(() => setMsg(''), 3000)
    }
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div>
      <div className="form-group"><label>Fecha</label><input type="date" value={form.fecha} onChange={e => f('fecha', e.target.value)} /></div>
      <div className="form-group"><label>Descripción del gasto</label><input placeholder="ej: Líquido de frenos, Muelle..." value={form.descripcion} onChange={e => f('descripcion', e.target.value)} /></div>
      <div className="row2">
        <div className="form-group"><label>Kilometraje (opcional)</label><input type="number" placeholder="km" value={form.kilometraje} onChange={e => f('kilometraje', e.target.value)} /></div>
        <div className="form-group"><label>Monto (S/.)</label><input type="number" placeholder="0.00" value={form.monto} onChange={e => f('monto', e.target.value)} /></div>
      </div>
      {msg && <p className="msg-ok">{msg}</p>}
      <button className="btn-primary" onClick={guardar}>Guardar gasto</button>
      <div className="records-list">
        {registros.map(r => (
          <div className="record-card" key={r.id}>
            <div className="rc-top">
              <span className="rc-date">{r.fecha}{r.kilometraje ? ` · ${r.kilometraje} km` : ''}</span>
              <span className="rc-amount" style={{color:'#BA7517'}}>S/ {parseFloat(r.monto).toFixed(2)}</span>
            </div>
            <div className="rc-detail">{r.descripcion}</div>
          </div>
        ))}
      </div>
    </div>
  )
}