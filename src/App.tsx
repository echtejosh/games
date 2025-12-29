import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Xmark } from 'iconoir-react'
import './App.css'

type Player = {
  id: number
  name: string
}

type Game = 'hues' | 'worddle'
type View = 'select' | 'start' | 'game' | 'worddle' | 'results'
type TurnOutcome = 'playing' | 'correct' | 'out_of_attempts' | 'timeout'

type ColorTile = {
  id: string
  color: string
}

const TOTAL_ROUNDS_PER_PLAYER = 5
const ROUND_TIME_SECONDS = 120
const CHANCES_PER_TURN = 3
const HUES_GRID_SIZE = 5
const HUES_TILE_COUNT = HUES_GRID_SIZE * HUES_GRID_SIZE
const WORDDLE_WORD_LENGTH = 5
const WORDDLE_MAX_GUESSES = 6
const WORDDLE_HINTS_PER_PLAYER = 3

type WorddleLetterState = 'correct' | 'present' | 'absent'
type WorddleGuess = { word: string; states: WorddleLetterState[] }

type WorddleKeyState = WorddleLetterState | 'unused'

const WORDDLE_WORDS = [
  'ABOUT',
  'ABOVE',
  'ACTOR',
  'ACUTE',
  'ADULT',
  'AFTER',
  'AGAIN',
  'AGENT',
  'AGREE',
  'AHEAD',
  'ALBUM',
  'ALERT',
  'ALONE',
  'ALONG',
  'AMONG',
  'ANGLE',
  'ANGRY',
  'APPLE',
  'APART',
  'ARISE',
  'AUDIO',
  'AVOID',
  'AWARE',
  'BADGE',
  'BAKER',
  'BASIC',
  'BEACH',
  'BEGAN',
  'BEGIN',
  'BEING',
  'BELLY',
  'BENCH',
  'BIRTH',
  'BLACK',
  'BLAME',
  'BLEND',
  'BLINK',
  'BLOOM',
  'BOARD',
  'BOOST',
  'BOUND',
  'BRAIN',
  'BRAND',
  'BREAD',
  'BREAK',
  'BRICK',
  'BRIDE',
  'BRING',
  'BROAD',
  'BROWN',
  'BUILD',
  'BUYER',
  'CABLE',
  'CANDY',
  'CARRY',
  'CATCH',
  'CAUSE',
  'CHAIN',
  'CHAIR',
  'CHAOS',
  'CHASE',
  'CHEAP',
  'CHECK',
  'CHEST',
  'CHIEF',
  'CHILD',
  'CHOIR',
  'CHORD',
  'CLAIM',
  'CLASS',
  'CLEAN',
  'CLEAR',
  'CLERK',
  'CLIMB',
  'CLOCK',
  'CLOSE',
  'COACH',
  'COAST',
  'COLOR',
  'COUNT',
  'COURT',
  'COVER',
  'CRAFT',
  'CRASH',
  'CREAM',
  'CRIME',
  'CROSS',
  'CROWD',
  'CROWN',
  'CYCLE',
  'DANCE',
  'DEALT',
  'DEBUT',
  'DELAY',
  'DELTA',
  'DEPTH',
  'DIGIT',
  'DOING',
  'DOUBT',
  'DOZEN',
  'DRAFT',
  'DREAM',
  'DRINK',
  'DRIVE',
  'EARTH',
  'EAGER',
  'ELBOW',
  'ELITE',
  'EMPTY',
  'ENEMY',
  'ENJOY',
  'ENTRY',
  'EQUAL',
  'ERROR',
  'EVENT',
  'EVERY',
  'EXACT',
  'EXIST',
  'EXTRA',
  'FANCY',
  'FAITH',
  'FALSE',
  'FEVER',
  'FIELD',
  'FIFTH',
  'FIFTY',
  'FIGHT',
  'FINAL',
  'FIRST',
  'FIXED',
  'FLAME',
  'FLOOR',
  'FOCUS',
  'FORCE',
  'FORTH',
  'FORTY',
  'FOUND',
  'FRAME',
  'FRESH',
  'FRONT',
  'FRUIT',
  'FUNNY',
  'GIANT',
  'GHOST',
  'GLASS',
  'GLOVE',
  'GOING',
  'GRANT',
  'GRAPE',
  'GREAT',
  'GREEN',
  'GROUP',
  'GUIDE',
  'HAPPY',
  'HEART',
  'HEAVY',
  'HONEY',
  'HOUSE',
  'HUMAN',
  'IDEAS',
  'IMAGE',
  'INDEX',
  'INNER',
  'INPUT',
  'ISSUE',
  'JELLY',
  'JOINT',
  'JUICE',
  'JUDGE',
  'KNIFE',
  'KNOWN',
  'KNOCK',
  'LABEL',
  'LARGE',
  'LATER',
  'LAYER',
  'LEARN',
  'LEAST',
  'LEAVE',
  'LEVEL',
  'LIGHT',
  'LIMIT',
  'LOCAL',
  'LOOSE',
  'LOWER',
  'LUNCH',
  'MAGIC',
  'MARCH',
  'MATCH',
  'MAYBE',
  'MEANT',
  'METAL',
  'MODEL',
  'MONEY',
  'MONTH',
  'MOTOR',
  'MOUNT',
  'MOUSE',
  'MOVIE',
  'MUSIC',
  'NEVER',
  'NERVE',
  'NIGHT',
  'NINJA',
  'NORTH',
  'NOVEL',
  'NURSE',
  'OCEAN',
  'OPERA',
  'PANEL',
  'PAPER',
  'PARTY',
  'PEACE',
  'PHASE',
  'PHONE',
  'PHOTO',
  'PIECE',
  'PITCH',
  'PLACE',
  'PLAIN',
  'PLANT',
  'POINT',
  'POWER',
  'PRESS',
  'PRICE',
  'PRIME',
  'PROUD',
  'QUEEN',
  'QUIET',
  'QUICK',
  'RAISE',
  'RANGE',
  'REACH',
  'READY',
  'REFER',
  'RIGHT',
  'RIVER',
  'ROAST',
  'ROUGH',
  'ROUND',
  'ROUTE',
  'SAUCE',
  'SCORE',
  'SCOPE',
  'SENSE',
  'SERVE',
  'SEVEN',
  'SHALL',
  'SHAPE',
  'SHARE',
  'SHARP',
  'SHEET',
  'SHELL',
  'SHIFT',
  'SHINE',
  'SHIRT',
  'SHOCK',
  'SHORT',
  'SIGHT',
  'SINCE',
  'SKILL',
  'SLEEP',
  'SLICE',
  'SMALL',
  'SMART',
  'SMILE',
  'SMOKE',
  'SOLID',
  'SOUND',
  'SOUTH',
  'SPACE',
  'SPARE',
  'SPEAK',
  'SPEED',
  'SPEND',
  'SPICE',
  'SPORT',
  'STAFF',
  'STAGE',
  'STAND',
  'START',
  'STATE',
  'STEAM',
  'STEEL',
  'STOCK',
  'STONE',
  'STORE',
  'STORM',
  'STORY',
  'STRAW',
  'STYLE',
  'SUGAR',
  'SUPER',
  'SWING',
  'TABLE',
  'TAKEN',
  'TASTE',
  'TEACH',
  'THANK',
  'THEIR',
  'THERE',
  'THICK',
  'THINK',
  'THIRD',
  'THOSE',
  'THROW',
  'TIGHT',
  'TIRED',
  'TITLE',
  'TODAY',
  'TOUCH',
  'TOUGH',
  'TOWER',
  'TRACK',
  'TRADE',
  'TRAIN',
  'TREND',
  'TRIAL',
  'TRUCK',
  'TRUTH',
  'UNDER',
  'UNITY',
  'UNTIL',
  'UPPER',
  'URBAN',
  'USUAL',
  'VALUE',
  'VIDEO',
  'VIVID',
  'VOTER',
  'WATER',
  'WORLD',
  'WORTH',
  'WRITE',
  'WRONG',
  'YIELD',
  'YOUNG',
  'YEARN',
  'ZEBRA',
]

