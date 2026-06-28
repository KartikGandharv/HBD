import { useState, useEffect, useMemo, useCallback } from 'react'
import './App.css'

// 💡 Personalize the birthday wishes that scroll by at the end
const MESSAGES = [
  { emojis: ['🎂', '✨', '🎈'], text: 'One year older, ten times hotter..' },
  { emojis: ['💖', '🌙', '💫'], text: 'May all your delulu come trululu..' },
  { emojis: ['🐱', '🎵', '💕'], text: 'Have a purrfect ♪(^∇^*) birthday..' },
  { emojis: ['�', '💙', '💌'], text: 'Roses are red, skies are blue.. I just wanna say Happy Birthday to you..' },
]

const BG_EMOJIS = ['🤍', '✨', '🌙', '💗', '⭐', '💕']

function FloatingBackground() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        delay: Math.random() * 6,
        duration: 5 + Math.random() * 6,
        emoji: BG_EMOJIS[Math.floor(Math.random() * BG_EMOJIS.length)],
        size: 14 + Math.random() * 22,
      })),
    []
  )
  return (
    <div className="bg-float" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="bg-piece"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            fontSize: `${p.size}px`,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  )
}

/* ---------- Scene 1: Intro ---------- */
function Intro({ onBegin }) {
  return (
    <div className="card fade-in">
      <h1 className="title">Is it your birthday today??</h1>
      <p className="subtitle">Something magical is about to happen... ✨</p>
      <div className="lines">
        <p>But first we need to fix your heart 💕</p>
        <p>Because it deals with so much and needs love</p>
      </div>
      <div className="emoji-row">✨ 💗 ✨</div>
      <button className="btn" onClick={onBegin}>
        Let's Begin! &lt;3
      </button>
    </div>
  )
}

/* ---------- A draggable heart piece (mouse + touch) ---------- */
function DraggablePiece({ side, onDropped }) {
  const [pos, setPos] = useState(null)

  const handleDown = (e) => {
    e.preventDefault()
    const start = e.touches ? e.touches[0] : e
    setPos({ x: start.clientX, y: start.clientY })

    const move = (ev) => {
      const p = ev.touches ? ev.touches[0] : ev
      setPos({ x: p.clientX, y: p.clientY })
    }
    const up = (ev) => {
      const p = ev.changedTouches ? ev.changedTouches[0] : ev
      const target = document.elementFromPoint(p.clientX, p.clientY)
      if (target && target.closest('.heart-slot')) {
        onDropped(side)
      }
      setPos(null)
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
      window.removeEventListener('touchmove', move)
      window.removeEventListener('touchend', up)
    }

    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    window.addEventListener('touchmove', move, { passive: false })
    window.addEventListener('touchend', up)
  }

  return (
    <span
      className={`heart-piece piece-${side} ${pos ? 'dragging' : ''}`}
      style={pos ? { left: pos.x, top: pos.y } : undefined}
      onMouseDown={handleDown}
      onTouchStart={handleDown}
    >
      ❤️
    </span>
  )
}

/* ---------- Scene 2: Mend the Heart ---------- */
function MendHeart({ onComplete }) {
  const [left, setLeft] = useState(false)
  const [right, setRight] = useState(false)
  const done = left && right

  const onDropped = useCallback((side) => {
    if (side === 'left') setLeft(true)
    if (side === 'right') setRight(true)
  }, [])

  useEffect(() => {
    if (done) {
      const t = setTimeout(onComplete, 1100)
      return () => clearTimeout(t)
    }
  }, [done, onComplete])

  return (
    <div className="card fade-in">
      <h1 className="title">💕 Mend the Heart 💕</h1>

      <div className="mend-stage">
        {!left && <DraggablePiece side="left" onDropped={onDropped} />}

        <div className="heart-slot">
          <span className="heart-outline">🤍</span>
          <span className={`heart-half half-left ${left ? 'show' : ''}`}>❤️</span>
          <span className={`heart-half half-right ${right ? 'show' : ''}`}>❤️</span>
        </div>

        {!right && <DraggablePiece side="right" onDropped={onDropped} />}
      </div>

      <p className="hint-box">
        💡 Left piece goes on the left, right piece goes on the right
      </p>
    </div>
  )
}

