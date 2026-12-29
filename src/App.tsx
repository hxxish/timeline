import { useMemo, useState } from 'react'
import {
  Search, ZoomIn, ZoomOut, Maximize2, Network, BookOpen, Users, Clock3,
  ArrowLeft, ArrowRight, X, ExternalLink, PanelRightOpen, Sparkles,
  GitBranch, Compass, Library, CircleHelp, Menu, Sun, Moon
} from 'lucide-react'
import { scholarRows, evidenceMap, sourceRecords, quoteRecords, regionGroups, bookRecords } from './data'
import './App.css'

type Scholar = { id:string; name:string; arabic:string; death:number; teachers:string[]; region:string; x:number; y:number; initials:string }
const regions = Object.entries(regionGroups) as [string,string][]
const scholars: Scholar[] = scholarRows.trim().split('\n').map(line => {
  const [id,name,arabic,death,teacherList] = line.split('|')
  return { id, name, arabic, death:Number(death), teachers:teacherList ? teacherList.split(',') : [], region:regions.find(([,ids])=>ids.split(' ').includes(id))?.[0] ?? 'Unassigned', x:0, y:0, initials:arabic?.trim().slice(0,1) ?? name.slice(0,1) }
})
const scholarById = Object.fromEntries(scholars.map(p=>[p.id,p])) as Record<string,Scholar>
const knownLinks = Object.keys(evidenceMap)
const books = bookRecords as [string,string,[string,string]][]
const regionNames = regions.map(([name])=>name)
const periodFor = (d:number) => d < 100 ? '1st century AH' : d < 200 ? '2nd century AH' : d < 300 ? '3rd century AH' : d < 400 ? '4th century AH' : d < 500 ? '5th century AH' : d < 600 ? '6th century AH' : d < 700 ? '7th century AH' : d < 800 ? '8th century AH' : d < 900 ? '9th century AH' : d < 1000 ? '10th century AH' : d < 1100 ? '11th century AH' : d < 1200 ? '12th century AH' : d < 1300 ? '13th century AH' : '14th–15th century AH'
const xFor = (d:number, zoom:number) => (60 + zoom * (d <= 300 ? d*10 : 3000+(d-300)*1.8))
const linkKey = (teacher:string, student:string) => teacher+'>'+student
const evidenceKey = (teacher:string, student:string) => evidenceMap[linkKey(teacher,student)] as string | undefined
const sourceFor = (teacher:string, student:string) => {
  const key=evidenceKey(teacher,student)
  return key ? (sourceRecords as Record<string,[string,string,string]>)[key] : undefined
}
const validTeachers = (p:Scholar) => p.teachers.map(id=>scholarById[id]).filter(Boolean)
const validStudents = (p:Scholar) => scholars.filter(s=>s.teachers.includes(p.id))