const pickWorddleWord = () => WORDDLE_WORDS[Math.floor(Math.random() * WORDDLE_WORDS.length)]
const WORDDLE_WORD_SET = new Set(WORDDLE_WORDS)

const ordinal = (value: number) => {
  const mod10 = value % 10
  const mod100 = value % 100

  if (mod10 === 1 && mod100 !== 11) return `${value}st`
  if (mod10 === 2 && mod100 !== 12) return `${value}nd`
  if (mod10 === 3 && mod100 !== 13) return `${value}rd`
  return `${value}th`
}

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
] as const

const mergeKeyState = (current: WorddleKeyState, next: WorddleLetterState): WorddleKeyState => {
  if (current === 'correct' || next === 'correct') return 'correct'
  if (current === 'present' || next === 'present') return 'present'
  if (current === 'absent' || next === 'absent') return 'absent'
  return 'unused'
}

const computeWorddleStates = (guess: string, target: string): WorddleLetterState[] => {
  const states: WorddleLetterState[] = Array.from({ length: WORDDLE_WORD_LENGTH }, () => 'absent')
  const remaining: Record<string, number> = {}

  for (let i = 0; i < WORDDLE_WORD_LENGTH; i += 1) {
    const targetChar = target[i] ?? ''
    remaining[targetChar] = (remaining[targetChar] ?? 0) + 1
  }

  for (let i = 0; i < WORDDLE_WORD_LENGTH; i += 1) {
    const g = guess[i] ?? ''
    if (g === target[i]) {
      states[i] = 'correct'
      remaining[g] -= 1
    }
  }

  for (let i = 0; i < WORDDLE_WORD_LENGTH; i += 1) {
    if (states[i] === 'correct') {
      continue
    }
    const g = guess[i] ?? ''
    if ((remaining[g] ?? 0) > 0) {
      states[i] = 'present'
      remaining[g] -= 1
    }
  }

  return states
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const hslCss = (hue: number, saturation: number, lightness: number) =>
  `hsl(${Math.round(hue)} ${Math.round(saturation)}% ${Math.round(lightness)}%)`

const makeId = () => `id-${Date.now()}-${Math.random().toString(16).slice(2)}`

const normalizePlayers = (rawPlayers: Player[]) =>
  rawPlayers.map((player, index) => {
    const name = player.name.trim() || `Player ${index + 1}`
    return { ...player, name }
  })

const createHuesPuzzle = () => {
  const targetHue = Math.random() * 360
  const targetSaturation = 70 + Math.random() * 20
  const targetLightness = 40 + Math.random() * 22
  const targetColor = hslCss(targetHue, targetSaturation, targetLightness)

  const colors = new Set<string>([targetColor])
  const tiles: ColorTile[] = []

  while (tiles.length < HUES_TILE_COUNT - 1) {
    const hueOffset = (Math.random() * 100 - 50) * (Math.random() > 0.5 ? 1 : -1)
    const hue = (targetHue + hueOffset + 360) % 360
    const saturation = clamp(targetSaturation + (Math.random() * 34 - 17), 40, 100)
    const lightness = clamp(targetLightness + (Math.random() * 34 - 17), 18, 84)
    const color = hslCss(hue, saturation, lightness)

    if (colors.has(color)) {
      continue
    }

    colors.add(color)
    tiles.push({ id: makeId(), color })
  }

  const targetTile = { id: makeId(), color: targetColor }
  const insertIndex = Math.floor(Math.random() * HUES_TILE_COUNT)
  tiles.splice(insertIndex, 0, targetTile)

  return { tiles, targetColor, targetTileId: targetTile.id }
}

function App() {
  const [players, setPlayers] = useState<Player[]>([
    { id: 1, name: 'Player 1' },
    { id: 2, name: 'Player 2' },
  ])
  const [activeView, setActiveView] = useState<View>('select')
  const [selectedGame, setSelectedGame] = useState<Game | null>(null)
  const nextId = useRef(3)
  const turnTimerIntervalId = useRef<number | null>(null)
  const advanceTurnTimeoutId = useRef<number | null>(null)
  const worddleTargetRef = useRef<string>('')

  const [gamePlayers, setGamePlayers] = useState<Player[]>([])
  const [scores, setScores] = useState<Record<number, number>>({})
  const [turnIndex, setTurnIndex] = useState(0)
  const [tiles, setTiles] = useState<ColorTile[]>([])
  const [targetColor, setTargetColor] = useState('')
  const [targetTileId, setTargetTileId] = useState('')
  const [attemptsLeft, setAttemptsLeft] = useState(CHANCES_PER_TURN)
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME_SECONDS)
  const [eliminatedTileIds, setEliminatedTileIds] = useState<string[]>([])
  const [turnOutcome, setTurnOutcome] = useState<TurnOutcome>('playing')
  const [worddleGuesses, setWorddleGuesses] = useState<WorddleGuess[]>([])
  const [worddleInput, setWorddleInput] = useState('')
  const [worddleTarget, setWorddleTarget] = useState('')
  const [worddleHintsLeftByPlayer, setWorddleHintsLeftByPlayer] = useState<Record<number, number>>(
    {},
  )
  const [worddleHintMessage, setWorddleHintMessage] = useState('')
  const [worddleHintedPositions, setWorddleHintedPositions] = useState<number[]>([])

  const updatePlayerName = (id: number, name: string) => {
    setPlayers((prev) =>
      prev.map((player) => (player.id === id ? { ...player, name } : player)),
    )
  }

  const addPlayerField = () => {
    setPlayers((prev) => [...prev, { id: nextId.current, name: '' }])
    nextId.current += 1
  }

  const removePlayer = (id: number) => {
    setPlayers((prev) => {
      if (prev.length <= 1) {
        return prev
      }
      return prev.filter((player) => player.id !== id)
    })
  }

  const chooseGame = (game: Game) => {
    setSelectedGame(game)
    setActiveView('start')
  }

  useEffect(() => {
    return () => {
      if (turnTimerIntervalId.current !== null) {
        window.clearInterval(turnTimerIntervalId.current)
      }
      if (advanceTurnTimeoutId.current !== null) {
        window.clearTimeout(advanceTurnTimeoutId.current)
      }
    }
  }, [])

  const resetGameState = () => {
    if (turnTimerIntervalId.current !== null) {
      window.clearInterval(turnTimerIntervalId.current)
      turnTimerIntervalId.current = null
    }
    if (advanceTurnTimeoutId.current !== null) {
      window.clearTimeout(advanceTurnTimeoutId.current)
      advanceTurnTimeoutId.current = null
    }
    worddleTargetRef.current = ''

    setGamePlayers([])
    setScores({})
    setTurnIndex(0)
    setTiles([])
    setTargetColor('')
    setTargetTileId('')
    setAttemptsLeft(CHANCES_PER_TURN)
    setTimeLeft(ROUND_TIME_SECONDS)
    setEliminatedTileIds([])
    setTurnOutcome('playing')
    setWorddleGuesses([])
    setWorddleInput('')
    setWorddleTarget('')
    setWorddleHintsLeftByPlayer({})
    setWorddleHintMessage('')
    setWorddleHintedPositions([])
  }

  const startTurn = (nextTurnIndex: number) => {
    if (turnTimerIntervalId.current !== null) {
      window.clearInterval(turnTimerIntervalId.current)
      turnTimerIntervalId.current = null
    }
    if (advanceTurnTimeoutId.current !== null) {
      window.clearTimeout(advanceTurnTimeoutId.current)
      advanceTurnTimeoutId.current = null
    }

    const puzzle = createHuesPuzzle()
    setTiles(puzzle.tiles)
    setTargetColor(puzzle.targetColor)
    setTargetTileId(puzzle.targetTileId)
    setAttemptsLeft(CHANCES_PER_TURN)
    setTimeLeft(ROUND_TIME_SECONDS)
    setEliminatedTileIds([])
    setTurnOutcome('playing')
    setTurnIndex(nextTurnIndex)
  }

  const startWorddleTurn = (nextTurnIndex: number) => {
    if (turnTimerIntervalId.current !== null) {
      window.clearInterval(turnTimerIntervalId.current)
      turnTimerIntervalId.current = null
    }
    if (advanceTurnTimeoutId.current !== null) {
      window.clearTimeout(advanceTurnTimeoutId.current)
      advanceTurnTimeoutId.current = null
    }

	    setTimeLeft(ROUND_TIME_SECONDS)
	    setTurnOutcome('playing')
	    setWorddleGuesses([])
	    setWorddleInput('')
	    setWorddleHintMessage('')
	    setWorddleHintedPositions([])
    const nextTarget = pickWorddleWord()
    worddleTargetRef.current = nextTarget
    setWorddleTarget(nextTarget)
    setTurnIndex(nextTurnIndex)
  }

  const beginHuesGame = () => {
    const roster = normalizePlayers(players)
    const initialScores: Record<number, number> = {}
    for (const player of roster) {
      initialScores[player.id] = 0
    }

    resetGameState()
    setGamePlayers(roster)
    setScores(initialScores)
    setActiveView('game')
    startTurn(0)
  }

  const beginWorddleGame = () => {
    const roster = normalizePlayers(players)
    const initialScores: Record<number, number> = {}
    for (const player of roster) {
      initialScores[player.id] = 0
    }
    const initialHints: Record<number, number> = {}
    for (const player of roster) {
      initialHints[player.id] = WORDDLE_HINTS_PER_PLAYER
    }

    resetGameState()
    setGamePlayers(roster)
    setScores(initialScores)
    setWorddleHintsLeftByPlayer(initialHints)
    setActiveView('worddle')
    startWorddleTurn(0)
  }

  const beginSelectedGame = () => {
    if (selectedGame === 'worddle') {
      beginWorddleGame()
      return
    }
    beginHuesGame()
  }

  const handleStart = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedGame) {
      return
    }
    beginSelectedGame()
  }

  const totalTurns = gamePlayers.length * TOTAL_ROUNDS_PER_PLAYER
  const currentPlayerIndex = gamePlayers.length > 0 ? turnIndex % gamePlayers.length : 0
  const currentRound =
    gamePlayers.length > 0 ? Math.floor(turnIndex / gamePlayers.length) + 1 : 1
  const currentPlayer = gamePlayers[currentPlayerIndex]
  const worddleGuessesLeft = Math.max(0, WORDDLE_MAX_GUESSES - worddleGuesses.length)

  const worddleKeyStates = useMemo(() => {
    const map: Record<string, WorddleKeyState> = {}
    for (const row of KEYBOARD_ROWS) {
      for (const key of row) {
        if (key.length === 1) {
          map[key] = 'unused'
        }
      }
    }

    for (const guess of worddleGuesses) {
      for (let i = 0; i < guess.word.length; i += 1) {
        const letter = guess.word[i]
        const state = guess.states[i]
        if (!letter || !state) continue
        map[letter] = mergeKeyState(map[letter] ?? 'unused', state)
      }
    }

    return map
  }, [worddleGuesses])

  useEffect(() => {
    if ((activeView !== 'game' && activeView !== 'worddle') || turnOutcome !== 'playing') {
      return
    }

    if (turnTimerIntervalId.current !== null) {
      window.clearInterval(turnTimerIntervalId.current)
      turnTimerIntervalId.current = null
    }

    turnTimerIntervalId.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTurnOutcome('timeout')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (turnTimerIntervalId.current !== null) {
        window.clearInterval(turnTimerIntervalId.current)
        turnTimerIntervalId.current = null
      }
    }
  }, [activeView, turnIndex, turnOutcome])

  useEffect(() => {
    if ((activeView !== 'game' && activeView !== 'worddle') || turnOutcome === 'playing') {
      return
    }

    if (turnTimerIntervalId.current !== null) {
      window.clearInterval(turnTimerIntervalId.current)
      turnTimerIntervalId.current = null
    }
    if (advanceTurnTimeoutId.current !== null) {
      window.clearTimeout(advanceTurnTimeoutId.current)
      advanceTurnTimeoutId.current = null
    }

    const nextTurnIndex = turnIndex + 1
    const delayMs = activeView === 'worddle' ? 2500 : 1200
    advanceTurnTimeoutId.current = window.setTimeout(() => {
      if (nextTurnIndex >= totalTurns) {
        setActiveView('results')
        return
      }
      if (activeView === 'worddle') startWorddleTurn(nextTurnIndex)
      else startTurn(nextTurnIndex)
    }, delayMs)
  }, [activeView, totalTurns, turnIndex, turnOutcome])

  const handleGuess = (tileId: string) => {
    if (activeView !== 'game') {
      return
    }
    if (turnOutcome !== 'playing') {
      return
    }
    if (eliminatedTileIds.includes(tileId)) {
      return
    }

    if (tileId === targetTileId) {
      if (currentPlayer) {
        setScores((prev) => ({ ...prev, [currentPlayer.id]: (prev[currentPlayer.id] ?? 0) + 1 }))
      }
      setTurnOutcome('correct')
      return
    }

    setEliminatedTileIds((prev) => [...prev, tileId])
    setAttemptsLeft((prev) => {
      const next = prev - 1
      if (next <= 0) {
        setTurnOutcome('out_of_attempts')
      }
      return next
    })
  }

  const leaderboard = useMemo(() => {
    return [...gamePlayers].sort((a, b) => {
      const scoreDiff = (scores[b.id] ?? 0) - (scores[a.id] ?? 0)
      if (scoreDiff !== 0) {
        return scoreDiff
      }
      return a.name.localeCompare(b.name)
    })
  }, [gamePlayers, scores])

  const winner = leaderboard[0]
  const winnerScore = winner ? scores[winner.id] ?? 0 : 0

  const backToStart = () => {
    resetGameState()
    setSelectedGame(null)
    setActiveView('select')
  }

  const statusText = (() => {
    switch (turnOutcome) {
      case 'correct':
        return 'Correct! +1 point.'
      case 'out_of_attempts':
        return 'No chances left.'
      case 'timeout':
        return "Time's up."
      default:
        return activeView === 'worddle' ? 'Guess the word.' : 'Pick the matching color.'
    }
  })()

  const useWorddleHint = () => {
    if (activeView !== 'worddle' || turnOutcome !== 'playing' || !currentPlayer) {
      return
    }

    const hintsLeft = worddleHintsLeftByPlayer[currentPlayer.id] ?? 0
    if (hintsLeft <= 0) {
      setWorddleHintMessage('No hints left.')
      return
    }

    const target = worddleTargetRef.current
    if (!target || target.length !== WORDDLE_WORD_LENGTH) {
      setWorddleHintMessage('No word to hint.')
      return
    }

    const available = Array.from({ length: WORDDLE_WORD_LENGTH })
      .map((_, index) => index)
      .filter((index) => !worddleHintedPositions.includes(index))

    if (available.length === 0) {
      setWorddleHintMessage('All letters already hinted.')
      return
    }

    const index = available[Math.floor(Math.random() * available.length)]
    setWorddleHintedPositions((prev) => [...prev, index])
    setWorddleHintMessage(`Hint: ${ordinal(index + 1)} letter is ${target[index]}`)
    setWorddleHintsLeftByPlayer((prev) => ({
      ...prev,
      [currentPlayer.id]: (prev[currentPlayer.id] ?? 0) - 1,
    }))
  }

  const submitWorddleGuess = useCallback(() => {
    if (activeView !== 'worddle' || turnOutcome !== 'playing') {
      return
    }

    const guess = worddleInput.trim().toUpperCase()
    if (guess.length !== WORDDLE_WORD_LENGTH) {
      return
    }
    if (worddleGuesses.length >= WORDDLE_MAX_GUESSES) {
      return
    }
    if (!WORDDLE_WORD_SET.has(guess)) {
      setWorddleHintMessage('not a word')
      return
    }

    const target = worddleTargetRef.current
    const states = computeWorddleStates(guess, target)
    setWorddleHintMessage('')
    setWorddleGuesses((prev) => [...prev, { word: guess, states }])
    setWorddleInput('')

	    if (guess === target) {
	      if (currentPlayer) {
	        setScores((prev) => ({ ...prev, [currentPlayer.id]: (prev[currentPlayer.id] ?? 0) + 1 }))
	      }
	      setTurnOutcome('correct')
	      return
	    }
	
	    const nextGuessCount = worddleGuesses.length + 1
	    if (nextGuessCount >= WORDDLE_MAX_GUESSES) {
	      setTurnOutcome('out_of_attempts')
	    }
  }, [activeView, turnOutcome, worddleInput, worddleGuesses.length, currentPlayer])

  const worddleTypeLetter = useCallback(
    (letter: string) => {
      if (activeView !== 'worddle' || turnOutcome !== 'playing') return
      if (!/^[A-Z]$/.test(letter)) return
      setWorddleInput((prev) => (prev.length >= WORDDLE_WORD_LENGTH ? prev : prev + letter))
    },
    [activeView, turnOutcome],
  )

  const worddleBackspace = useCallback(() => {
    if (activeView !== 'worddle' || turnOutcome !== 'playing') return
    setWorddleInput((prev) => prev.slice(0, -1))
  }, [activeView, turnOutcome])

  const worddleEnter = useCallback(() => {
    if (activeView !== 'worddle' || turnOutcome !== 'playing') return
    submitWorddleGuess()
  }, [activeView, turnOutcome, submitWorddleGuess])

  useEffect(() => {
    if (activeView !== 'worddle' || turnOutcome !== 'playing') {
      return
    }

    const handleWorddleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault()
        worddleEnter()
        return
      }

      if (event.key === 'Backspace') {
        event.preventDefault()
        worddleBackspace()
        return
      }

      if (/^[a-zA-Z]$/.test(event.key)) {
        event.preventDefault()
        worddleTypeLetter(event.key.toUpperCase())
      }
    }

    window.addEventListener('keydown', handleWorddleKeyDown)
    return () => window.removeEventListener('keydown', handleWorddleKeyDown)
  }, [activeView, turnOutcome, worddleBackspace, worddleEnter, worddleTypeLetter])

  return (
    <>
      {activeView === 'select' ? (
        <main className="select-screen">
          <div className="select-card">
            <h1>Select a game</h1>
            <div className="game-options">
              <button type="button" className="game-option" onClick={() => chooseGame('hues')}>
                Hues and Cues
              </button>
              <button type="button" className="game-option" onClick={() => chooseGame('worddle')}>
                Worddle
              </button>
            </div>
          </div>
        </main>
      ) : null}

      {activeView === 'start' ? (
        <main className="start-screen">
          <div className="start-card">
            <h1>{selectedGame === 'worddle' ? 'Worddle' : 'Hues and Cues'}</h1>
            <form className="player-form" onSubmit={handleStart}>
              <ul className="player-list">
                {players.map((player, index) => {
                  const disableRemove = players.length <= 1
                  const label = player.name.trim() || `Player ${index + 1}`

                  const triggerRemoval = () => {
                    if (!disableRemove) {
                      removePlayer(player.id)
                    }
                  }

                  return (
                    <li key={player.id}>
                      <div className="player-input-wrapper">
                        <input
                          id={`player-${player.id}`}
                          value={player.name}
                          aria-label={`Name for ${label}`}
                          placeholder={`Player ${index + 1}`}
                          onChange={(event) =>
                            updatePlayerName(player.id, event.target.value)
                          }
                        />
                        <button
                          type="button"
                          className="remove-icon-button"
                          aria-label={`Remove ${label}`}
                          disabled={disableRemove}
                          onClick={triggerRemoval}
                        >
                          <Xmark aria-hidden="true" width={18} height={18} />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
              <div className="form-actions">
                <button
                  type="button"
                  className="add-player-button"
                  onClick={addPlayerField}
                >
                  Add player
                </button>
                <button
                  type="submit"
                  className="start-button"
                  disabled={selectedGame === null}
                >
                  Start game
                </button>
                <button type="button" className="secondary-button" onClick={backToStart}>
                  Back
                </button>
              </div>
            </form>
          </div>
        </main>
      ) : null}

      {activeView === 'game' ? (
        <main className="game-screen">
          <div className="game-layout">
            <section className="player-panel" aria-label="Players and scores">
              <h2 className="panel-title">Players</h2>
              <ul className="score-list">
                {gamePlayers.map((player, index) => {
                  const isActive = index === currentPlayerIndex
                  return (
                    <li
                      key={player.id}
                      className={`score-row${isActive ? ' score-row--active' : ''}`}
                    >
                      <span className="score-row-name">{player.name}</span>
                      <span className="score-row-points">{scores[player.id] ?? 0}</span>
                    </li>
                  )
                })}
              </ul>
              <div className="player-panel-meta">
                <div>
                  Round {currentRound} / {TOTAL_ROUNDS_PER_PLAYER}
                </div>
                <div>
                  Turn {turnIndex + 1} / {totalTurns}
                </div>
              </div>
            </section>

            <section className="grid-panel" aria-label="Color guessing area">
              <header className="grid-header">
                <div className="turn-title">{currentPlayer ? `${currentPlayer.name}'s turn` : ''}</div>
                <div className="turn-stats">
                  <span className={`turn-timer`}>
                    {timeLeft}s
                  </span>
                  <span className="turn-chances">Chances: {attemptsLeft}</span>
                </div>
                <div className="turn-status" role="status" aria-live="polite">
                  {statusText}
                </div>
              </header>

              <div className="color-grid" role="grid" aria-label="Selectable colors">
                {tiles.map((tile) => {
                  const eliminated = eliminatedTileIds.includes(tile.id)
                  const revealTarget = turnOutcome !== 'playing' && tile.id === targetTileId

                  return (
                    <button
                      key={tile.id}
                      type="button"
                      className={[
                        'color-tile',
                        eliminated ? 'color-tile--eliminated' : '',
                        revealTarget ? 'color-tile--target' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      style={{ background: eliminated ? 'transparent' : tile.color }}
                      aria-label="Select color"
                      disabled={turnOutcome !== 'playing' || eliminated}
                      onClick={() => handleGuess(tile.id)}
                    />
                  )
                })}
              </div>
            </section>

            <aside className="clue-panel" aria-label="Color clue">
              <div className="clue-card">
                <p className="clue-caption">Match this color:</p>
                <div
                  className="clue-swatch"
                  style={{ background: targetColor }}
                  aria-label={`Target color ${targetColor}`}
                />
              </div>
            </aside>
          </div>
        </main>
      ) : null}

      {activeView === 'results' ? (
        <main className="results-screen">
          <div className="results-card">
            <h1 className="results-title">Leaderboard</h1>

            {winner ? (
              <div className="winner-card" aria-label="Winner">
                <div className="winner-name">{winner.name}</div>
                <div className="winner-score">{winnerScore} points</div>
              </div>
            ) : null}

            <ol className="leaderboard-list" aria-label="Other players">
              {leaderboard.slice(1).map((player) => (
                <li key={player.id} className="leaderboard-row">
                  <span className="leaderboard-name">{player.name}</span>
                  <span className="leaderboard-points">{scores[player.id] ?? 0}</span>
                </li>
              ))}
            </ol>

            <button type="button" className="back-button" onClick={backToStart}>
              Back to start
            </button>
          </div>
        </main>
      ) : null}

      {activeView === 'worddle' ? (
        <main className="worddle-screen">
          <div className="worddle-layout">
            <aside className="player-panel" aria-label="Players and scores">
              <h2 className="panel-title">Players</h2>
              <ul className="score-list">
                {gamePlayers.map((player, index) => {
                  const isActive = index === currentPlayerIndex
                  return (
                    <li
                      key={player.id}
                      className={`score-row${isActive ? ' score-row--active' : ''}`}
                    >
                      <span className="score-row-name">{player.name}</span>
                      <span className="score-row-points">{scores[player.id] ?? 0}</span>
                    </li>
                  )
                })}
              </ul>
            </aside>

            <section className="worddle-panel" aria-label="Worddle board">
              <header className="grid-header">
                <div className="turn-title">{currentPlayer ? `${currentPlayer.name}'s turn` : ''}</div>
	                <div className="turn-stats">
	                  <span className={`turn-timer${timeLeft <= 10 ? ' turn-timer--danger' : ''}`}>
	                    {timeLeft}s
	                  </span>
		                  <span className="turn-chances">Guesses left: {worddleGuessesLeft}</span>
	                  {currentPlayer ? (
	                    <span className="turn-chances">
	                      Hints: {worddleHintsLeftByPlayer[currentPlayer.id] ?? 0}
	                    </span>
	                  ) : null}
	                </div>
                <div className="turn-status" role="status" aria-live="polite">
                  {statusText}
                  {turnOutcome !== 'playing' && turnOutcome !== 'correct' && worddleTarget ? (
                    <span className="worddle-reveal"> Answer: {worddleTarget}</span>
                  ) : null}
                </div>
              </header>

              <div className="worddle-board" aria-label="Word grid">
                {Array.from({ length: WORDDLE_MAX_GUESSES }).map((_, rowIndex) => {
                  const past = worddleGuesses[rowIndex]
                  const isCurrentRow = rowIndex === worddleGuesses.length && turnOutcome === 'playing'
                  const word = past?.word ?? (isCurrentRow ? worddleInput.toUpperCase() : '')
                  const states = past?.states ?? []

                  return (
                    <div
                      key={`row-${rowIndex}`}
                      className={`worddle-row${isCurrentRow ? ' worddle-row--active' : ''}`}
                      role="row"
                    >
                      {Array.from({ length: WORDDLE_WORD_LENGTH }).map((__, colIndex) => {
                        const ch = word[colIndex] ?? ''
                        const state = states[colIndex]
                        const className = [
                          'worddle-cell',
                          state ? `worddle-cell--${state}` : '',
                        ]
                          .filter(Boolean)
                          .join(' ')

                        return (
                          <div key={`cell-${rowIndex}-${colIndex}`} className={className} role="gridcell">
                            {ch}
                          </div>
                        )
                      })}
                    </div>
                  )
                })}
              </div>

              <div className="worddle-hint" aria-label="Worddle instructions">
                Type letters to fill the first row. Press Enter to guess.
              </div>
              <div className="worddle-actions" aria-label="Worddle actions">
                <button
                  type="button"
                  className="secondary-button"
                  disabled={
                    turnOutcome !== 'playing' ||
                    !currentPlayer ||
                    (worddleHintsLeftByPlayer[currentPlayer.id] ?? 0) <= 0
                  }
                  onClick={useWorddleHint}
                >
                  Use hint
                </button>
                {worddleHintMessage ? (
                  <div className="worddle-hintline">{worddleHintMessage}</div>
                ) : null}
              </div>

              <div className="worddle-keyboard" aria-label="Worddle keyboard">
                {KEYBOARD_ROWS.map((row, rowIndex) => (
                  <div key={`kb-${rowIndex}`} className="worddle-keyboard-row" role="group">
                    {row.map((key) => {
                      const isAction = key === 'ENTER' || key === 'BACK'
                      const letterState =
                        key.length === 1 ? (worddleKeyStates[key] ?? 'unused') : 'unused'
                      const className = [
                        'worddle-key',
                        isAction ? 'worddle-key--action' : '',
                        key === 'ENTER' ? 'worddle-key--enter' : '',
                        key === 'BACK' ? 'worddle-key--back' : '',
                        key.length === 1 ? `worddle-key--${letterState}` : '',
                      ]
                        .filter(Boolean)
                        .join(' ')

                      const onClick = () => {
                        if (key === 'ENTER') worddleEnter()
                        else if (key === 'BACK') worddleBackspace()
                        else worddleTypeLetter(key)
                      }

                      return (
                        <button
                          key={key}
                          type="button"
                          className={className}
                          disabled={turnOutcome !== 'playing'}
                          onClick={onClick}
                          aria-label={key === 'BACK' ? 'Backspace' : key === 'ENTER' ? 'Enter' : key}
                        >
                          {key === 'BACK' ? '⌫' : key === 'ENTER' ? 'Enter' : key}
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      ) : null}
    </>
  )
}

export default App
