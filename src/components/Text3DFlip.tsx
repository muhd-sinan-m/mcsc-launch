import React, {
  type ElementType,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react'
import {
  useAnimate,
  type AnimationOptions,
  type ValueAnimationTransition,
} from 'framer-motion'
import styles from './Text3DFlip.module.css'

const cn = (...classes: (string | undefined | null | false)[]) =>
  classes.filter(Boolean).join(' ')

const HAS_SEGMENTER = typeof Intl !== 'undefined' && 'Segmenter' in Intl

const splitIntoCharacters = (text: string): string[] => {
  if (HAS_SEGMENTER) {
    const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' })
    return Array.from(segmenter.segment(text), ({ segment }) => segment)
  }
  return Array.from(text)
}

const extractTextFromChildren = (children: React.ReactNode): string => {
  if (children == null) return ''
  if (typeof children === 'string') return children
  if (typeof children === 'number') return String(children)

  if (Array.isArray(children)) {
    return children.map(extractTextFromChildren).join('')
  }

  if (React.isValidElement(children)) {
    const props = children.props as Record<string, unknown>
    const childText = props.children as React.ReactNode
    if (childText != null) {
      return extractTextFromChildren(childText)
    }
  }

  return ''
}

const ROTATION_MAP = {
  top: 'rotateX(90deg)',
  right: 'rotateY(90deg)',
  bottom: 'rotateX(-90deg)',
  left: 'rotateY(-90deg)',
} as const

const DEFAULT_TRANSITION: ValueAnimationTransition = {
  type: 'spring',
  damping: 26,
  stiffness: 280,
}

export interface Text3DFlipProps {
  children: React.ReactNode
  as?: ElementType
  className?: string
  textClassName?: string
  flipTextClassName?: string
  staggerDuration?: number
  staggerFrom?: 'first' | 'last' | 'center' | number | 'random'
  transition?: ValueAnimationTransition | AnimationOptions
  rotateDirection?: 'top' | 'right' | 'bottom' | 'left'
  autoPlay?: boolean
  autoPlayDelay?: number
  repeatInterval?: number
}

const Text3DFlip = ({
  children,
  as: ElementTag = 'span',
  className,
  textClassName,
  flipTextClassName,
  staggerDuration = 0.035,
  staggerFrom = 'first',
  transition = DEFAULT_TRANSITION,
  rotateDirection = 'top',
  autoPlay = true,
  autoPlayDelay = 400,
  repeatInterval = 5000,
  ...props
}: Text3DFlipProps) => {
  const isAnimatingRef = useRef(false)
  const isMountedRef = useRef(false)
  const [scope, animate] = useAnimate()

  const rotationTransform = ROTATION_MAP[rotateDirection]

  const text = useMemo(() => {
    try {
      return extractTextFromChildren(children)
    } catch {
      return ''
    }
  }, [children])

  const characters = useMemo(() => {
    const words = text.split(' ')
    return words.map((word, i) => ({
      characters: splitIntoCharacters(word),
      needsSpace: i !== words.length - 1,
    }))
  }, [text])

  const charOffsets = useMemo(() => {
    const offsets = [0]
    for (const word of characters) {
      offsets.push(offsets.at(-1)! + word.characters.length)
    }
    return offsets
  }, [characters])

  const getStaggerDelay = useCallback(
    (index: number, totalChars: number) => {
      if (staggerFrom === 'first') return index * staggerDuration
      if (staggerFrom === 'last')
        return (totalChars - 1 - index) * staggerDuration
      if (staggerFrom === 'center') {
        const center = Math.floor(totalChars / 2)
        return Math.abs(center - index) * staggerDuration
      }
      if (staggerFrom === 'random') {
        const randomIndex = Math.floor(Math.random() * totalChars)
        return Math.abs(randomIndex - index) * staggerDuration
      }
      return Math.abs(staggerFrom - index) * staggerDuration
    },
    [staggerFrom, staggerDuration]
  )

  const handleHoverStart = useCallback(async () => {
    if (isAnimatingRef.current) return
    isAnimatingRef.current = true

    try {
      const totalChars = characters.reduce(
        (sum, word) => sum + word.characters.length,
        0
      )

      const delays = Array.from({ length: totalChars }, (_, i) =>
        getStaggerDelay(i, totalChars)
      )

      await animate(
        `.${styles.charBox}`,
        { transform: rotationTransform },
        {
          ...transition,
          delay: (i: number) => delays[i],
        }
      )

      if (!isMountedRef.current) return

      await animate(
        `.${styles.charBox}`,
        { transform: 'rotateX(0deg) rotateY(0deg)' },
        { duration: 0 }
      )
    } finally {
      if (isMountedRef.current) {
        isAnimatingRef.current = false
      }
    }
  }, [characters, transition, getStaggerDelay, rotationTransform, animate])

  useEffect(() => {
    isMountedRef.current = true

    let timeoutTimer: ReturnType<typeof setTimeout> | null = null
    let intervalTimer: ReturnType<typeof setInterval> | null = null

    if (autoPlay) {
      timeoutTimer = setTimeout(() => {
        handleHoverStart()

        if (repeatInterval && repeatInterval > 0) {
          intervalTimer = setInterval(() => {
            handleHoverStart()
          }, repeatInterval)
        }
      }, autoPlayDelay)
    }

    return () => {
      isMountedRef.current = false
      isAnimatingRef.current = false
      if (timeoutTimer) clearTimeout(timeoutTimer)
      if (intervalTimer) clearInterval(intervalTimer)
    }
  }, [autoPlay, autoPlayDelay, repeatInterval, handleHoverStart])

  return (
    <ElementTag
      className={cn(styles.container, className)}
      onMouseEnter={handleHoverStart}
      ref={scope}
      {...props}
    >
      <span className={styles.srOnly}>{text}</span>

      {characters.map((wordObj, wordIndex) => (
        <span key={wordIndex} className={styles.word}>
          {wordObj.characters.map((char, charIndex) => (
            <CharBox
              key={charOffsets[wordIndex] + charIndex}
              char={char}
              textClassName={textClassName}
              flipTextClassName={flipTextClassName}
              rotateDirection={rotateDirection}
            />
          ))}
          {wordObj.needsSpace && <span className={styles.space}> </span>}
        </span>
      ))}
    </ElementTag>
  )
}

interface CharBoxProps {
  char: string
  textClassName?: string
  flipTextClassName?: string
  rotateDirection: 'top' | 'right' | 'bottom' | 'left'
}

const SECOND_FACE_TRANSFORMS = {
  top: 'rotateX(-90deg) translateZ(0.4em)',
  right: 'rotateY(-90deg) translateZ(0.4em)',
  bottom: 'rotateX(90deg) translateZ(0.4em)',
  left: 'rotateY(90deg) translateZ(0.4em)',
} as const

const FRONT_FACE_TRANSFORMS = {
  top: 'rotateX(0deg) translateZ(0.4em)',
  right: 'rotateY(0deg) translateZ(0.4em)',
  bottom: 'rotateX(0deg) translateZ(0.4em)',
  left: 'rotateY(0deg) translateZ(0.4em)',
} as const

const CharBox = memo(
  ({
    char,
    textClassName,
    flipTextClassName,
    rotateDirection,
  }: CharBoxProps) => (
    <span className={styles.charBox}>
      <span
        className={cn(styles.faceFront, textClassName)}
        style={{ transform: FRONT_FACE_TRANSFORMS[rotateDirection] }}
      >
        {char}
      </span>
      <span
        className={cn(styles.faceBack, flipTextClassName)}
        style={{ transform: SECOND_FACE_TRANSFORMS[rotateDirection] }}
      >
        {char}
      </span>
    </span>
  )
)

CharBox.displayName = 'CharBox'
Text3DFlip.displayName = 'Text3DFlip'

export default Text3DFlip
