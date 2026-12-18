// What each plan includes, in one place: the landing page and the Planos page read from here.
// To put something new in Premium, add it to PREMIUM_EXTRAS (and, if it is a game, mark it
// `premium: true` in lib/games.ts and add it to PREMIUM_GAMES in the API).
import { GAME_LIST } from '@/lib/games'

export const FREE_GAMES = GAME_LIST.filter(g => !g.premium)
export const PREMIUM_GAMES = GAME_LIST.filter(g => g.premium)

/** Monthly price shown to people. `null` until the price is decided. */
export const PREMIUM_PRICE: string | null = null
export const premiumPriceLabel = () => PREMIUM_PRICE ?? 'Preço a definir'

export const FREE_FEATURES = [
  `${FREE_GAMES.length} jogos: ${FREE_GAMES.map(g => g.name).join(', ')}`,
  'Registro de saúde, remédios e check-in diário',
  'Família ou médico acompanhando o progresso',
  'Pausa para descanso e tutorial',
]

/** Premium perks beyond the games. New Premium features go here. */
export const PREMIUM_EXTRAS = [
  'Os próximos jogos e recursos especiais, assim que saírem',
]