/* ---------- Scene 3: Heart is Whole ---------- */
function WholeHeart({ onReveal }) {
  return (
    <div className="card fade-in whole-card" onClick={onReveal}>
      <h2 className="whole-title">✨ Your Heart is Whole Again! ✨</h2>
      <div className="whole-heart">❤️</div>
      <p className="whole-line">💕 Close your eyes and make a beautiful wish... 💕</p>
      <p className="hint-box">
        💡 Tap the heart when you're ready to see your birthday message 🐻
      </p>
    </div>
  )
}

/* ---------- Typewriter for the final carousel ---------- */
function useTypewriter(messages) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')

  useEffect(() => {
    const full = messages[index].text
    let char = 0
    let timer

    const type = () => {
      char++
      setText(full.slice(0, char))
      if (char < full.length) {
        timer = setTimeout(type, 55)
      } else {
        timer = setTimeout(() => {
          setIndex((i) => (i + 1) % messages.length)
        }, 1800)
      }
    }
    timer = setTimeout(type, 300)
    return () => clearTimeout(timer)
  }, [index, messages])

  return { index, text }
}

/* ---------- Scene 4: Birthday Messages ---------- */
function FinalMessages({ onReveal }) {
  const { index, text } = useTypewriter(MESSAGES)
  const current = MESSAGES[index]

  return (
    <div className="final-wrap fade-in">
      <div className="message-card">
        <div className="message-emojis">
          {current.emojis.map((e, i) => (
            <span key={i}>{e}</span>
          ))}
        </div>
        <p className="message-text">
          {text}
          <span className="caret">|</span>
        </p>
        <div className="message-dots">
          {MESSAGES.map((_, i) => (
            <span key={i} className={`mdot ${i === index ? 'active' : ''}`} />
          ))}
        </div>
        <p className="message-sub">Messages from my heart</p>
      </div>

      <div className="penguin" aria-hidden="true">
        <div className="confetti-burst">🎊</div>
        🐧
        <div className="party-hat">🎉</div>
      </div>

      <button className="btn" onClick={onReveal}>
        One last thing... 💌
      </button>
    </div>
  )
}

/* ---------- Scene 5: Personal Letter ---------- */
function LoveLetter() {
  return (
    <div className="letter-wrap fade-in">
      <div className="letter-card">
        <div className="message-emojis">
          <span>💌</span>
          <span>🍇</span>
          <span>💖</span>
        </div>
        <p className="letter-greeting">Happy Birthday, Mere Meethe Meethe ANGOOR.. 🍇💕</p>
        <p className="letter-body">
          Thank you soo much for everything. Na jane kitni hi galtiyan ki hongi maine —
          unlimited — but you never gave up on me. You handled all my ego, meri irrelevant
          ladaiyan, aur faltu ke comments, sab kuch itne pyaar se sambhala.. thank you soo
          muchh. Ye sirf tum hi kar sakti ho, aur koi kar hi nahi sakta.
        </p>
        <p className="letter-body">
          And you are so perfect ki main bolta bolta thak jaun, but khatm hi na ho. Bolne ko
          toh bahut kuch hai, but ye website crash ho jayegi itne saare features se 😅 —
          islie sab kuch ek chhote se "THANK YOU" mein lapet raha hoon, smj jana..
          mujhse zyada mature jo ho. 💞
        </p>
        <p className="letter-signoff">Happy Birthday, Love 🎂</p>
        <p className="letter-love">I loveeee youuuu sooooo soo muchhhh 💖</p>
      </div>
    </div>
  )
}


export default function App() {
  const [stage, setStage] = useState('intro')

  return (
    <div className="page">
      <FloatingBackground />

      {stage === 'intro' && <Intro onBegin={() => setStage('mend')} />}
      {stage === 'mend' && <MendHeart onComplete={() => setStage('whole')} />}
      {stage === 'whole' && <WholeHeart onReveal={() => setStage('final')} />}
      {stage === 'final' && <FinalMessages onReveal={() => setStage('letter')} />}
      {stage === 'letter' && <LoveLetter />}
    </div>
  )
}