function App() {
  const [selected,setSelected]=useState('abbas')
  const [trail,setTrail]=useState<string[]>([])
  const [query,setQuery]=useState('')
  const [onlySourced,setOnlySourced]=useState(false)
  const [zoom,setZoom]=useState(1)
  const [view,setView]=useState<'timeline'|'network'|'books'>('timeline')
  const [showProfile,setShowProfile]=useState(false)
  const [showRelations,setShowRelations]=useState(true)
  const [mobileMenu,setMobileMenu]=useState(false)
  const [theme,setTheme]=useState<'dark'|'light'>('dark')
  const current=scholarById[selected] ?? scholars[0]
  const teachers=useMemo(()=>validTeachers(current).filter(p=>!onlySourced||evidenceKey(p.id,current.id)),[current,onlySourced])
  const students=useMemo(()=>validStudents(current).filter(p=>!onlySourced||evidenceKey(current.id,p.id)),[current,onlySourced])
  const filtered=useMemo(()=>scholars.filter(p=>!query || p.name.toLowerCase().includes(query.toLowerCase()) || p.arabic.includes(query)),[query])
  const positions=useMemo(()=>{
    const out:Record<string,{x:number;y:number}>={}
    let top=58
    for(const region of regionNames){
      const rows:number[]=[]
      const members=scholars.filter(p=>p.region===region).sort((a,b)=>a.death-b.death)
      for(const p of members){
        const x=xFor(p.death,zoom)
        let row=0
        while((rows[row]??-Infinity)>x-20) row++
        rows[row]=x+Math.max(95,p.name.length*7.2+35)
        out[p.id]={x,y:top+45+row*34}
      }
      top+=54+Math.max(1,rows.length)*34
    }
    return {nodes:out,height:top+30,width:xFor(1470,zoom)+140}
  },[zoom])
  const filteredIds=new Set(filtered.map(p=>p.id))
  const connectedIds=new Set([selected,...teachers.map(p=>p.id),...students.map(p=>p.id)])
  const selectPerson=(id:string)=>{
    if(id===selected){setShowProfile(v=>!v);return}
    setTrail(t=>[...t,selected]);setSelected(id);setShowProfile(false);setView('network')
  }
  const goBack=()=>{const prev=trail[trail.length-1];if(prev){setTrail(t=>t.slice(0,-1));setSelected(prev);setShowProfile(false);setView('network')}}
  const works=books.flatMap(([title,author,[commentary,commentator]])=>author===selected?[title]:commentator===selected?[commentary]:[])
  const sourcedCount=knownLinks.length
  const visibleLinks=scholars.flatMap(student=>student.teachers.filter(id=>scholarById[id]).map(teacher=>({teacher,student:student.id})))
  const themeClass=theme==='light'?'light-theme':''
  return <div className={`app-shell ${themeClass}`}>
    <aside className={`sidebar ${mobileMenu?'sidebar-open':''}`}>
      <div className="brand"><div className="brand-mark"><span>م</span></div><div><div className="brand-name">THE LIVING TIMELINE</div><div className="brand-sub">ISLAMIC SCHOLARSHIP</div></div></div>
      <div className="side-rule"/><div className="side-label">EXPLORE</div>
      <button className={`nav-item ${view==='timeline'?'active':''}`} onClick={()=>{setView('timeline');setMobileMenu(false)}}><Clock3 size={17}/> Historical timeline</button>
      <button className={`nav-item ${view==='network'?'active':''}`} onClick={()=>{setView('network');setMobileMenu(false)}}><Network size={17}/> Teacher &amp; student network</button>
      <button className={`nav-item ${view==='books'?'active':''}`} onClick={()=>{setView('books');setMobileMenu(false)}}><Library size={17}/> Books &amp; commentaries</button>
      <div className="side-rule second"/><div className="side-label">DISPLAY</div>
      <button className="nav-item" onClick={()=>setShowRelations(v=>!v)}><GitBranch size={17}/> Relationship lines <span className="nav-toggle">{showRelations?'On':'Off'}</span></button>
      <button className="nav-item" onClick={()=>setOnlySourced(v=>!v)}><CircleHelp size={17}/> Sourced links only <span className="nav-toggle">{onlySourced?'On':'Off'}</span></button>
      <button className="nav-item" onClick={()=>setTheme(t=>t==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>} {theme==='dark'?'Light appearance':'Dark appearance'}</button>
      <div className="side-bottom"><div className="side-note"><Sparkles size={15}/><span>Built around evidence.<br/>Designed for discovery.</span></div><div className="version">DATASET PREVIEW <span>·</span> 166 PEOPLE</div></div>
    </aside>
    {mobileMenu&&<button className="mobile-scrim" onClick={()=>setMobileMenu(false)} aria-label="Close menu"/>}
    <main className="main-area">
      <header className="topbar">
        <button className="icon-button mobile-menu-button" onClick={()=>setMobileMenu(v=>!v)} aria-label="Menu"><Menu size={19}/></button>
        <div className="breadcrumb"><span>Explore</span><span className="crumb-slash">/</span><strong>{view==='timeline'?'Historical timeline':view==='network'?'Scholar network':'Books & commentaries'}</strong></div>
        <div className="top-actions"><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search 166 scholars..."/><kbd>⌘ K</kbd></div><button className="icon-button" onClick={()=>setShowProfile(v=>!v)} title="Scholar details"><Users size={18}/></button><div className="avatar">TL</div></div>
      </header>
      <section className="page-content">
        <div className="intro-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> A CONNECTED HISTORY OF KNOWLEDGE</div><h1>{view==='timeline'?'The scholarly timeline':view==='network'?'Follow the chains of knowledge':'Books and commentaries'}</h1><p className="intro-copy">{view==='timeline'?'Explore scholars by region and death year. Select a person to reveal their teachers and students.':view==='network'?'Teachers appear on the left, students on the right. Follow the chain one scholar at a time.':'Move between foundational works and the commentaries written around them.'}</p></div>
          <div className="intro-actions"><button className="outline-button" onClick={()=>setShowRelations(v=>!v)}><GitBranch size={15}/>{showRelations?'Hide connections':'Show connections'}</button><button className="solid-button" onClick={()=>setShowProfile(true)}><Compass size={15}/> Scholar profile</button></div>
        </div>
        <div className="stats-strip"><div className="stat"><span className="stat-icon"><Users size={16}/></span><div><strong>{scholars.length}</strong><small>SCHOLARS IN DATASET</small></div></div><div className="stat"><span className="stat-icon"><GitBranch size={16}/></span><div><strong>{visibleLinks.length}</strong><small>TEACHER LINKS LISTED</small></div></div><div className="stat"><span className="stat-icon"><BookOpen size={16}/></span><div><strong>{books.length}</strong><small>BOOK PAIRS</small></div></div><div className="stat-note"><span className="status-dot"/> Provisional data · Not fully source-verified</div></div>
        <div className="workspace">
          <div className="canvas-column">
            <div className="canvas-toolbar"><div className="view-tabs"><button className={view==='timeline'?'chosen':''} onClick={()=>setView('timeline')}><Clock3 size={14}/> Timeline</button><button className={view==='network'?'chosen':''} onClick={()=>setView('network')}><Network size={14}/> Network</button><button className={view==='books'?'chosen':''} onClick={()=>setView('books')}><BookOpen size={14}/> Books</button></div><div className="canvas-tools"><button className="tool-button" onClick={()=>setZoom(z=>Math.max(.45,z/1.25))} title="Zoom out"><ZoomOut size={16}/></button><span className="zoom-value">{Math.round(zoom*100)}%</span><button className="tool-button" onClick={()=>setZoom(z=>Math.min(2,z*1.25))} title="Zoom in"><ZoomIn size={16}/></button><span className="tool-divider"/><button className="tool-button" onClick={()=>setZoom(1)} title="Reset zoom"><Maximize2 size={15}/></button></div></div>
            <div className="map-legend"><span><i className="legend-dot selected-dot"/> Selected scholar</span><span><i className="legend-dot linked-dot"/> Teachers</span><span><i className="legend-dot" style={{background:'#c49a55'}}/> Students</span><span><i className="legend-line"/> Relationship</span></div>
            {view==='timeline'&&<div className="timeline-viewport expanded-timeline" key="timeline">
              <svg className="full-timeline" viewBox={`0 0 ${positions.width} ${positions.height}`} width={positions.width} height={positions.height} role="group" aria-label="Timeline by region and death year">
                {regionNames.map((region,i)=>{
                  const members=scholars.filter(p=>p.region===region)
                  const ys=members.map(p=>positions.nodes[p.id]?.y??0)
                  const top=Math.min(...ys)-28,bottom=Math.max(...ys)+22
                  return <g key={region}><rect x="0" y={top} width={positions.width} height={bottom-top} fill={i%2?'#ffffff03':'#b99b6809'}/><text x="12" y={top+16} className="region-label">{region}</text></g>
                })}
                {[11,50,100,150,200,250,300,500,700,900,1100,1300,1420].map(year=><g key={year}><line x1={xFor(year,zoom)} x2={xFor(year,zoom)} y1="30" y2={positions.height-15} className="year-guide"/><text x={xFor(year,zoom)+4} y="22" className="year-label">{year} AH</text></g>)}
                {showRelations&&visibleLinks.map(({teacher,student})=>{
                  const a=positions.nodes[teacher],b=positions.nodes[student];if(!a||!b)return null
                  const active=teacher===selected||student===selected
                  const sourced=!!evidenceKey(teacher,student)
                  if(onlySourced&&!sourced)return null
                  return <path key={teacher+'>'+student} d={`M ${a.x} ${a.y} C ${(a.x+b.x)/2} ${a.y}, ${(a.x+b.x)/2} ${b.y}, ${b.x} ${b.y}`} className={`timeline-link ${active?'active':''} ${sourced?'sourced':'unsourced'}`}/>
                })}
                {scholars.map(p=>{const pt=positions.nodes[p.id];if(!pt)return null;const dim=!filteredIds.has(p.id)||(view==='network'&&!connectedIds.has(p.id));return <g key={p.id} className={`timeline-person ${p.id===selected?'selected':''} ${connectedIds.has(p.id)?'connected':''} ${dim?'dimmed':''}`} role="button" tabIndex={0} onClick={()=>selectPerson(p.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectPerson(p.id)}}} aria-label={`Select ${p.name}`}><circle cx={pt.x} cy={pt.y} r={p.id===selected?8:5}/><text x={pt.x+10} y={pt.y+4}>{p.name}</text></g>})}
              </svg>
            </div>}
            {view==='network'&&<div className="network-stage">
              <div className="network-top-actions">{trail.length>0&&<button className="network-back" onClick={goBack}><ArrowLeft size={13}/> Back through scholars</button>}<button className="network-back" onClick={()=>setShowProfile(v=>!v)}>Profile details</button></div><div className="network-heading"><span>TEACHERS</span><span className="network-focus">{current.name}<small>{current.arabic}</small></span><span>STUDENTS</span></div>
              <div className="network-columns">
                <div className="network-side">{teachers.map(p=><button key={p.id} className="network-person teacher" onClick={()=>selectPerson(p.id)}><span className="network-dot"/><span><strong>{p.name}</strong><small>{p.death} AH · {p.region}</small></span><ArrowRight size={14}/></button>)}</div>
                <div className="network-center"><div className="central-medallion">{current.initials}</div><strong>{current.name}</strong><span className="ar-text">{current.arabic}</span><small>Died c. {current.death} AH</small></div>
                <div className="network-side">{students.map(p=><button key={p.id} className="network-person student" onClick={()=>selectPerson(p.id)}><span><strong>{p.name}</strong><small>{p.death} AH · {p.region}</small></span><ArrowRight size={14}/><span className="network-dot"/></button>)}</div>
              </div>
              {!teachers.length&&!students.length&&<p className="empty-network">No listed teacher or student links for this scholar in the current dataset.</p>}
              <div className="network-footnote">Solid accent = a source reference is recorded (awaiting review). Dashed = relationship listed but not yet source-checked.</div>
              <div className="network-evidence"><h3>Evidence recorded for this network</h3>{[...teachers.map(p=>[p,current] as const),...students.map(p=>[current,p] as const)].map(([a,b])=>{const ev=sourceFor(a.id,b.id);if(!ev)return null;const [source,quote,url]=ev;return <article className="evidence-card" key={a.id+'>'+b.id}><strong>{a.name} → {b.name}</strong><p className="ar-text" dir="rtl">{(quoteRecords as Record<string,string>)[a.id+'>'+b.id]||quote}</p><a href={url} target="_blank" rel="noreferrer">{source} <ExternalLink size={12}/></a><small>Source reference located; not yet independently reviewed.</small></article>})}</div>
            </div>}
            {view==='books'&&<div className="books-stage"><p className="books-intro">A small starter set of work/commentary relationships from the reference file. These are navigational links, not a complete bibliography.</p>{books.map(([title,author,[commentary,commentator]])=><div className="book-pair" key={title}><div className="book-entry"><BookOpen size={18}/><div><strong>{title}</strong><small>Author: {scholarById[author]?.name??author}</small></div><button onClick={()=>{setSelected(author);setView('network');setShowProfile(true)}}>Open author</button></div><div className="book-connector">COMMENTARY / EXPLANATION</div><div className="book-entry commentary"><BookOpen size={18}/><div><strong>{commentary}</strong><small>By: {scholarById[commentator]?.name??commentator}</small></div><button onClick={()=>{setSelected(commentator);setView('network');setShowProfile(true)}}>Open author</button></div></div>)}</div>}
            <div className="canvas-footer"><span><span className="footer-dot"/> {view==='timeline'?'Regional chronology':view==='network'?'Focused teacher–student network':'Linked works'} · Dates shown by death year</span><button onClick={()=>setView(view==='timeline'?'network':'timeline')}>{view==='timeline'?'Focus selected network':'Return to timeline'} <ArrowRight size={13}/></button></div>
          </div>
          <aside className={`detail-panel ${showProfile?'':'panel-hidden'}`}>
            <div className="panel-top"><div className="panel-kicker">SELECTED SCHOLAR</div><button className="icon-button small" onClick={()=>setShowProfile(false)} title="Close panel"><X size={16}/></button></div>
            <div className="profile-medallion"><span>{current.initials}</span><i/></div><div className="profile-name">{current.name}</div><div className="profile-arabic" lang="ar" dir="rtl">{current.arabic}</div>
            <div className="profile-dates">Died c. {current.death} AH <span>·</span> {current.region}</div><div className="profile-tags"><span>{periodFor(current.death)}</span><span>{teachers.length} teachers</span><span>{students.length} students</span></div>
            <p className="profile-note">This is a preliminary index entry. A full biography, precise chronology, scholarly evaluations and source-by-source documentation still need to be added.</p>
            <div className="verification"><span className="verification-icon"><CircleHelp size={14}/></span><div><strong>Provisional dataset</strong><small>Dates, regional placements and relationships are not yet fully verified. Do not treat every listed link as established.</small></div></div>
            <div className="panel-section"><div className="section-heading"><span>NETWORK</span><small>DIRECT LINKS</small></div><div className="network-counts"><div><strong>{teachers.length}</strong><small>Teachers</small></div><div><strong>{students.length}</strong><small>Students</small></div></div>
              <div className="connection-list">{[...teachers,...students].map(p=><button className="connection-person" key={p.id} onClick={()=>selectPerson(p.id)}><span className="mini-medallion">{p.initials}</span><span><strong>{p.name}</strong><small>{p.id&&current.teachers.includes(p.id)?'Listed teacher':'Listed student'} · c. {p.death} AH</small></span><ArrowRight size={14}/></button>)}</div>
            </div>
            <div className="panel-section"><div className="section-heading"><span>WORKS IN STARTER INDEX</span></div>{works.length?works.map(w=><p key={w} className="profile-note">{w}</p>):<p className="profile-note">No work currently linked in the starter set.</p>}</div>
            <div className="panel-bottom"><button className="solid-button full" onClick={()=>setView('network')}><Network size={15}/> Focus this network</button><button className="text-button" onClick={()=>setShowProfile(false)}>Close details <ArrowLeft size={13}/></button></div>
          </aside>
          {!showProfile&&<button className="reopen-panel" onClick={()=>setShowProfile(true)}><PanelRightOpen size={16}/> Scholar details</button>}
        </div>
        <div className="below-grid"><div className="info-card"><div className="info-icon"><Library size={18}/></div><div><strong>Books form their own network</strong><p>Follow authorship, commentaries, abridgements and the works that travelled between generations.</p></div><span className="coming-soon">STARTER SET</span></div><div className="info-card"><div className="info-icon"><GitBranch size={18}/></div><div><strong>Evidence before certainty</strong><p>Links with a recorded source are distinguished from relationships still awaiting source checks.</p></div><span className="coming-soon">IN PROGRESS</span></div></div>
        <footer className="page-footer"><span>THE LIVING TIMELINE <i>·</i> AN EXPLORATION OF ISLAMIC SCHOLARSHIP</span><span>Dates, placements and relationships remain provisional pending review.</span></footer>
      </section>
    </main>
  </div>
}
export default App
