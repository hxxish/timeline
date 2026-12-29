import { useMemo, useState } from 'react'
import { Search, ZoomIn, ZoomOut, RotateCcw, Users, BookOpen, GitBranch, ArrowRight, X, Clock3 } from 'lucide-react'
import { scholarRows, evidenceMap, regionGroups, bookRecords } from './data'
import './App.css'

type Scholar = { id: string; name: string; arabic: string; death: number; teachers: string[]; region: string; initials: string }
const regions = Object.entries(regionGroups) as [string, string][]
const scholars: Scholar[] = scholarRows.trim().split('\n').map((line) => {
  const parts = line.split('|')
  const id = parts[0], name = parts[1], arabic = parts[2], death = Number(parts[3]), teacherList = parts[4]
  return { id, name, arabic, death, teachers: teacherList ? teacherList.split(',') : [], region: regions.find((entry) => entry[1].split(' ').includes(id))?.[0] || 'Unassigned', initials: arabic?.trim().slice(0, 1) || name.slice(0, 1) }
})
const byId = Object.fromEntries(scholars.map((p) => [p.id, p])) as Record<string, Scholar>
const links = scholars.flatMap((student) => student.teachers.filter((id) => byId[id]).map((teacher) => ({ teacher, student: student.id })))
const books = bookRecords as [string, string, [string, string]][]
const period = (year: number) => year < 100 ? '1st century AH' : Math.floor(year / 100) + 'th century AH'
const xFor = (year: number, zoom: number) => 90 + year * zoom

