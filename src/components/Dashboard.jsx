import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

export default function Dashboard() {
  const [mes, setMes] = useState(new Date().toISOString().substring(0, 7))
  const [datos, setDatos] = useState(null)

  useEffect(() => { calcular() }, [mes])

  async function calcular() {
    const inicio = mes + '-01'
    const fin = mes + '-31'
    const [{ data: liq }, { data: mant }, { data: coch }] = await Promise.all([
      supabase.from('liquidaciones').select('*').gte('fecha', inicio).lte('fecha', fin),
      supabase.from('mantenimiento').select('*').gte('fecha', inicio).lte('fecha', fin),
      supabase.from('cochera').select('*').gte('fecha', inicio).lte('fecha', fin),
    ])
    const totalBruto = (liq || []).reduce((s, r) => s + parseFloat(r.cuenta_total), 0)
    const totalQueda = (liq || []).reduce((s, r) => s + parseFloat(r.queda_total), 0)
    const totalPetroleo = (liq || []).reduce((s, r) => s + parseFloat(r.gasto_petroleo), 0)
    const totalMant = (mant || []).reduce((s, r) => s + parseFloat(r.monto), 0)
    const totalCoch = (coch || []).reduce((s, r) => s + parseFloat(r.pago_por_noche), 0)
    const neta = totalQueda - totalMant - totalCoch

    const rutaMap = {}
    ;(liq || []).forEach(r => {
      const k = r.ruta || 'Sin ruta'
      if (!rutaMap[k]) rutaMap[k] = { queda: 0, dias: 0 }
      rutaMap[k].queda += parseFloat(r.queda_total)
      rutaMap[k].dias++
    })
    const rutas = Object.entries(rutaMap).sort((a, b) => b[1].queda - a[1].queda).slice(0, 5)

    setDatos({ totalBruto, totalQueda, totalPetroleo, totalMant, totalCoch, neta, rutas, diasTrabajados: (liq || []).length, pctPetroleo: totalBruto > 0 ? (totalPetroleo / totalBruto * 100) : 0 })
  }

  async function exportar() {
    if (!datos) return
    const inicio = mes + '-01', fin = mes + '-31'
    const [{ data: liq }, { data: mant }, { data: coch }] = await Promise.all([
      supabase.from('liquidaciones').select('*').gte('fecha', inicio).lte('fecha', fin),
      supabase.from('mantenimiento').select('*').gte('fecha', inicio).lte('fecha', fin),
      supabase.from('cochera').select('*').gte('fecha', inicio).lte('fecha', fin),
    ])
    let csv = `REPORTE V9V721 - ${mes}\n\nRESUMEN\nIngreso Bruto,S/ ${datos.totalBruto.toFixed(2)}\nGanancia Neta,S/ ${datos.neta.toFixed(2)}\nTaller,S/ ${datos.totalMant.toFixed(2)}\nCochera,S/ ${datos.totalCoch.toFixed(2)}\n\n`
    csv += `LIQUIDACIONES\nFecha,Ruta,Cuenta Total,Petroleo,Chofer,Pago Chofer,Cobrador,Pago Cobrador,Queda,Medio,Obs\n`
    ;(liq || []).forEach(r => { csv += `${r.fecha},${r.ruta},${r.cuenta_total},${r.gasto_petroleo},${r.nombre_chofer},${r.pago_chofer},${r.nombre_cobrador},${r.pago_cobrador},${r.queda_total},${r.medio_pago},"${r.observaciones || ''}"\n` })
    csv += `\nTALLER\nFecha,Descripcion,Km,Monto\n`
    ;(mant || []).forEach(r => { csv += `${r.fecha},"${r.descripcion}",${r.kilometraje || ''},${r.monto}\n` })
    csv += `\nCOCHERA\nFecha,Pago\n`
    ;(coch || []).forEach(r => { csv += `${r.fecha},${r.pago_por_noche}\n` })
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
    a.download = `V9V721_${mes}.csv`; a.click()
  }

  return (
    <div>
      <div className="form-group">
        <label>Mes a analizar</label>
        <input type="month" value={mes} onChange={e => setMes(e.target.value)} />
      </div>
      {datos && (
        <>
          <div className="kpi-neta">
            <span>Ganancia Neta</span>
            <strong>S/ {datos.neta.toFixed(2)}</strong>
          </div>
          <div className="kpi-grid">
            <div className="kpi-card"><div className="kpi-label">Ingreso bruto</div><div className="kpi-value">S/ {datos.totalBruto.toFixed(0)}</div><div className="kpi-sub">{datos.diasTrabajados} días</div></div>
            <div className="kpi-card"><div className="kpi-label">% en petróleo</div><div className="kpi-value">{datos.pctPetroleo.toFixed(1)}%</div><div className="kpi-sub">S/ {datos.totalPetroleo.toFixed(2)}</div></div>
            <div className="kpi-card warn"><div className="kpi-label">Taller</div><div className="kpi-value">S/ {datos.totalMant.toFixed(2)}</div></div>
            <div className="kpi-card"><div className="kpi-label">Cochera</div><div className="kpi-value">S/ {datos.totalCoch.toFixed(2)}</div></div>
          </div>
          <div className="section-title">Rutas más rentables</div>
          <div className="record-card">
            <table style={{width:'100%',fontSize:'13px',borderCollapse:'collapse'}}>
              <thead><tr style={{color:'var(--text-secondary)'}}><th style={{textAlign:'left',padding:'4px'}}>Ruta</th><th style={{textAlign:'center',padding:'4px'}}>Días</th><th style={{textAlign:'right',padding:'4px'}}>Queda total</th></tr></thead>
              <tbody>
                {datos.rutas.map(([ruta, v], i) => (
                  <tr key={ruta} style={{borderTop:'0.5px solid var(--border)'}}>
                    <td style={{padding:'6px 4px'}}>{ruta}</td>
                    <td style={{textAlign:'center',padding:'6px 4px'}}>{v.dias}</td>
                    <td style={{textAlign:'right',padding:'6px 4px',fontWeight:500,color: i===0?'#1D9E75':'inherit'}}>S/ {v.queda.toFixed(2)}{i===0?' ↑':''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="btn-export" onClick={exportar}>Exportar reporte CSV</button>
        </>
      )}
    </div>
  )
}