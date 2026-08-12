import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion'
import styles from './LaunchPage.module.css'
import FocusReveal from './FocusReveal'
import KineticGrid from './KineticGrid'
import Text3DFlip from './Text3DFlip'

// ─── Motion constants ────────────────────────────────────────────────────────
const SPRING_SOFT = { type: 'spring', stiffness: 180, damping: 26 } as const
const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const
const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const

// ─── Reusable animation variants ────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: (d = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: d, duration: 1.0, ease: EASE_CINEMATIC },
  }),
}

const fadeIn = {
  hidden: { opacity: 0 },
  show: (d = 0) => ({
    opacity: 1,
    transition: { delay: d, duration: 0.9, ease: EASE_CINEMATIC },
  }),
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.85 },
  show: (d = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { ...SPRING_SOFT, delay: d },
  }),
}



// ─── Council Members Data ──────────────────────────────────────────────────
interface RepData {
  id: string
  name: string
  role: string
  image: string
}

// Executive Leadership (Top Featured Cards)
const EXEC_LEADERS: RepData[] = [
  {
    id: '1',
    name: 'Richard Joseph',
    role: 'Chairman',
    image: '/reps/richard_joseph.webp',
  },
  {
    id: '2',
    name: 'Agnes Sebastian',
    role: 'Vice Chairperson',
    image: '/reps/agnes_sebastian.webp',
  },
]

// General Council Members (18 Members)
const COUNCIL_MEMBERS: RepData[] = [
  {
    id: '3',
    name: 'Mariya Benny',
    role: 'General Secretary',
    image: '/reps/mariya_benny.webp',
  },
  {
    id: '4',
    name: 'Davis Tom',
    role: 'Joint Secretary',
    image: '/reps/davis_tom.webp',
  },
  {
    id: '5',
    name: 'Tony Kurian',
    role: 'Student Councilor I',
    image: '/reps/tony_kurian.webp',
  },
  {
    id: '6',
    name: 'Aromal Jaimon',
    role: 'Student Councilor II',
    image: '/reps/aromal_jaimon.webp',
  },
  {
    id: '7',
    name: 'Sneha Maria Sajji',
    role: 'Arts Club Secretary',
    image: '/reps/sneha_maria_sajji.webp',
  },
  {
    id: '8',
    name: 'Fathima Rifa V',
    role: 'Arts Club Joint Secretary',
    image: '/reps/fathima_rifa_v.webp',
  },
  {
    id: '9',
    name: 'Abhishek V B',
    role: 'Student Editor',
    image: '/reps/abhishek_v_b.webp',
  },
  {
    id: '10',
    name: 'Arjun R',
    role: 'Sports Secretary',
    image: '/reps/arjun_r.webp',
  },
  {
    id: '11',
    name: 'Clement Samuel Jomon',
    role: 'Sports Joint Secretary',
    image: '/reps/clement_samuel_jomon.webp',
  },
  {
    id: '12',
    name: 'Angel Mariya Jomon',
    role: 'Clubs & Associations Coord.',
    image: '/reps/angel_mariya_jomon.webp',
  },
  {
    id: '13',
    name: 'Alan M Nibin',
    role: 'Technical Coordinator',
    image: '/reps/alan_m_nibin.webp',
  },
  {
    id: '14',
    name: 'Fida Nazar',
    role: 'I Year UG Representative',
    image: '/reps/fida_nazar.webp',
  },
  {
    id: '15',
    name: 'Ansel P Stephen',
    role: 'II Year UG Representative',
    image: '/reps/ansel_p_stephen.webp',
  },
  {
    id: '16',
    name: 'Alena Maria Sajju',
    role: 'III Year UG Representative',
    image: '/reps/alena_maria_sajju.webp',
  },
  {
    id: '17',
    name: 'Tom P Serbichan',
    role: 'I Year PG Representative',
    image: '/reps/tom_p_serbichan.webp',
  },
  {
    id: '18',
    name: 'Allan George AJ',
    role: 'II Year PG Representative',
    image: '/reps/allan_george_aj.webp',
  },
  {
    id: '19',
    name: 'Brillia B Bose',
    role: 'UG Lady Representative',
    image: '/reps/brillia_b_bose.webp',
  },
  {
    id: '20',
    name: 'Anita Tomy',
    role: 'PG Lady Representative',
    image: '/reps/anita_tomy.webp',
  },
]

