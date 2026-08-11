import { useEffect, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion'
import styles from './LaunchPage.module.css'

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

// ─── Word reveal animation ────────────────────────────────────────────────────
function WordReveal({
  text,
  delay = 0,
  className,
}: {
  text: string
  delay?: number
  className?: string
}) {
  const words = text.split(' ')
  return (
    <span className={className} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} className={styles.wordWrapper}>
          <motion.span
            className={styles.word}
            variants={fadeUp}
            custom={delay + i * 0.06}
            initial="hidden"
            animate="show"
          >
            {word}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  )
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

// ─── Main Component ───────────────────────────────────────────────────────────
export default function LaunchPage() {
  const [phase, setPhase] = useState<'idle' | 'council'>('idle')
  const [redirectTime, setRedirectTime] = useState(5)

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

  const handleLaunchClick = () => {
    setPhase('council')
    setRedirectTime(5)
  }

  // Live countdown timer & auto redirect
  useEffect(() => {
    if (phase === 'council') {
      const interval = setInterval(() => {
        setRedirectTime((prev) => {
          if (prev <= 1) {
            clearInterval(interval)
            window.location.href = 'https://mcsc.marian.cloud'
            return 0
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
          scale: phase === 'idle' ? 1 : 0.95,
          y: phase === 'idle' ? 0 : -20,
        }}
        transition={{ duration: 0.8, ease: EASE_CINEMATIC }}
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

        {/* Hero headline */}
        <h1 className={styles.headline}>
          <WordReveal text="Get Ready for" delay={0.3} className={styles.headlineLine1} />
          <br />
          <WordReveal text="the Change" delay={0.45} className={styles.headlineLine2} />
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

        {/* ── Launch Button ── */}
        <motion.div
          className={styles.buttonArea}
          variants={fadeUp}
          custom={1.0}
          initial="hidden"
          animate="show"
        >
          <motion.button
            className={styles.launchBtn}
            onClick={handleLaunchClick}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            aria-label="Launch the MCSC portal"
          >
            <span className={styles.launchBtnInner}>
              <span>Launch</span>
            </span>
            <span className={styles.launchBtnGlow} />
          </motion.button>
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_CINEMATIC }}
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

              {/* 1. Executive Leadership Section (Chairman & Vice Chairperson — Loads First) */}
              <section className={styles.execSection}>
                <div className={styles.execRow}>
                  {/* Card 1: Chairman (Richard Joseph) — Loads First */}
                  <motion.div
                    className={`${styles.execCard} ${styles.execCard1}`}
                    custom={0}
                    variants={executiveCardVariant}
                    initial="hidden"
                    animate="show"
                  >
                    <span className={styles.execBadge1}>CHAIRMAN</span>
                    <div className={styles.execImgWrap}>
                      <img
                        src={EXEC_LEADERS[0].image}
                        alt={EXEC_LEADERS[0].name}
                        className={styles.chairmanImg}
                        loading="eager"
                      />
                    </div>
                    <div className={styles.execInfo}>
                      <h3 className={styles.execName}>{EXEC_LEADERS[0].name}</h3>
                      <p className={styles.execRole}>{EXEC_LEADERS[0].role}</p>
                    </div>
                  </motion.div>

                  {/* Card 2: Vice Chairperson (Agnes Sebastian) — Loads First */}
                  <motion.div
                    className={`${styles.execCard} ${styles.execCard2}`}
                    custom={1}
                    variants={executiveCardVariant}
                    initial="hidden"
                    animate="show"
                  >
                    <span className={styles.execBadge2}>VICE CHAIRPERSON</span>
                    <div className={styles.execImgWrap}>
                      <img
                        src={EXEC_LEADERS[1].image}
                        alt={EXEC_LEADERS[1].name}
                        className={styles.execImg}
                        loading="eager"
                      />
                    </div>
                    <div className={styles.execInfo}>
                      <h3 className={styles.execName}>{EXEC_LEADERS[1].name}</h3>
                      <p className={styles.execRole}>{EXEC_LEADERS[1].role}</p>
                    </div>
                  </motion.div>
                </div>
              </section>

              {/* 2. Council Members Grid (6x3 Single Window Layout) */}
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

              {/* 3. Big Countdown Timer (Number Only) */}
              <motion.div
                className={styles.redirectTimerBar}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8, duration: 0.4, ease: SMOOTH_EASE }}
              >
                <span className={styles.redirectTimerNum}>
                  {redirectTime}
                </span>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

