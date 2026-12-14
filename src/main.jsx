import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,AnimatePresence,MotionConfig,useScroll,useSpring} from 'framer-motion'
import books from './books'
import {Waves,Unsent,Cover,Fears,Practice} from './fx'
import './index.css'

const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('sc-'+k))??d}catch{return d}}
function useSaved(k,d){const [v,set]=useState(()=>load(k,d));useEffect(()=>{try{localStorage.setItem('sc-'+k,JSON.stringify(v))}catch{}},[v]);return[v,set]}
const WAVE="M488 322C515 285 520 152 573 152C630 152 630 492 692 492C750 492 745 219 805 219C860 219 860 389 910 389C960 389 955 323 1005 323H1087"
const Logo=({className})=><svg viewBox="460 125 670 395" className={className} aria-hidden="true">
 <motion.path d={WAVE} fill="none" stroke="var(--ink)" strokeWidth="30" strokeLinecap="round" initial={{pathLength:0}} animate={{pathLength:1}} transition={{duration:1.8,ease:'easeInOut'}}/>
 <motion.circle cx="1087" cy="323" r="38" fill="var(--accent)" initial={{scale:0}} animate={{scale:1}} transition={{delay:1.7}}/></svg>

function Spoken({text}){return <p className="read text-2xl sm:text-3xl" aria-label={text}>{text.split(' ').map((w,i)=>
 <motion.span aria-hidden="true" key={i} initial={{opacity:.12}} whileInView={{opacity:1}} viewport={{once:true,margin:'-60px'}} transition={{delay:i*.07}}>{w} </motion.span>)}</p>}

function Replies({head,rows}){const [open,setOpen]=useState({});return <div className="space-y-2">
 <p className="text-sm" style={{color:'var(--mute)'}}>Tap a line to see the reply.</p>
 {rows.map((r,i)=><button key={i} aria-expanded={!!open[i]} onClick={()=>setOpen({...open,[i]:!open[i]})} className="card block w-full p-4 text-left">
  <b>{r[0]}</b>
  <AnimatePresence initial={false}>{open[i]&&<motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden">
   {r.slice(1).map((x,j)=><p key={j} className="read pt-3 text-lg"><span className="mr-2 text-sm font-semibold" style={{color:'var(--accent)'}}>{head[j+1]}</span>{x}</p>)}</motion.div>}</AnimatePresence>
 </button>)}</div>}