// ─── Animation Variants for 2-Phase Card Entrance ──────────────────────────────
// Phase 1: Executive Leaders (First 2 Cards) — Load First
const executiveCardVariant = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.08 + i * 0.1, // Load immediately at start (Card 1: 0.08s, Card 2: 0.18s)
      duration: 0.35,
      ease: SMOOTH_EASE,
    },
  }),
}

// Phase 2: General Council Members (Cards 3 - 20) — Load AFTER Executive Cards
const commonCardVariant = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.55 + i * 0.05, // Starts AFTER executive cards load
      duration: 0.35,
      ease: SMOOTH_EASE,
    },
  }),
}



const getTimerDisplay = (seconds: number): string => {
  if (seconds === 3) return 'Get'
  if (seconds === 2) return 'Ready'
  if (seconds === 1) return 'For the'
  if (seconds === 0) return 'Change'
  if (seconds < 0) return 'mcsc.marian.cloud'
  return String(seconds)
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function LaunchPage() {
  const [phase, setPhase] = useState<'idle' | 'council'>('idle')
  const [redirectTime, setRedirectTime] = useState(10)

  // Hold States
  const [holdProgress, setHoldProgress] = useState(0)
  const [isHolding, setIsHolding] = useState(false)

  const HOLD_DURATION = 1300 // 1.3 seconds hold duration
  const animFrameRef = useRef<number | null>(null)
  const decayFrameRef = useRef<number | null>(null)
  const startTimeRef = useRef<number>(0)
  const isHoldingRef = useRef(false)
  const globalReleaseHandlerRef = useRef<(() => void) | null>(null)
  // Parallax mouse tracking
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const bgX = useSpring(useTransform(mouseX, [-1, 1], [-12, 12]), {
    stiffness: 60,
    damping: 20,
  })
  const bgY = useSpring(useTransform(mouseY, [-1, 1], [-8, 8]), {
    stiffness: 60,
    damping: 20,
  })

  // ─── Ambient Background Music (Plays till new site loads) ───────────────
  const bgMusicRef = useRef<HTMLAudioElement | null>(null)
  const [bgVolume, setBgVolume] = useState(0.05) // Default 5% volume level
  const bgVolumeRef = useRef(0.05)
  bgVolumeRef.current = bgVolume

  useEffect(() => {
    // Resolve static asset path with Vite base URL for production compatibility
    const baseUrl = import.meta.env.BASE_URL || '/'
    const audioUrl = `${baseUrl.replace(/\/$/, '')}/audio/ambient-bg.mp3`

    const audio = new Audio(audioUrl)
    audio.loop = true
    audio.volume = bgVolumeRef.current
    audio.preload = 'auto'
    bgMusicRef.current = audio

    const attemptPlay = () => {
      if (!bgMusicRef.current) return
      bgMusicRef.current.volume = bgVolumeRef.current
      bgMusicRef.current
        .play()
        .catch(() => {
          // Autoplay policy prevented playback until user interaction
        })
    }

    attemptPlay()

    const handleUserGesture = () => {
      if (bgMusicRef.current && bgMusicRef.current.paused) {
        attemptPlay()
      }
    }

    window.addEventListener('click', handleUserGesture)
    window.addEventListener('pointerdown', handleUserGesture)
    window.addEventListener('touchstart', handleUserGesture)
    window.addEventListener('keydown', handleUserGesture)

    return () => {
      window.removeEventListener('click', handleUserGesture)
      window.removeEventListener('pointerdown', handleUserGesture)
      window.removeEventListener('touchstart', handleUserGesture)
      window.removeEventListener('keydown', handleUserGesture)
      if (bgMusicRef.current) {
        bgMusicRef.current.pause()
        bgMusicRef.current = null
      }
    }
  }, []) // Persistent audio lifecycle across re-renders

  // Update volume dynamically whenever slider is adjusted
  useEffect(() => {
    if (bgMusicRef.current) {
      bgMusicRef.current.volume = bgVolume
      if (bgVolume > 0 && bgMusicRef.current.paused) {
        bgMusicRef.current.play().catch(() => {})
      }
    }
  }, [bgVolume])

  // Cleanup animation frame timers on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      if (decayFrameRef.current) cancelAnimationFrame(decayFrameRef.current)
      cleanupGlobalRelease()
    }
  }, [])

  const cleanupGlobalRelease = () => {
    if (globalReleaseHandlerRef.current) {
      window.removeEventListener('pointerup', globalReleaseHandlerRef.current)
      window.removeEventListener('pointercancel', globalReleaseHandlerRef.current)
      window.removeEventListener('mouseup', globalReleaseHandlerRef.current)
      window.removeEventListener('touchend', globalReleaseHandlerRef.current)
      window.removeEventListener('touchcancel', globalReleaseHandlerRef.current)
      window.removeEventListener('keyup', globalReleaseHandlerRef.current)
      globalReleaseHandlerRef.current = null
    }
  }

  const cancelHolding = () => {
    cleanupGlobalRelease()
    isHoldingRef.current = false
    setIsHolding(false)

    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = null
    }

    if (decayFrameRef.current) {
      cancelAnimationFrame(decayFrameRef.current)
    }

    const decay = () => {
      setHoldProgress((prev) => {
        if (prev <= 0.005) {
          return 0
        }
        decayFrameRef.current = requestAnimationFrame(decay)
        return prev * 0.82 // Smooth fluid draining
      })
    }
    decayFrameRef.current = requestAnimationFrame(decay)
  }

  const startHolding = (e?: React.SyntheticEvent | KeyboardEvent) => {
    if (phase !== 'idle') return
    if (isHoldingRef.current) return // Avoid duplicate triggers

    const nativeEvt = e ? ('nativeEvent' in e ? e.nativeEvent : e) : null
    if (nativeEvt instanceof MouseEvent && nativeEvt.button !== 0) return
    if (nativeEvt instanceof KeyboardEvent) {
      if (nativeEvt.repeat) return
      if (nativeEvt.key !== ' ' && nativeEvt.code !== 'Space' && nativeEvt.key !== 'Enter') return
    }

    if (decayFrameRef.current) {
      cancelAnimationFrame(decayFrameRef.current)
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
    }

    isHoldingRef.current = true
    setIsHolding(true)
    startTimeRef.current = Date.now() - holdProgress * HOLD_DURATION

    cleanupGlobalRelease()

    const handleRelease = (evt?: Event) => {
      if (evt instanceof KeyboardEvent) {
        if (evt.code === 'Space' || evt.key === ' ' || evt.key === 'Enter') {
          cancelHolding()
        }
      } else {
        cancelHolding()
      }
    }
    globalReleaseHandlerRef.current = handleRelease

    window.addEventListener('pointerup', handleRelease, { once: true })
    window.addEventListener('pointercancel', handleRelease, { once: true })
    window.addEventListener('mouseup', handleRelease, { once: true })
    window.addEventListener('touchend', handleRelease, { once: true })
    window.addEventListener('touchcancel', handleRelease, { once: true })
    window.addEventListener('keyup', handleRelease)

    const update = () => {
      if (!isHoldingRef.current) return

      const elapsed = Date.now() - startTimeRef.current
      const p = Math.min(elapsed / HOLD_DURATION, 1)
      setHoldProgress(p)

      if (p < 1) {
        animFrameRef.current = requestAnimationFrame(update)
      } else {
        cleanupGlobalRelease()
        isHoldingRef.current = false
        setIsHolding(false)
        setHoldProgress(0)
        setPhase('council')
        setRedirectTime(10)
      }
    }

    animFrameRef.current = requestAnimationFrame(update)
  }

  // ─── Global Keyboard listener for Spacebar & Enter hold to launch ───
  useEffect(() => {
    if (phase !== 'idle') return

    const handleKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement)?.tagName?.toLowerCase()
      if (targetTag === 'input' || targetTag === 'textarea' || (e.target as HTMLElement)?.isContentEditable) {
        return
      }

      if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter') {
        if (e.repeat) return
        e.preventDefault()
        startHolding(e)
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        cancelHolding()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [phase])

  // Live 10s countdown timer & auto redirect
  useEffect(() => {
    if (phase === 'council') {
      const interval = setInterval(() => {
        setRedirectTime((prev) => {
          if (prev <= -3) {
            clearInterval(interval)
            window.location.href = 'https://mcsc.marian.cloud'
            return -3
          }
          return prev - 1
        })
      }, 1000)

      return () => clearInterval(interval)
    }
  }, [phase])

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY, currentTarget } = e
    const { width, height } = (
      currentTarget as HTMLElement
    ).getBoundingClientRect()
    mouseX.set((clientX / width - 0.5) * 2)
    mouseY.set((clientY / height - 0.5) * 2)
  }

  return (
    <div className={styles.root} onMouseMove={handleMouseMove}>
      {/* ── Discrete Top Edge Volume Control Bar (Always Accessible) ── */}
      <div className={styles.topVolumeControl} title="Adjust Background Music Volume">
        <button
          className={styles.volumeIcon}
          onClick={() => setBgVolume((v) => (v > 0 ? 0 : 0.05))}
          aria-label="Toggle mute background music"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {bgVolume === 0 ? (
              <>
                <line x1="1" y1="1" x2="23" y2="23" />
                <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
              </>
            ) : (
              <>
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                {bgVolume > 0.25 && <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />}
              </>
            )}
          </svg>
        </button>
        <input
          type="range"
          min="0"
          max="0.5"
          step="0.01"
          value={bgVolume}
          onChange={(e) => setBgVolume(parseFloat(e.target.value))}
          className={styles.volumeSlider}
          aria-label="Background music volume"
        />
        <span className={styles.volumeText}>{Math.round(bgVolume * 100)}%</span>
      </div>

      {/* ── Background Photo ── */}
      <motion.div
        className={styles.bgWrap}
        style={{ x: bgX, y: bgY }}
        initial={{ scale: 1.05 }}
        animate={{ scale: phase === 'idle' ? 1.02 : 0.98 }}
        transition={{ duration: 1.2, ease: EASE_CINEMATIC }}
      >
        <img
          src="/campus.jpg"
          alt="Marian College campus"
          className={styles.bgImg}
          loading="eager"
        />
      </motion.div>

      {/* ── Reactive Kinetic Grid Cursor Effect ── */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }}>
        <KineticGrid
          background="transparent"
          dotColor="rgba(255, 255, 255, 0.7)"
          lineColor="rgba(56, 189, 248, 0.35)"
          trailColor="#38bdf8"
          spacing={42}
          radius={380}
          strength={4}
          trail={true}
        />
      </div>

      {/* ── Gradient overlay ── */}
      <div className={styles.overlay} />

      {/* ── Corner decoration ── */}
      <motion.div
        className={styles.cornerTL}
        variants={fadeIn}
        custom={0.3}
        initial="hidden"
        animate={phase === 'idle' ? 'show' : 'hidden'}
      >
        <div className={styles.cornerLine} />
        <div
          className={styles.cornerLine}
          style={{ transform: 'rotate(90deg)', transformOrigin: 'left top' }}
        />
      </motion.div>
      <motion.div
        className={styles.cornerBR}
        variants={fadeIn}
        custom={0.3}
        initial="hidden"
        animate={phase === 'idle' ? 'show' : 'hidden'}
      >
        <div className={styles.cornerLine} />
        <div
          className={styles.cornerLine}
          style={{ transform: 'rotate(90deg)', transformOrigin: 'left top' }}
        />
      </motion.div>

      {/* ── Main content (Standard Homepage View) ── */}
      <motion.main
        className={styles.content}
        animate={{
          opacity: phase === 'idle' ? 1 : 0,
          scale: phase === 'idle' ? 1 : 0.96,
          y: phase === 'idle' ? 0 : -40,
        }}
        transition={{ duration: 0.85, ease: EASE_CINEMATIC }}
        style={{ pointerEvents: phase === 'idle' ? 'auto' : 'none' }}
      >
        {/* Top eyebrow */}
        <motion.p
          className={styles.eyebrow}
          variants={fadeIn}
          custom={0.2}
          initial="hidden"
          animate="show"
        >
          MCSC · MARIAN COLLEGE STUDENTS&apos; COUNCIL
        </motion.p>

        {/* Logo */}
        <motion.div
          className={styles.logoWrap}
          variants={scaleIn}
          custom={0.4}
          initial="hidden"
          animate="show"
        >
          <motion.img
            src="/mcsc_new_logo.png"
            alt="MCSC Logo"
            className={styles.logo}
            animate={{ y: [0, -6, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </motion.div>

        {/* Hero headline with 3D Flip animation (recurring in 5.5s intervals) */}
        <h1 className={styles.headline}>
          <Text3DFlip
            autoPlay={true}
            autoPlayDelay={500}
            repeatInterval={5500}
            rotateDirection="top"
            staggerDuration={0.035}
            textClassName={styles.headlineLine1}
            flipTextClassName={styles.headlineLine1}
          >
            Get Ready for
          </Text3DFlip>
          <br />
          <Text3DFlip
            autoPlay={true}
            autoPlayDelay={750}
            repeatInterval={5500}
            rotateDirection="top"
            staggerDuration={0.035}
            textClassName={styles.headlineLine2}
            flipTextClassName={styles.headlineLine2}
          >
            the Change
          </Text3DFlip>
        </h1>

        {/* Divider line */}
        <motion.div
          className={styles.divider}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.7, duration: 1.0, ease: EASE_CINEMATIC }}
        />

        {/* Sub-copy */}
        <motion.p
          className={styles.subcopy}
          variants={fadeUp}
          custom={0.8}
          initial="hidden"
          animate="show"
        >
          Something new begins now.
        </motion.p>

        {/* ── Launch Button (Press & Hold) ── */}
        <motion.div
          className={styles.buttonArea}
          variants={fadeUp}
          custom={1.0}
          initial="hidden"
          animate="show"
        >
          {/* Small message tag above button */}
          <motion.span
            className={styles.holdMessage}
            animate={{ opacity: isHolding ? 0.95 : 0.7, y: isHolding ? -2 : 0 }}
          >
            {isHolding ? 'LAUNCHING...' : 'PRESS & HOLD'}
          </motion.span>

          <div className={styles.buttonWrapper}>
            <motion.button
              className={`${styles.launchBtn} ${isHolding ? styles.holding : ''}`}
              onPointerDown={startHolding}
              onTouchStart={startHolding}
              onMouseDown={startHolding}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) startHolding(e)
              }}
              onKeyUp={cancelHolding}
              animate={{
                scale: isHolding ? 1.04 + holdProgress * 0.05 : 1,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              aria-label="Press and hold to launch the MCSC portal"
              role="button"
              tabIndex={0}
            >
              {/* Animated Progress Fill Bar */}
              <div
                className={styles.launchBtnFill}
                style={{ width: `${holdProgress * 100}%` }}
              >
                <div className={styles.fillSpark} />
              </div>

              {/* Inner Button Content - Only clean LAUNCH text */}
              <span className={styles.launchBtnInner}>
                <span className={styles.launchTextMain}>
                  {isHolding
                    ? `LAUNCHING... ${Math.round(holdProgress * 100)}%`
                    : 'LAUNCH'}
                </span>
              </span>

              {/* Ambient Glow Overlay */}
              <span
                className={styles.launchBtnGlow}
                style={{ opacity: 0.3 + holdProgress * 0.7 }}
              />
            </motion.button>
          </div>
        </motion.div>

        {/* Side labels */}
        <motion.div
          className={styles.sideLeft}
          variants={fadeIn}
          custom={1.2}
          initial="hidden"
          animate={phase === 'idle' ? 'show' : 'hidden'}
        >
          THE COUNCIL
        </motion.div>
        <motion.div
          className={styles.sideRight}
          variants={fadeIn}
          custom={1.2}
          initial="hidden"
          animate={phase === 'idle' ? 'show' : 'hidden'}
        >
          PORTAL AWAITS
        </motion.div>
      </motion.main>

      {/* ── Footer ── */}
      <footer className={styles.footer}>
      </footer>



      {/* ── COUNCIL MEMBERS 2026 - 2027 PAGE (SINGLE VIEWPORT) ── */}
      <AnimatePresence>
        {phase === 'council' && (
          <motion.div
            key="council-page"
            className={styles.councilPage}
            initial={{ opacity: 0, y: 55, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1.0 }}
            exit={{ opacity: 0, y: -35, scale: 0.975 }}
            transition={{ duration: 0.85, ease: EASE_CINEMATIC }}
          >
            {/* Campus Background Image */}
            <div className={styles.councilBgWrap}>
              <img
                src="/campus.jpg"
                alt="Marian College Campus"
                className={styles.bgImg}
              />
            </div>
            <div className={styles.councilOverlay} />

            <div className={styles.councilContainer}>
              {/* Header section */}
              <motion.header
                className={styles.councilHeader}
                initial={{ opacity: 0, y: -25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE_CINEMATIC }}
              >
                <div className={styles.councilTopBar}>
                  <img
                    src="/mcsc_new_logo.png"
                    alt="MCSC Logo"
                    className={styles.councilLogo}
                  />
                </div>

                <h1 className={styles.councilTitle}>
                  COUNCIL <span className={styles.councilTitleAccent}>2026 – 2027</span>
                </h1>
                <p className={styles.councilSubtitle}>
                  Marian College Students&apos; Council Representatives
                </p>
                <div className={styles.councilDivider} />
              </motion.header>

              {/* 1. Live Countdown Timer -> Site URL Badge with FocusReveal */}
              <motion.a
                href="https://mcsc.marian.cloud"
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.redirectTimerBar} ${redirectTime < 0 ? styles.redirectTimerBarUrl : ''}`}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: redirectTime < 0 ? 1.22 : 1 }}
                transition={{
                  scale: { type: 'spring', stiffness: 220, damping: 18 },
                  opacity: { delay: 0.15, duration: 0.4, ease: SMOOTH_EASE },
                }}
                title="Visit mcsc.marian.cloud"
              >
                <AnimatePresence mode="wait">
                  {redirectTime < 0 ? (
                    <motion.div
                      key="focus-url"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                    >
                      <FocusReveal
                        text="mcsc.marian.cloud"
                        as="span"
                        className={styles.redirectTimerUrl}
                        blur={20}
                        staggerFrom="start"
                        transition={{ duration: 0.35, staggerChildren: 0.03 }}
                      />
                    </motion.div>
                  ) : (
                    <motion.span
                      key={redirectTime}
                      className={styles.redirectTimerNum}
                      initial={{ opacity: 0, y: 8, scale: 0.92 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.92 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                    >
                      {getTimerDisplay(redirectTime)}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.a>

              {/* 2. Executive Leadership Section (Chairman & Vice Chairperson — Loads First) */}
              <section className={styles.execSection}>
                <div className={styles.execRow}>
                  {/* Card 1: Chairman (Richard Joseph) — FocusReveal Animation */}
                  <motion.div
                    className={`${styles.execCard} ${styles.execCard1}`}
                    custom={0}
                    variants={executiveCardVariant}
                    initial="hidden"
                    animate="show"
                  >
                    <span className={styles.execBadge1}>
                      <FocusReveal text="CHAIRMAN" as="span" blur={10} transition={{ duration: 0.3, delay: 0.12 }} />
                    </span>
                    <div className={styles.execImgWrap}>
                      <img
                        src={EXEC_LEADERS[0].image}
                        alt={EXEC_LEADERS[0].name}
                        className={styles.chairmanImg}
                        loading="eager"
                      />
                    </div>
                    <div className={styles.execInfo}>
                      <FocusReveal
                        text={EXEC_LEADERS[0].name}
                        as="h3"
                        className={styles.execName}
                        blur={16}
                        staggerFrom="start"
                        transition={{ duration: 0.45, delay: 0.18, staggerChildren: 0.035 }}
                      />
                      <FocusReveal
                        text={EXEC_LEADERS[0].role}
                        as="p"
                        className={styles.execRole}
                        blur={12}
                        staggerFrom="start"
                        transition={{ duration: 0.35, delay: 0.3, staggerChildren: 0.025 }}
                      />
                    </div>
                  </motion.div>

                  {/* Card 2: Vice Chairperson (Agnes Sebastian) — FocusReveal Animation */}
                  <motion.div
                    className={`${styles.execCard} ${styles.execCard2}`}
                    custom={1}
                    variants={executiveCardVariant}
                    initial="hidden"
                    animate="show"
                  >
                    <span className={styles.execBadge2}>
                      <FocusReveal text="VICE CHAIRPERSON" as="span" blur={10} transition={{ duration: 0.3, delay: 0.22 }} />
                    </span>
                    <div className={styles.execImgWrap}>
                      <img
                        src={EXEC_LEADERS[1].image}
                        alt={EXEC_LEADERS[1].name}
                        className={styles.execImg}
                        loading="eager"
                      />
                    </div>
                    <div className={styles.execInfo}>
                      <FocusReveal
                        text={EXEC_LEADERS[1].name}
                        as="h3"
                        className={styles.execName}
                        blur={16}
                        staggerFrom="start"
                        transition={{ duration: 0.45, delay: 0.28, staggerChildren: 0.035 }}
                      />
                      <FocusReveal
                        text={EXEC_LEADERS[1].role}
                        as="p"
                        className={styles.execRole}
                        blur={12}
                        staggerFrom="start"
                        transition={{ duration: 0.35, delay: 0.4, staggerChildren: 0.025 }}
                      />
                    </div>
                  </motion.div>
                </div>
              </section>

              {/* 3. Council Members Grid (6x3 Single Window Layout) */}
              <section className={styles.membersSection}>
                <div className={styles.membersGrid}>
                  {COUNCIL_MEMBERS.map((member, i) => (
                    <motion.div
                      key={member.id}
                      className={styles.memberCard}
                      custom={i}
                      variants={commonCardVariant}
                      initial="hidden"
                      animate="show"
                    >
                      <div className={styles.memberImgWrap}>
                        <img
                          src={member.image}
                          alt={member.name}
                          className={styles.memberImg}
                          loading="eager"
                        />
                      </div>
                      <div className={styles.memberTextWrap}>
                        <h4 className={styles.memberName}>{member.name}</h4>
                        <p className={styles.memberRole}>{member.role}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

