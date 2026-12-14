import React,{useState,useEffect} from 'react'
import {motion,AnimatePresence,useScroll,useTransform,useMotionValue,useSpring,useReducedMotion} from 'framer-motion'
const wave=a=>'M0 100'+Array.from({length:12},(_,i)=>`Q${i*200+100} ${100+(i%2?a:-a)} ${i*200+200} 100`).join('')
export function Waves(){const {scrollY}=useScroll(),calm=useTransform(scrollY,[0,700],[1,.08])
 return <motion.svg aria-hidden="true" viewBox="0 0 1200 200" preserveAspectRatio="none" className="pointer-events-none fixed inset-x-0 top-1/4 -z-10 h-1/2 w-full" style={{scaleY:calm}}>
 {[90,60,35].map((a,i)=><motion.path key={a} d={wave(a)} fill="none" stroke={i===1?'var(--accent)':'var(--ink)'} strokeWidth="2" opacity=".13" animate={{x:[0,-400]}} transition={{duration:9+i*5,repeat:Infinity,ease:'linear'}}/>)}</motion.svg>}

const LINES=[['Sure, no problem!','I can’t take this on today.'],['Sorry if you felt bad.','I shouted at you. That was wrong.'],['No worries if not!','Can you send it by the 25th?']]
export function Unsent(){const still=useReducedMotion();const [s,set]=useState({i:0,n:0,p:0})
 const [no,yes]=LINES[s.i],text=s.p<2?no:yes
 useEffect(()=>{if(still)return;const end=s.n===text.length,wait=(s.p===0||s.p===2)&&end?(s.p?2600:900):s.p===1?35:60
  const t=setTimeout(()=>set(({i,n,p})=>p===0?(end?{i,n,p:1}:{i,n:n+1,p}):p===1?(n?{i,n:n-1,p}:{i,n:0,p:2}):p===2?(end?{i,n,p:3}:{i,n:n+1,p}):{i:(i+1)%3,n:0,p:0}),wait);return()=>clearTimeout(t)},[s,still])
 return <div className="card p-5 shadow-2xl"><p className="text-sm" style={{color:'var(--mute)'}}>{s.p<2?'What you type':'What you can say'}</p>
  <p className="read min-h-24 text-3xl" style={{textDecoration:s.p===1?'line-through':'none'}}>{still?yes:text.slice(0,s.n)}<motion.span animate={{opacity:[1,0]}} transition={{repeat:Infinity,duration:.8}} style={{color:'var(--accent)'}}>|</motion.span></p></div>}

export function Cover({book,onClick}){const x=useMotionValue(0),y=useMotionValue(0),rx=useSpring(y),ry=useSpring(x)
 return <div style={{perspective:900}}><motion.button onClick={onClick} style={{rotateX:rx,rotateY:ry,background:'#14213d',color:'#f3efe7'}} whileHover={{scale:1.04}} whileTap={{scale:.97}}
  onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();x.set((e.clientX-r.left-r.width/2)/7);y.set(-(e.clientY-r.top-r.height/2)/10)}} onPointerLeave={()=>{x.set(0);y.set(0)}}
  className="flex aspect-[2/3] w-56 flex-col justify-between rounded-r-2xl border-l-8 border-[#c9770c] p-5 text-left shadow-2xl"><b className="text-2xl leading-tight">{book.title}</b><span>{book.author}</span></motion.button></div>}

export function Fears({book,open}){const items=book.chapters.map((c,i)=>({i,title:c.title,fear:c.blocks.find(b=>b.t==='fear')?.text,say:c.blocks.find(b=>b.t==='say')?.text})).filter(x=>x.fear&&x.say);const [a,set]=useState(0),c=items[a]
 if(!c)return null
 return <section className="py-12"><h2 className="mb-4 text-2xl font-extrabold">Which fear stops you?</h2>
  <div className="flex flex-wrap gap-2">{items.map((x,i)=><motion.button whileHover={{y:-3}} key={i} aria-pressed={i===a} onClick={()=>set(i)} className={'btn '+(i===a?'solid':'')}>{x.fear.replace(/\.$/,'')}</motion.button>)}</div>
  <div style={{perspective:1000}} className="mt-5"><AnimatePresence mode="wait"><motion.div key={a} initial={{rotateX:-70,opacity:0}} animate={{rotateX:0,opacity:1}} exit={{rotateX:70,opacity:0}} transition={{duration:.3}} className="card p-6">
   <p className="read text-2xl">{c.say}</p><button className="btn mt-4" onClick={()=>open(c.i)}>Read {c.title}</button></motion.div></AnimatePresence></div></section>}

export function Practice({book}){const cards=book.chapters.flatMap(c=>c.blocks.filter(b=>b.t==='table'&&b.head[0]==='If they say').flatMap(b=>b.rows))
 const [n,setN]=useState(0),[flip,setFlip]=useState(false),[they,you]=cards[n]||[]
 if(!they)return <p>This book has no practice cards.</p>
 return <section className="mx-auto max-w-xl py-8 text-center"><h1 className="text-3xl font-extrabold">Practise the second minute</h1><p className="mt-2">Say your reply out loud. Then flip the card.</p>
  <AnimatePresence mode="wait"><motion.div key={n} initial={{x:120,rotate:6,opacity:0}} animate={{x:0,rotate:0,opacity:1}} exit={{x:-120,rotate:-6,opacity:0}} className="my-6" style={{perspective:1200}}>
   <motion.button onClick={()=>setFlip(!flip)} animate={{rotateY:flip?180:0}} transition={{duration:.6}} className="relative h-72 w-full" style={{transformStyle:'preserve-3d'}}>
    {[[they,'They say'],[you,'You can say']].map(([t,l],i)=><span key={l} aria-hidden={flip!==!!i} className="card read absolute inset-0 flex flex-col items-center justify-center p-6 text-2xl shadow-xl" style={{backfaceVisibility:'hidden',transform:i?'rotateY(180deg)':undefined}}><small className="mb-3 text-sm" style={{color:'var(--accent)'}}>{l}</small>{t}</span>)}
   </motion.button></motion.div></AnimatePresence>
  <button className="btn solid" onClick={()=>{setFlip(false);setN((n+1)%cards.length)}}>Next card</button><p className="mt-3 text-sm">{n+1} of {cards.length}</p></section>}