function App() {
  const [selected, setSelected] = useState('abbas')
  const [query, setQuery] = useState('')
  const [zoom, setZoom] = useState(0.85)
  const [showDetails, setShowDetails] = useState(true)
  const [showAllLinks, setShowAllLinks] = useState(false)
  const current = byId[selected] || scholars[0]
  const teachers = useMemo(() => current.teachers.map((id) => byId[id]).filter(Boolean), [current])
  const students = useMemo(() => scholars.filter((p) => p.teachers.includes(current.id)), [current])
  const matching = useMemo(() => scholars.filter((p) => !query || p.name.toLowerCase().includes(query.toLowerCase()) || p.arabic.includes(query)), [query])
  const matchingIds = new Set(matching.map((p) => p.id))
  const connected = new Set([current.id, ...teachers.map((p) => p.id), ...students.map((p) => p.id)])
  const layout = useMemo(() => {
    const points: Record<string, { x: number; y: number }> = {}
    let y = 58
    regions.forEach(([region, ids]) => {
      const members = scholars.filter((p) => ids.split(' ').includes(p.id)).sort((a, b) => a.death - b.death)
      const rows: number[] = []
      members.forEach((p) => {
        const x = xFor(p.death, zoom)
        let row = 0
        while (rows[row] !== undefined && rows[row] > x - 22) row++
        rows[row] = x + Math.max(88, p.name.length * 5.3 + 28)
        points[p.id] = { x, y: y + row * 27 }
      })
      y += Math.max(1, rows.length) * 27 + 48
    })
    return { points, height: y + 20, width: xFor(1450, zoom) + 220 }
  }, [zoom])
  const select = (id: string) => { setSelected(id); setShowDetails(true) }
  const workItems = books.filter((item) => item[1] === current.id || item[2][1] === current.id)
  const sourceCount = Object.keys(evidenceMap).length

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">م</div><div><strong>THE LIVING TIMELINE</strong><span>ISLAMIC SCHOLARSHIP</span></div></div>
      <div className="top-title"><span>RESEARCH EXPLORER</span><h1>Scholarly timeline</h1></div>
      <div className="top-tools"><label className="search"><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a scholar"/></label><button className="icon-btn" onClick={() => setShowDetails((v) => !v)} title="Toggle details"><Users size={17}/></button></div>
    </header>
    <main className="workspace">
      <section className="timeline-card">
        <div className="timeline-toolbar"><div><strong>Historical overview</strong><span>{scholars.length} scholars · {links.length} listed relationships</span></div><div className="timeline-actions"><button className={showAllLinks ? 'active' : ''} onClick={() => setShowAllLinks((v) => !v)}><GitBranch size={15}/> {showAllLinks ? 'All links on' : 'Selected links'}</button><i/><button onClick={() => setZoom((v) => Math.max(.35, v / 1.2))} title="Zoom out"><ZoomOut size={16}/></button><span>{Math.round(zoom * 100)}%</span><button onClick={() => setZoom((v) => Math.min(1.8, v * 1.2))} title="Zoom in"><ZoomIn size={16}/></button><button onClick={() => setZoom(.85)} title="Reset zoom"><RotateCcw size={15}/></button></div></div>
        <div className="legend"><span><i className="legend-current"/> Selected scholar</span><span><i className="legend-teacher"/> Teacher</span><span><i className="legend-student"/> Student</span><span><i className="legend-line"/> Listed relationship</span><small>Death dates · AH</small></div>
        <div className="timeline-viewport">
          <svg className="timeline-svg" width={layout.width} height={layout.height} viewBox={'0 0 ' + layout.width + ' ' + layout.height} role="group" aria-label="Interactive scholarly timeline">
            {regions.map(([region], index) => {
              const members = scholars.filter((p) => p.region === region)
              const ys = members.map((p) => layout.points[p.id]?.y || 0)
              const top = Math.min(...ys) - 27, bottom = Math.max(...ys) + 24
              return <g key={region}><rect x="0" y={top} width={layout.width} height={bottom - top} className={index % 2 ? 'region-fill-alt' : 'region-fill'}/><text x="18" y={top + 17} className="region-name">{region}</text></g>
            })}
            {[0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400].map((year) => <g key={year}><line x1={xFor(year, zoom)} x2={xFor(year, zoom)} y1="30" y2={layout.height - 10} className="year-line"/><text x={xFor(year, zoom) + 4} y="22" className="year-text">{year} AH</text></g>)}
            {links.filter((link) => showAllLinks || connected.has(link.teacher) && connected.has(link.student) && (link.teacher === current.id || link.student === current.id)).map((link) => {
              const a = layout.points[link.teacher], b = layout.points[link.student]
              if (!a || !b) return null
              const active = link.teacher === current.id || link.student === current.id
              return <path key={link.teacher + '>' + link.student} d={'M ' + a.x + ' ' + a.y + ' C ' + ((a.x + b.x) / 2) + ' ' + a.y + ', ' + ((a.x + b.x) / 2) + ' ' + b.y + ', ' + b.x + ' ' + b.y} className={'timeline-link ' + (active ? 'link-active' : '')}/>
            })}
            {scholars.map((p) => {
              const point = layout.points[p.id]
              if (!point) return null
              const dim = !matchingIds.has(p.id) || (!showAllLinks && p.id !== current.id && connected.has(p.id) === false && query.length > 0)
              const related = connected.has(p.id) && p.id !== current.id
              return <g key={p.id} className={'person-node ' + (p.id === current.id ? 'is-current' : related ? 'is-related' : '') + (dim ? ' is-dim' : '')} role="button" tabIndex={0} onClick={() => select(p.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') select(p.id) }} aria-label={'Select ' + p.name}>
                <circle cx={point.x} cy={point.y} r={p.id === current.id ? 8 : 5}/>
                <text x={point.x + 10} y={point.y + 4}>{p.name}</text>
              </g>
            })}
          </svg>
        </div>
        <footer className="timeline-footer"><span><Clock3 size={14}/> Timeline stays within the screen; scroll inside to explore.</span><span>All records are provisional pending source review.</span></footer>
      </section>
      {showDetails && <aside className="details-card">
        <div className="details-heading"><div><span>SELECTED SCHOLAR</span><button className="close-btn" onClick={() => setShowDetails(false)} aria-label="Close details"><X size={16}/></button></div></div>
        <div className="profile-initial">{current.initials}</div><h2>{current.name}</h2><div className="arabic-name" dir="rtl" lang="ar">{current.arabic}</div>
        <p className="profile-meta">Died c. {current.death} AH <b>·</b> {current.region}</p><div className="period-chip">{period(current.death)}</div>
        <div className="notice"><strong>Preliminary entry</strong><p>Dates, regional placement and listed relationships have not all been independently verified.</p></div>
        <section className="connections-section"><div className="section-title"><strong>TEACHERS</strong><span>{teachers.length}</span></div>
          {teachers.length ? teachers.map((p) => <button className="connection-row" key={p.id} onClick={() => select(p.id)}><span className="connection-avatar">{p.initials}</span><span><b>{p.name}</b><small>{p.death} AH</small></span><ArrowRight size={15}/></button>) : <p className="empty-state">No teacher links listed.</p>}
        </section>
        <section className="connections-section"><div className="section-title"><strong>STUDENTS</strong><span>{students.length}</span></div>
          {students.length ? students.map((p) => <button className="connection-row" key={p.id} onClick={() => select(p.id)}><span className="connection-avatar student-avatar">{p.initials}</span><span><b>{p.name}</b><small>{p.death} AH</small></span><ArrowRight size={15}/></button>) : <p className="empty-state">No student links listed.</p>}
        </section>
        <section className="connections-section works-section"><div className="section-title"><strong>WORKS IN STARTER INDEX</strong><span>{workItems.length}</span></div>{workItems.length ? workItems.map((item) => <p key={item[0]}><BookOpen size={14}/>{item[0]}</p>) : <p className="empty-state">No works currently linked.</p>}</section>
        <div className="details-bottom">Evidence references recorded for {sourceCount} links. A source reference is not yet a verified claim.</div>
      </aside>}
    </main>
  </div>
}
export default App
