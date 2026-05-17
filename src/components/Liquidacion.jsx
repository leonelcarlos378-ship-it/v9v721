import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

const hoy = new Date().toISOString().split('T')[0]

export default function Liquidacion() {
  const [form, setForm] = useState({
    fecha: hoy, ruta: '', cuenta_total: '', gasto_petroleo: '',
    nombre_chofer: '', pago_chofer: '', nombre_cobrador: '',
    pago_cobrador: '', medio_pago: 'Efectivo', observaciones: ''
  })
  const [registros, setRegistros] = useState([])
  const [msg, setMsg] = useState('')

  const queda = (parseFloat(form.cuenta_total) || 0)
    - (parseFloat(form.gasto_petroleo) || 0)
    - (parseFloat(form.pago_chofer) || 0)
    - (parseFloat(form.pago_cobrador) || 0)

  useEffect(() => { cargar() }, [])

  async function cargar() {
    const { data } = await supabase
      .from('liquidaciones').select('*')
      .order('fecha', { ascending: false }).limit(10)
    if (data) setRegistros(data)
  }

  async function guardar() {
    if (!form.cuenta_total) { setMsg('Ingresa la cuenta total'); return }
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('liquidaciones').insert({
      ...form,
      cuenta_total: parseFloat(form.cuenta_total) || 0,
      gasto_petroleo: parseFloat(form.gasto_petroleo) || 0,
      pago_chofer: parseFloat(form.pago_chofer) || 0,
      pago_cobrador: parseFloat(form.pago_cobrador) || 0,
      queda_total: queda,
      user_id: user.id
    })
    if (!error) {
      setMsg('✓ Guardado correctamente')
      setForm({ fecha: hoy, ruta: '', cuenta_total: '', gasto_petroleo: '', nombre_chofer: '', pago_chofer: '', nombre_cobrador: '', pago_cobrador: '', medio_pago: 'Efectivo', observaciones: '' })
      cargar()
      setTimeout(() => setMsg(''), 3000)
    }
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div>
      <div className="form-group"><label>Fecha</label><input type="date" value={form.fecha} onChange={e => f('fecha', e.target.value)} /></div>
      <div className="row2">
        <div className="form-group"><label>Ruta / Vueltas</label><input placeholder="ej: A/4" value={form.ruta} onChange={e => f('ruta', e.target.value)} /></div>
        <div className="form-group"><label>Medio de pago</label>
          <select value={form.medio_pago} onChange={e => f('medio_pago', e.target.value)}>
            <option>Efectivo</option><option>Yape</option><option>Transferencia BCP</option>
          </select>
        </div>
      </div>
      <div className="form-group"><label>Cuenta Total (S/.)</label><input type="number" placeholder="0.00" value={form.cuenta_total} onChange={e => f('cuenta_total', e.target.value)} /></div>
      <div className="form-group"><label>Gasto Petróleo D2 (S/.)</label><input type="number" placeholder="0.00" value={form.gasto_petroleo} onChange={e => f('gasto_petroleo', e.target.value)} /></div>
      <div className="row2">
        <div className="form-group"><label>Nombre Chofer</label><input placeholder="Nombre" value={form.nombre_chofer} onChange={e => f('nombre_chofer', e.target.value)} /></div>
        <div className="form-group"><label>Pago Chofer (S/.)</label><input type="number" placeholder="0.00" value={form.pago_chofer} onChange={e => f('pago_chofer', e.target.value)} /></div>
      </div>
      <div className="row2">
        <div className="form-group"><label>Nombre Cobrador</label><input placeholder="Nombre" value={form.nombre_cobrador} onChange={e => f('nombre_cobrador', e.target.value)} /></div>
        <div className="form-group"><label>Pago Cobrador (S/.)</label><input type="number" placeholder="0.00" value={form.pago_cobrador} onChange={e => f('pago_cobrador', e.target.value)} /></div>
      </div>
      <div className="calc-box">
        <span>Queda del día</span>
        <strong>S/ {queda.toFixed(2)}</strong>
      </div>
      <div className="form-group"><label>Observaciones</label><textarea placeholder="Eventualidades..." value={form.observaciones} onChange={e => f('observaciones', e.target.value)} /></div>
      {msg && <p className="msg-ok">{msg}</p>}
      <button className="btn-primary" onClick={guardar}>Guardar liquidación</button>

      <div className="records-list">
        {registros.map(r => (
          <div className="record-card" key={r.id}>
            <div className="rc-top">
              <span className="rc-date">{r.fecha} · {r.ruta || '—'}</span>
              <span className="rc-amount">S/ {parseFloat(r.cuenta_total).toFixed(2)}</span>
            </div>
            <div className="rc-detail">{r.nombre_chofer || '—'} / {r.nombre_cobrador || '—'} · {r.medio_pago}</div>
            <div className="rc-queda">Queda: S/ {parseFloat(r.queda_total).toFixed(2)} · Petróleo: S/ {parseFloat(r.gasto_petroleo).toFixed(2)}</div>
            {r.observaciones && <div className="rc-obs">{r.observaciones}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}