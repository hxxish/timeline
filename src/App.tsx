import { useMemo, useState } from 'react'
import {
  Search, ChevronDown, SlidersHorizontal, ZoomIn, ZoomOut, Maximize2,
  Network, BookOpen, Users, Clock3, ArrowLeft, ArrowRight, X, ExternalLink,
  PanelRightClose, PanelRightOpen, Sparkles, GitBranch, Compass, Library,
  CircleHelp, Menu, MoveUpRight
} from 'lucide-react'
import './App.css'

type Scholar = {
  id: string; name: string; arabic: string; dates: string; century: string
  region: string; discipline: string; note: string; status: 'Illustrative'
  x: number; y: number; initials: string
}

const scholars: Scholar[] = [
  { id:'hasan', name:'Al-Hasan al-Basri', arabic:'الحسن البصري', dates:'21–110 AH', century:'1st century', region:'Basra', discipline:'Hadith · Tafsir · Zuhd', note:'A major early figure associated with the generation of the Tābiʿūn.', status:'Illustrative', x:10, y:48, initials:'ح' },
  { id:'ibn-sirin', name:'Muhammad ibn Sirin', arabic:'محمد بن سيرين', dates:'33–110 AH', century:'1st century', region:'Basra', discipline:'Hadith · Fiqh', note:'Known in the biographical tradition for his knowledge and careful transmission.', status:'Illustrative', x:25, y:25, initials:'س' },
  { id:'qatada', name:'Qatadah ibn Diʿamah', arabic:'قتادة بن دعامة', dates:'c. 60–117 AH', century:'1st century', region:'Basra', discipline:'Hadith · Tafsir', note:'A prominent transmitter and exegete of Basra.', status:'Illustrative', x:26, y:69, initials:'ق' },
  { id:'ayyub', name:'Ayyub al-Sakhtiyani', arabic:'أيوب السختياني', dates:'c. 66–131 AH', century:'1st–2nd century', region:'Basra', discipline:'Hadith · Fiqh', note:'Remembered among the notable scholars and transmitters of Basra.', status:'Illustrative', x:46, y:43, initials:'أ' },
  { id:'shu-bah', name:'Shuʿbah ibn al-Hajjaj', arabic:'شعبة بن الحجاج', dates:'82–160 AH', century:'2nd century', region:'Basra', discipline:'Hadith', note:'A central early hadith authority in the Basran scholarly landscape.', status:'Illustrative', x:62, y:24, initials:'ش' },
  { id:'sufyan', name:'Sufyan al-Thawri', arabic:'سفيان الثوري', dates:'97–161 AH', century:'2nd century', region:'Kufa', discipline:'Hadith · Fiqh', note:'A major scholar associated with Kufa and the wider scholarly networks of his age.', status:'Illustrative', x:63, y:68, initials:'ث' },
  { id:'ahmad', name:'Ahmad ibn Hanbal', arabic:'أحمد بن حنبل', dates:'164–241 AH', century:'3rd century', region:'Baghdad', discipline:'Hadith · Fiqh', note:'A leading hadith scholar whose scholarly network extended across regions.', status:'Illustrative', x:84, y:43, initials:'ح' },
]

const links = [
  ['hasan','qatada'], ['hasan','ayyub'], ['ibn-sirin','ayyub'],
  ['qatada','shu-bah'], ['ayyub','shu-bah'], ['ayyub','sufyan'],
  ['shu-bah','ahmad'], ['sufyan','ahmad'],
]

const periods = [
  { label:'The Tābiʿūn', sub:'1st century AH', left:0, width:31 },
  { label:'Atbāʿ al-Tābiʿīn', sub:'2nd century AH', left:31, width:38 },
  { label:'The early compilers', sub:'3rd century AH', left:69, width:31 },
]

