/**
 * La voz del Yape: la caja dice en voz alta cada Yape que llega (idea de ILLAK, donde en Huancayo
 * «se escucha el Yape»). Aquí con la voz del navegador, en español latino si el equipo la tiene.
 */

interface VozMinima {
  name: string
  lang: string
}

/** La voz más latina que tenga el equipo (misma preferencia que ILLAK). */
export function elegirVoz<V extends VozMinima>(voces: V[]): V | null {
  const lang = (v: V) => v.lang.replace('_', '-').toLowerCase()
  const latina = (v: V) => ['es-pe', 'es-419', 'es-us', 'es-mx'].includes(lang(v))
  const natural = (v: V) => /natural/i.test(v.name)
  const reglas: Array<(v: V) => boolean> = [
    (v) => natural(v) && lang(v) === 'es-pe',
    (v) => natural(v) && latina(v),
    (v) => /google espa(ñ|n)ol de estados unidos/i.test(v.name),
    (v) => lang(v) === 'es-pe',
    (v) => lang(v) === 'es-us',
    (v) => lang(v) === 'es-419',
    (v) => lang(v) === 'es-mx',
    (v) => lang(v).startsWith('es'),
  ]
  for (const r of reglas) {
    const v = voces.find(r)
    if (v) return v
  }
  return null
}

function voces(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return Promise.resolve([])
  const ss = window.speechSynthesis
  const ya = ss.getVoices()
  if (ya.length) return Promise.resolve(ya)
  return new Promise((ok) => {
    const listo = () => {
      ss.removeEventListener('voiceschanged', listo)
      ok(ss.getVoices())
    }
    ss.addEventListener('voiceschanged', listo)
    setTimeout(listo, 1500)
  })
}

/** Dice el texto. Devuelve el nombre de la voz, o null si el equipo no tiene voz en español. */
export async function decir(texto: string): Promise<string | null> {
  const v = elegirVoz(await voces())
  if (!v) return null
  const u = new SpeechSynthesisUtterance(texto)
  u.voice = v
  u.lang = v.lang
  u.rate = 0.95
  window.speechSynthesis.speak(u) // la cola pone en fila los Yapes que caen juntos
  return v.name
}

/** Un «ding» corto antes de la voz, como la notificación del celular. */
export function ding(): void {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const t = ctx.currentTime
    for (const [f, d] of [
      [880, 0],
      [1320, 0.12],
    ] as const) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = f
      o.type = 'sine'
      g.gain.setValueAtTime(0.0001, t + d)
      g.gain.exponentialRampToValueAtTime(0.25, t + d + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.35)
      o.connect(g).connect(ctx.destination)
      o.start(t + d)
      o.stop(t + d + 0.4)
    }
    setTimeout(() => void ctx.close(), 900)
  } catch {
    /* sin audio */
  }
}