function Block({b,calm}){
 if(b.t==='table')return <Replies head={b.head} rows={b.rows}/>
 if(b.t==='fear')return <motion.p initial={{filter:'blur(5px)'}} whileInView={{filter:'blur(0px)'}} viewport={{once:true,margin:'-80px'}} transition={{duration:1}} className="read text-xl italic" style={{color:'var(--mute)'}}><b className="not-italic">The fear: </b>{b.text}</motion.p>
 if(b.t==='say')return <div className="card border-l-4 p-5" style={{borderColor:'var(--accent)'}}><motion.div className="mb-3 h-1 origin-left rounded" style={{background:'var(--accent)'}} initial={{scaleX:0}} whileInView={{scaleX:1}} viewport={{once:true}} transition={{duration:1.2}}/><p className="mb-2 text-sm font-semibold">Say this</p>{calm?<p className="read text-2xl">{b.text}</p>:<Spoken text={b.text}/>}</div>
 if(b.t==='try')return <p className="rounded-xl border border-dashed p-4"><b>Try it: </b>{b.text}</p>
 const m=b.text.match(/^(What is really happening\.|The method:|If [^:"]{2,40}:|When [^.:]{2,40}[.:])(.*)$/)
 return <p className="read">{m?<><b>{m[1]}</b>{m[2]}</>:b.text}</p>}

function Marks({marks,setMarks,go}){
 const edit=(id,p)=>setMarks(marks.map(m=>m.id===id?{...m,...p}:m))
 if(!marks.length)return <p>No bookmarks yet. Press “Save” beside any line.</p>
 return marks.map(m=><motion.div layout key={m.id} className="card mb-3 border-l-4 p-3" style={{borderColor:m.color}}>
  <input aria-label="Bookmark name" className="w-full bg-transparent font-semibold" value={m.name} onChange={e=>edit(m.id,{name:e.target.value})}/>
  <textarea aria-label="Note" placeholder="Add your note" className="w-full bg-transparent text-sm" value={m.note} onChange={e=>edit(m.id,{note:e.target.value})}/>
  <div className="flex items-center gap-2">{['#c9770c','#2f7d5c','#3567b7','#b0456a'].map((c,i)=><button key={c} aria-label={'Colour '+(i+1)} aria-pressed={m.color===c} onClick={()=>edit(m.id,{color:c})} className="h-6 w-6 rounded-full" style={{background:c,outline:m.color===c?'2px solid var(--ink)':undefined}}/>)}
   <button className="btn ml-auto" onClick={()=>go(m)}>Open</button><button className="btn" onClick={()=>setMarks(marks.filter(x=>x.id!==m.id))}>Delete</button></div></motion.div>)}

function Panel({title,close,children}){useEffect(()=>{const f=e=>e.key==='Escape'&&close();addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[close])
 return <><motion.div className="fixed inset-0 z-20 bg-black/40" onClick={close} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}/>
 <motion.aside role="dialog" aria-label={title} initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'tween'}} className="fixed inset-y-0 right-0 z-30 w-[min(92vw,26rem)] overflow-y-auto p-5" style={{background:'var(--bg)',paddingTop:'calc(1.25rem + env(safe-area-inset-top,0px))'}}>
 <div className="mb-4 flex justify-between"><h2 className="text-xl font-extrabold">{title}</h2><button autoFocus className="btn" onClick={close}>Close</button></div>{children}</motion.aside></>}

const TABS=['home','library','read','practice','bookmarks','about']
const route=()=>location.hash.slice(1)||'home'
function App(){
 const [r,setR]=useState(route),[toc,setToc]=useState(false),[q,setQ]=useState(''),[jump,setJump]=useState(null),[focus,setFocus]=useState(false)
 const [marks,setMarks]=useSaved('marks',[]),[last,setLast]=useSaved('place',{book:books[0].id,c:0}),[size,setSize]=useSaved('size',19)
 const [look,setLook]=useSaved('look',matchMedia('(prefers-color-scheme: dark)').matches?'night':'ink')
 const {scrollYProgress}=useScroll(),bar=useSpring(scrollYProgress,{stiffness:120,damping:30})
 const m=r.match(/^read-([a-z0-9]+)-(\d+)$/),tab=m?'read':TABS.includes(r)?r:'home'
 const place=m?{book:m[1],c:+m[2]}:last
 const book=books.find(b=>b.id===place.book)||books[0],at=book.chapters[place.c]?place.c:0,ch=book.chapters[at]
 useEffect(()=>{document.documentElement.dataset.look=look},[look])
 useEffect(()=>{const f=()=>setR(route());addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
 useEffect(()=>{if(tab==='read')setLast({book:book.id,c:at});scrollTo(0,0)},[r])
 useEffect(()=>{if(jump===null)return;const t=setTimeout(()=>{document.getElementById('b'+jump)?.scrollIntoView({block:'center',behavior:'smooth'});setJump(null)},900);return()=>clearTimeout(t)},[jump,r])
 const nav=h=>{setToc(false);location.hash=h;setR(h)}
 const read=(c,id=book.id)=>nav(`read-${id}-${c}`)
 const open=x=>{setJump(x.b);read(x.c,x.book||books[0].id)}
 const mine=x=>(x.book||books[0].id)===book.id
 const save=i=>{const b=ch.blocks[i],has=marks.find(x=>mine(x)&&x.c===at&&x.b===i);setMarks(has?marks.filter(x=>x!==has):[...marks,{id:Date.now(),book:book.id,c:at,b:i,name:ch.title,note:(b.text||b.rows[0][0]).slice(0,80),color:'#c9770c'}])}
 const Tabs=({className})=><nav aria-label="Main" className={className}>{TABS.map(t=><button key={t} aria-current={tab===t?'page':undefined} onClick={()=>nav(t)} className="relative px-2 py-2 text-xs font-semibold capitalize sm:px-3 sm:text-sm">
  {tab===t&&<motion.span layoutId={'pill'+className} className="absolute inset-0 rounded-full" style={{background:'color-mix(in srgb,var(--accent) 28%,transparent)'}}/>}<span className="relative">{t}{t==='bookmarks'&&marks.length?` ${marks.length}`:''}</span></button>)}</nav>
 const found=book.chapters.map((c,i)=>({...c,i})).filter(c=>JSON.stringify(c).toLowerCase().includes(q.toLowerCase()))
 return <MotionConfig reducedMotion="user"><Waves/>
  <header className="sticky z-10 flex items-center gap-2 px-4 py-2 backdrop-blur" style={{top:'env(safe-area-inset-top,0px)',background:'color-mix(in srgb,var(--bg) 85%,transparent)'}}>
   <button onClick={()=>nav('home')} className="mr-auto flex items-center gap-2 font-extrabold"><Logo className="w-10"/>SthirClarity</button>
   {Tabs({className:"hidden gap-1 md:flex"})}<button className="btn" onClick={()=>setLook({ink:'forest',forest:'night',night:'ink'}[look])}>Colour</button>
   {tab==='read'&&<motion.div className="absolute bottom-0 left-0 h-1 w-full origin-left" style={{scaleX:bar,background:'var(--accent)'}}/>}
  </header>
  {Tabs({className:"card fixed inset-x-2 bottom-2 z-10 flex justify-between p-1 shadow-xl md:hidden"})}
  <AnimatePresence mode="wait"><motion.main key={r} initial={{opacity:0,clipPath:'inset(0 0 0 100%)'}} animate={{opacity:1,clipPath:'inset(0 0 0 0%)',transitionEnd:{clipPath:'none'}}} exit={{opacity:0,x:-40}} transition={{duration:.4}} className="mx-auto max-w-5xl px-4 pb-24">
  {tab==='home'&&<><section className="grid items-center gap-8 py-10 md:grid-cols-2"><div><h1 className="text-4xl font-extrabold leading-tight sm:text-6xl">Say the thing you keep deleting.</h1><button className="btn solid mt-6" onClick={()=>read(at)}>Start reading</button></div><Unsent/></section><Fears book={book} open={read}/></>}
  {tab==='library'&&<section className="py-8"><h1 className="mb-6 text-3xl font-extrabold">Library</h1><div className="flex flex-wrap gap-10">{books.map(b=><div key={b.id}><Cover book={b} onClick={()=>read(last.book===b.id?last.c:0,b.id)}/><p className="read mt-3 w-56">{b.blurb}</p></div>)}</div>
   <h2 className="mt-10 text-xl font-extrabold">Inside {book.short}</h2><input aria-label="Search the book" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search: money, sorry, boss…" className="card my-4 w-full p-3"/>
   {!found.length&&<p>Nothing found. Try a shorter word.</p>}<div className="grid gap-3 md:grid-cols-3">{found.map(c=><motion.button layout whileHover={{y:-5}} key={c.i} onClick={()=>read(c.i)} className="card p-4 text-left"><b>{c.title}</b></motion.button>)}</div></section>}
  {tab==='read'&&<article className="mx-auto max-w-2xl py-6" style={{fontSize:size}}>
   <div className="mb-6 flex flex-wrap gap-2 text-sm"><button className="btn" onClick={()=>setToc(true)}>Chapters</button><button className="btn" aria-label="Smaller text" onClick={()=>setSize(Math.max(16,size-2))}>A−</button><button className="btn" aria-label="Larger text" onClick={()=>setSize(Math.min(27,size+2))}>A+</button><button className={'btn '+(focus?'solid':'')} aria-pressed={focus} onClick={()=>setFocus(!focus)}>Focus mode</button></div>
   <motion.p aria-hidden="true" initial={{scale:2,opacity:0}} animate={{scale:1,opacity:.3}} transition={{duration:.9}} className="text-7xl font-extrabold" style={{color:'var(--accent)'}}>{at+1}</motion.p>
   <h1 className="mb-8 text-3xl font-extrabold leading-tight sm:text-5xl">{ch.title.split(' ').map((w,i)=><span key={i} className="mr-[.25em] inline-block overflow-hidden pb-1 align-bottom"><motion.span className="inline-block" initial={{y:'110%'}} animate={{y:0}} transition={{delay:.4+i*.08}}>{w}</motion.span></span>)}</h1>
   {ch.blocks.map((b,i)=>{const s=marks.find(x=>mine(x)&&x.c===at&&x.b===i);return <motion.div id={'b'+i} key={book.id+at+'-'+i+focus} initial={{opacity:focus?.2:1}} whileInView={{opacity:1}} viewport={{once:!focus,margin:focus?'-30% 0px -30% 0px':'0px'}} animate={focus?{opacity:.2}:{opacity:1}} className="mb-5 border-r-4 pr-3" style={{borderColor:s?.color||'transparent'}}>
    <Block b={b} calm={/not okay/i.test(ch.title)}/><button className="ml-auto block text-xs font-semibold opacity-70" aria-pressed={!!s} onClick={()=>save(i)}>{s?'Saved ✓':'Save'}</button></motion.div>})}
   <div className="flex justify-between pt-6">{at>0?<button className="btn" onClick={()=>read(at-1)}>Previous</button>:<span/>}<button className="btn solid" onClick={()=>at<book.chapters.length-1?read(at+1):nav('practice')}>{at<book.chapters.length-1?'Next chapter':'Practise'}</button></div></article>}
  {tab==='practice'&&<Practice book={book}/>}
  {tab==='bookmarks'&&<section className="mx-auto max-w-xl py-8"><h1 className="mb-5 text-3xl font-extrabold">Bookmarks</h1><Marks marks={marks} setMarks={setMarks} go={open}/></section>}
  {tab==='about'&&<section className="mx-auto max-w-xl py-10 text-center"><Logo className="mx-auto w-64"/><h1 className="mt-4 text-3xl font-extrabold">SthirClarity</h1><p className="read mt-4 text-xl">A place to read books that help you speak clearly. The first is by {books[0].author}.</p><p className="mt-4 text-sm">Your bookmarks stay on this device.</p></section>}
  </motion.main></AnimatePresence>
  <AnimatePresence>{toc&&<Panel title="Chapters" close={()=>setToc(false)}>{book.chapters.map((c,i)=><button key={i} onClick={()=>read(i)} aria-current={i===at} className="block w-full py-2 text-left" style={{fontWeight:i===at?800:400}}>{c.title}</button>)}</Panel>}</AnimatePresence>
 </MotionConfig>}
createRoot(document.getElementById('root')).render(<App/>)