function App() {
  const [selected, setSelected] = useState('ayyub')
  const [query, setQuery] = useState('')
  const [discipline, setDiscipline] = useState('All disciplines')
  const [showRelations, setShowRelations] = useState(true)
  const [showProfile, setShowProfile] = useState(true)
  const [view, setView] = useState<'timeline'|'lineage'>('timeline')
  const [zoom, setZoom] = useState(1)
  const [mobileMenu, setMobileMenu] = useState(false)
  const current = scholars.find(s => s.id === selected) ?? scholars[0]
  const filtered = useMemo(() => scholars.filter(s =>
    (s.name.toLowerCase().includes(query.toLowerCase()) || s.arabic.includes(query)) &&
    (discipline === 'All disciplines' || s.discipline.toLowerCase().includes(discipline.toLowerCase()))
  ), [query, discipline])
  const connected = new Set(links.filter(([a,b]) => a===selected || b===selected).flat())
  const visibleIds = new Set(filtered.map(s => s.id))

  const selectScholar = (id:string) => { setSelected(id); setView('lineage') }
  const goToStudent = (id:string) => { setSelected(id); setView('lineage') }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu?'sidebar-open':''}`}>
      <div className="brand">
        <div className="brand-mark"><span>م</span></div>
        <div><div className="brand-name">THE LIVING TIMELINE</div><div className="brand-sub">ISLAMIC SCHOLARSHIP</div></div>
      </div>
      <div className="side-rule" />
      <div className="side-label">EXPLORE</div>
      <button className={`nav-item ${view==='timeline'?'active':''}`} onClick={()=>{setView('timeline');setMobileMenu(false)}}><Clock3 size={17}/> Historical timeline</button>
      <button className={`nav-item ${view==='lineage'?'active':''}`} onClick={()=>{setView('lineage');setMobileMenu(false)}}><Network size={17}/> Scholarly lineages</button>
      <button className="nav-item" onClick={()=>setShowProfile(true)}><Users size={17}/> People directory</button>
      <button className="nav-item" onClick={()=>setShowProfile(true)}><Library size={17}/> Books &amp; works</button>
      <div className="side-rule second" />
      <div className="side-label">YOUR SPACE</div>
      <button className="nav-item" onClick={()=>setShowRelations(v=>!v)}><GitBranch size={17}/> Relationship links <span className="nav-toggle">{showRelations?'On':'Off'}</span></button>
      <div className="side-bottom">
        <div className="side-note"><Sparkles size={15}/><span>Built around evidence.<br/>Designed for discovery.</span></div>
        <div className="version">EARLY ACCESS <span>·</span> v0.1</div>
      </div>
    </aside>
    {mobileMenu && <button className="mobile-scrim" onClick={()=>setMobileMenu(false)} aria-label="Close menu"/>}
    <main className="main-area">
      <header className="topbar">
        <button className="icon-button mobile-menu-button" onClick={()=>setMobileMenu(v=>!v)} aria-label="Menu"><Menu size={19}/></button>
        <div className="breadcrumb"><span>Explore</span><span className="crumb-slash">/</span><strong>{view==='timeline'?'Historical timeline':'Scholarly lineages'}</strong></div>
        <div className="top-actions">
          <div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search scholars..." /><kbd>⌘ K</kbd></div>
          <button className="icon-button" title="Help"><CircleHelp size={18}/></button>
          <div className="avatar">TL</div>
        </div>
      </header>
      <section className="page-content">
        <div className="intro-row">
          <div>
            <div className="eyebrow"><span className="eyebrow-dot"/> A CONNECTED HISTORY OF KNOWLEDGE</div>
            <h1>{view==='timeline'?'The scholarly timeline':'Follow the chains of knowledge'}</h1>
            <p className="intro-copy">{view==='timeline'?'Move through centuries of scholarship. Discover the people, periods and connections that shaped an intellectual tradition.':'Trace a scholar’s network through teachers, students and generations of transmission.'}</p>
          </div>
          <div className="intro-actions"><button className="outline-button" onClick={()=>setShowRelations(v=>!v)}><GitBranch size={15}/>{showRelations?'Hide connections':'Show connections'}</button><button className="solid-button" onClick={()=>setShowProfile(true)}><Compass size={15}/> Explore scholar</button></div>
        </div>
        <div className="stats-strip">
          <div className="stat"><span className="stat-icon"><Users size={16}/></span><div><strong>07</strong><small>PEOPLE IN PREVIEW</small></div></div>
          <div className="stat"><span className="stat-icon"><GitBranch size={16}/></span><div><strong>08</strong><small>LINKS IN PREVIEW</small></div></div>
          <div className="stat"><span className="stat-icon"><BookOpen size={16}/></span><div><strong>—</strong><small>WORKS TO BE ADDED</small></div></div>
          <div className="stat-note"><span className="status-dot"/> Prototype data · Not yet source-verified</div>
        </div>

        <div className="workspace">
          <div className="canvas-column">
            <div className="canvas-toolbar">
              <div className="view-tabs"><button className={view==='timeline'?'chosen':''} onClick={()=>setView('timeline')}><Clock3 size={14}/> Timeline</button><button className={view==='lineage'?'chosen':''} onClick={()=>setView('lineage')}><Network size={14}/> Lineage view</button></div>
              <div className="canvas-tools"><button className="tool-button" onClick={()=>setZoom(z=>Math.max(.7,z-.1))} title="Zoom out"><ZoomOut size={16}/></button><span className="zoom-value">{Math.round(zoom*100)}%</span><button className="tool-button" onClick={()=>setZoom(z=>Math.min(1.4,z+.1))} title="Zoom in"><ZoomIn size={16}/></button><span className="tool-divider"/><button className="tool-button" onClick={()=>setZoom(1)} title="Reset zoom"><Maximize2 size={15}/></button></div>
            </div>
            <div className="map-legend"><span><i className="legend-dot selected-dot"/> Selected scholar</span><span><i className="legend-dot linked-dot"/> Connected</span><span><i className="legend-line"/> Relationship</span></div>
            <div className="timeline-viewport">
              <div className="timeline-inner" style={{transform:`scale(${zoom})`}}>
                <div className="period-row">{periods.map(p=><div className="period" key={p.label} style={{left:p.left+'%',width:p.width+'%'}}><span>{p.label}</span><small>{p.sub}</small></div>)}</div>
                <div className="century-guides"><span style={{left:'0%'}}>1 AH</span><span style={{left:'31%'}}>2 AH</span><span style={{left:'69%'}}>3 AH</span><span style={{left:'99%'}}>250 AH</span></div>
                <svg className="connections" viewBox="0 0 1000 520" preserveAspectRatio="none">
                  {showRelations && links.map(([a,b])=>{
                    const from=scholars.find(s=>s.id===a)!; const to=scholars.find(s=>s.id===b)!
                    const active=a===selected||b===selected
                    return <path key={a+b} d={`M ${from.x*10} ${from.y*5.2} C ${(from.x*10+to.x*10)/2} ${from.y*5.2}, ${(from.x*10+to.x*10)/2} ${to.y*5.2}, ${to.x*10} ${to.y*5.2}`} className={`connection ${active?'connection-active':''}`}/>
                  })}
                </svg>
                {scholars.map(s=>{
                  const isSelected=s.id===selected; const isConnected=connected.has(s.id)
                  const dim=!visibleIds.has(s.id)||(view==='lineage'&&!isSelected&&!isConnected)
                  return <button key={s.id} className={`scholar-node ${isSelected?'node-selected':''} ${isConnected&&!isSelected?'node-connected':''} ${dim?'node-dim':''}`} style={{left:s.x+'%',top:s.y+'%'}} onClick={()=>selectScholar(s.id)} title={s.name}>
                    <span className="node-medallion">{s.initials}</span><span className="node-label"><strong>{s.name}</strong><small>{s.dates}</small></span>
                  </button>
                })}
                <div className="timeline-axis"><span>EARLIER</span><div/><span>LATER</span><ArrowRight size={14}/></div>
              </div>
            </div>
            <div className="canvas-footer"><span><span className="footer-dot"/> {view==='timeline'?'Chronological overview':'Focused lineage'} · Basra, Kufa &amp; Baghdad</span><button onClick={()=>setView(view==='timeline'?'lineage':'timeline')}>{view==='timeline'?'Focus selected lineage':'Return to full timeline'} <MoveUpRight size={13}/></button></div>
          </div>

          <aside className={`detail-panel ${showProfile?'':'panel-hidden'}`}>
            <div className="panel-top"><div className="panel-kicker">SELECTED SCHOLAR</div><button className="icon-button small" onClick={()=>setShowProfile(false)} title="Close panel"><X size={16}/></button></div>
            <div className="profile-medallion"><span>{current.initials}</span><i/></div>
            <div className="profile-name">{current.name}</div>
            <div className="profile-arabic" lang="ar" dir="rtl">{current.arabic}</div>
            <div className="profile-dates">{current.dates} <span>·</span> {current.region}</div>
            <div className="profile-tags"><span>{current.discipline.split(' · ')[0]}</span><span>{current.century}</span></div>
            <p className="profile-note">{current.note}</p>
            <div className="verification"><span className="verification-icon"><CircleHelp size={14}/></span><div><strong>Illustrative preview</strong><small>Biographical details and links require source verification before publication.</small></div></div>
            <div className="panel-section">
              <div className="section-heading"><span>NETWORK</span><small>DIRECT CONNECTIONS</small></div>
              <div className="network-counts"><div><strong>{links.filter(([a,b])=>a===current.id||b===current.id).length}</strong><small>Shown links</small></div><div><strong>—</strong><small>Verified links</small></div></div>
              <div className="connection-list">
                {links.filter(([a,b])=>a===current.id||b===current.id).map(([a,b])=>{
                  const other=scholars.find(s=>s.id===(a===current.id?b:a))!
                  return <button className="connection-person" key={other.id} onClick={()=>goToStudent(other.id)}><span className="mini-medallion">{other.initials}</span><span><strong>{other.name}</strong><small>{a===current.id?'Connected figure':'Connected figure'} · {other.dates}</small></span><ArrowRight size={14}/></button>
                })}
              </div>
            </div>
            <div className="panel-bottom"><button className="solid-button full" onClick={()=>setView('lineage')}><Network size={15}/> Focus this network</button><button className="text-button" onClick={()=>setShowProfile(false)}>Close details <ArrowLeft size={13}/></button></div>
          </aside>
          {!showProfile && <button className="reopen-panel" onClick={()=>setShowProfile(true)}><PanelRightOpen size={16}/> Scholar details</button>}
        </div>
        <div className="below-grid">
          <div className="info-card"><div className="info-icon"><Library size={18}/></div><div><strong>Books form their own network</strong><p>Follow authorship, commentaries, abridgements and the works that travelled between generations.</p></div><span className="coming-soon">COMING LATER</span></div>
          <div className="info-card"><div className="info-icon"><SlidersHorizontal size={18}/></div><div><strong>Filter by discipline and period</strong><p>Narrow the view without losing the wider historical context.</p></div><span className="coming-soon">IN PROGRESS</span></div>
        </div>
        <footer className="page-footer"><span>THE LIVING TIMELINE <i>·</i> AN EXPLORATION OF ISLAMIC SCHOLARSHIP</span><span>Historical claims will be published with traceable evidence.</span></footer>
      </section>
    </main>
  </div>
}

export default App