/**
 * El «backend» de la demo: todo el estado de la academia en memoria, guardado en este navegador.
 * Cada acción hace lo que haría el sistema real (cobrar mueve el vencimiento, vender baja el stock,
 * el Yape queda ligado a su comprobante). Si el día cambió, la demo se vuelve a sembrar.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  diaLocal,
  GRADOS,
  MEDIOS,
  nuevoVencimiento,
  planDe,
  sumarDias,
  type Alumno,
  type Cobro,
  type Etapa,
  type Interesado,
  type Linea,
  type Medio,
  type Mensaje,
  type Origen,
  type TipoComprobante,
  type TipoMensaje,
  type YapeEntrante,
} from '../data/domain'
import { conRespuesta, disciplinaDe, mensaje, responder } from '../data/asistente'
import { numeroDe, sembrar, VERSION_ESTADO, type EstadoDemo } from '../data/seed'

const CLAVE = 'fightdemo-estado'

function cargar(): EstadoDemo {
  try {
    const crudo = localStorage.getItem(CLAVE)
    if (crudo) {
      const e = JSON.parse(crudo) as EstadoDemo
      if (e.version === VERSION_ESTADO && e.sembradoEl === diaLocal(new Date())) return e
    }
  } catch {
    /* sin almacenamiento: se siembra de nuevo */
  }
  return sembrar()
}

let seq = Date.now()
const nuevoId = (p: string) => `${p}${(seq++).toString(36)}`

export interface NuevoCobro {
  alumnoId?: string
  cliente: string
  dni?: string
  lineas: Linea[]
  medio: Medio
  tipo: TipoComprobante
  yapeId?: string
}

export interface NuevoAlumno {
  nombre: string
  dni: string
  celular: string
  disciplina: string
  planId: string
  origen: Alumno['origen']
  nacimiento?: string
  apoderado?: Alumno['apoderado']
}

interface Store {
  e: EstadoDemo
  ahora: Date
  cobrar: (c: NuevoCobro) => Cobro
  marcarIngreso: (alumnoId: string, clase: string, debia?: boolean) => void
  registrarAlumno: (a: NuevoAlumno) => string
  agregarNota: (alumnoId: string, texto: string) => void
  congelar: (alumnoId: string, dias: number, motivo: string) => void
  descongelar: (alumnoId: string) => void
  darDeBaja: (alumnoId: string, motivo: string) => string
  llegaYape: (de: string, monto: number) => YapeEntrante
  yapeAparte: (yapeId: string, motivo: string) => void
  agregarInteresado: (l: Omit<Interesado, 'id' | 'creado' | 'etapa'> & { etapa?: Etapa }) => string
  moverInteresado: (id: string, cambio: Partial<Interesado>) => void
  recibirMercaderia: (productoId: string, cantidad: number) => void
  agregarGasto: (descripcion: string, monto: number) => void
  cerrarCaja: (contado: Record<Medio, number | null>) => void
  abrirCaja: (fondo: number) => void
  registrarMensaje: (m: Omit<Mensaje, 'id' | 'fecha'>) => void
  alternarReserva: (alumnoId: string, dia: string, hora: string) => void
  setVozYape: (v: boolean) => void
  setAutomatico: (t: TipoMensaje, v: boolean) => void
  /** WhatsApp: alguien escribe por primera vez (crea el interesado) */
  chatEntrante: (p: { nombre: string; celular: string; origen: Origen }, texto: string) => string
  chatCliente: (id: string, texto: string) => void
  /** la IA contesta el último mensaje del cliente con los datos de la academia */
  chatResponderIA: (id: string) => void
  /** el dueño contesta: toma el chat y la IA se calla */
  chatEquipo: (id: string, texto: string) => void
  chatDevolverIA: (id: string) => void
  setIaContesta: (v: boolean) => void
  reiniciar: () => void
}

const Ctx = createContext<Store | null>(null)

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [e, setE] = useState<EstadoDemo>(cargar)
  const [ahora, setAhora] = useState(() => new Date())
  // Las acciones calculan el estado nuevo al toque (el cobro necesita devolver su número).
  const ref = useRef(e)
  const commit = useCallback((fn: (s: EstadoDemo) => EstadoDemo) => {
    const next = fn(ref.current)
    ref.current = next
    setE(next)
  }, [])

  // El reloj de la demo avanza solo (los «hace 5 min» se mantienen ciertos).
  useEffect(() => {
    const t = setInterval(() => setAhora(new Date()), 30_000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(e))
    } catch {
      /* sin almacenamiento: la demo funciona igual, solo no recuerda */
    }
  }, [e])

  // Otra pestaña (la app del alumno) puede mandar un Yape: se lee al vuelo.
  useEffect(() => {
    const onStorage = (ev: StorageEvent) => {
      if (ev.key !== CLAVE || !ev.newValue) return
      try {
        ref.current = JSON.parse(ev.newValue) as EstadoDemo
        setE(ref.current)
      } catch {
        /* nada */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const cobrar = useCallback((c: NuevoCobro): Cobro => {
    const fecha = new Date().toISOString()
    let creado: Cobro | null = null
    commit((s) => {
      const n = s.correlativo[c.tipo] + 1
      const total = Math.round(c.lineas.reduce((t, l) => t + l.precio * l.cantidad, 0) * 100) / 100
      let alumnos = s.alumnos
      let venceAntes: string | undefined
      let venceNuevo: string | undefined
      const a = c.alumnoId ? s.alumnos.find((x) => x.id === c.alumnoId) : undefined
      if (a) {
        const lPlan = c.lineas.find((l) => l.tipo === 'plan')
        const lExamen = c.lineas.find((l) => l.tipo === 'examen')
        let nuevo: Alumno = { ...a }
        if (lPlan) {
          const plan = planDe(lPlan.refId)
          venceAntes = a.vence
          venceNuevo = nuevoVencimiento(a, plan)
          nuevo = { ...nuevo, planId: plan.id, vence: venceNuevo, congelado: undefined }
        }
        if (lExamen) {
          const g = GRADOS[a.disciplina] ?? GRADOS.Boxeo
          const i = g.pasos.indexOf(a.grado.nombre)
          nuevo = { ...nuevo, grado: { nombre: g.pasos[Math.min(i + 1, g.pasos.length - 1)], desde: fecha } }
        }
        alumnos = s.alumnos.map((x) => (x.id === a.id ? nuevo : x))
      }
      const productos = s.productos.map((p) => {
        const vendidas = c.lineas.filter((l) => l.tipo === 'producto' && l.refId === p.id).reduce((t, l) => t + l.cantidad, 0)
        return vendidas ? { ...p, stock: p.stock - vendidas } : p
      })
      const cobro: Cobro = {
        id: nuevoId('c'),
        numero: numeroDe(c.tipo, n),
        tipo: c.tipo,
        alumnoId: c.alumnoId,
        cliente: c.cliente,
        dni: c.dni,
        lineas: c.lineas,
        total,
        medio: c.medio,
        fecha,
        yapeId: c.yapeId,
        venceAntes,
        venceNuevo,
      }
      creado = cobro
      const yapes = c.yapeId ? s.yapes.map((y) => (y.id === c.yapeId ? { ...y, cobroId: cobro.id } : y)) : s.yapes
      return { ...s, alumnos, productos, yapes, cobros: [...s.cobros, cobro], correlativo: { ...s.correlativo, [c.tipo]: n } }
    })
    return creado!
  }, [commit])

  const store = useMemo<Store>(
    () => ({
      e,
      ahora,
      cobrar,
      marcarIngreso: (alumnoId, clase, debia) =>
        commit((s) => ({ ...s, asistencias: [...s.asistencias, { id: nuevoId('as'), alumnoId, fecha: new Date().toISOString(), clase, debia }] })),
      registrarAlumno: (a) => {
        const id = nuevoId('st')
        const g = GRADOS[a.disciplina] ?? GRADOS.Boxeo
        const hoy = new Date().toISOString()
        const nac = a.nacimiento ?? sumarDias(hoy, -365 * 25)
        commit((s) => ({
          ...s,
          alumnos: [
            {
              id,
              nombre: a.nombre,
              dni: a.dni,
              celular: a.celular.replace(/\D/g, ''),
              nacimiento: nac,
              disciplina: a.disciplina,
              planId: a.planId,
              inicio: hoy,
              // sin pagar todavía: vence hoy hasta que cobre (el cobro lo corre desde hoy)
              vence: sumarDias(hoy, -1),
              foto: '',
              origen: a.origen,
              grado: { nombre: g.pasos[0], desde: hoy },
              apoderado: a.apoderado,
              notas: [],
            },
            ...s.alumnos,
          ],
        }))
        return id
      },
      agregarNota: (alumnoId, texto) =>
        commit((s) => ({
          ...s,
          alumnos: s.alumnos.map((a) => (a.id === alumnoId ? { ...a, notas: [{ fecha: new Date().toISOString(), texto }, ...a.notas] } : a)),
        })),
      congelar: (alumnoId, dias, motivo) =>
        commit((s) => ({
          ...s,
          alumnos: s.alumnos.map((a) =>
            a.id === alumnoId
              ? // los días congelados se le devuelven: el vencimiento se corre lo mismo
                { ...a, vence: sumarDias(a.vence, dias), congelado: { desde: new Date().toISOString(), hasta: sumarDias(new Date(), dias - 1), motivo } }
              : a,
          ),
        })),
      descongelar: (alumnoId) =>
        commit((s) => ({
          ...s,
          alumnos: s.alumnos.map((a) => {
            if (a.id !== alumnoId || !a.congelado) return a
            // vuelve antes: se descuentan los días que no usó
            const sobran = Math.max(0, Math.round((new Date(a.congelado.hasta).getTime() - Date.now()) / 86_400_000))
            return { ...a, vence: sumarDias(a.vence, -sobran), congelado: undefined }
          }),
        })),
      darDeBaja: (alumnoId, motivo) => {
        const constancia = `BAJA-${String(Math.floor(1000 + Math.random() * 8999))}`
        commit((s) => ({
          ...s,
          alumnos: s.alumnos.map((a) => (a.id === alumnoId ? { ...a, baja: { fecha: new Date().toISOString(), motivo, constancia } } : a)),
        }))
        return constancia
      },
      llegaYape: (de, monto) => {
        const y: YapeEntrante = { id: nuevoId('y'), de, monto, fecha: new Date().toISOString() }
        commit((s) => ({ ...s, yapes: [...s.yapes, y] }))
        return y
      },
      yapeAparte: (yapeId, motivo) => commit((s) => ({ ...s, yapes: s.yapes.map((y) => (y.id === yapeId ? { ...y, aparte: motivo } : y)) })),
      agregarInteresado: (l) => {
        const id = nuevoId('l')
        commit((s) => ({ ...s, interesados: [{ ...l, id, creado: new Date().toISOString(), etapa: l.etapa ?? 'pregunto' }, ...s.interesados] }))
        return id
      },
      moverInteresado: (id, cambio) => commit((s) => ({ ...s, interesados: s.interesados.map((l) => (l.id === id ? { ...l, ...cambio } : l)) })),
      recibirMercaderia: (productoId, cantidad) =>
        commit((s) => ({ ...s, productos: s.productos.map((p) => (p.id === productoId ? { ...p, stock: p.stock + cantidad } : p)) })),
      agregarGasto: (descripcion, monto) =>
        commit((s) => ({ ...s, movimientos: [...s.movimientos, { id: nuevoId('m'), fecha: new Date().toISOString(), tipo: 'gasto', descripcion, monto }] })),
      cerrarCaja: (contado) =>
        commit((s) => {
          const esperado = esperadoEnCaja(s)
          return { ...s, cierres: [...s.cierres, { id: nuevoId('ci'), fecha: new Date().toISOString(), esperado, contado }], caja: null }
        }),
      abrirCaja: (fondo) => commit((s) => ({ ...s, caja: { abiertaDesde: new Date().toISOString(), fondo } })),
      registrarMensaje: (m) => commit((s) => ({ ...s, mensajes: [...s.mensajes, { ...m, id: nuevoId('ms'), fecha: new Date().toISOString() }] })),
      alternarReserva: (alumnoId, dia, horaClase) =>
        commit((s) => {
          const ya = s.reservas.some((r) => r.alumnoId === alumnoId && r.dia === dia && r.hora === horaClase)
          return {
            ...s,
            reservas: ya
              ? s.reservas.filter((r) => !(r.alumnoId === alumnoId && r.dia === dia && r.hora === horaClase))
              : [...s.reservas, { alumnoId, dia, hora: horaClase }],
          }
        }),
      chatEntrante: (p, texto) => {
        const id = nuevoId('ch')
        const lid = nuevoId('l')
        const ahoraIso = new Date().toISOString()
        commit((s) => ({
          ...s,
          interesados: [{ id: lid, nombre: p.nombre, celular: p.celular, origen: p.origen, disciplina: disciplinaDe(texto) ?? 'Por definir', etapa: 'pregunto', creado: ahoraIso }, ...s.interesados],
          chats: [
            {
              id,
              ...p,
              interesadoId: lid,
              disciplina: disciplinaDe(texto),
              mensajes: [mensaje('cliente', texto, new Date())],
              estado: s.iaContesta ? 'ia' : 'te_espera',
              motivo: s.iaContesta ? undefined : 'La IA está apagada',
            },
            ...s.chats,
          ],
        }))
        return id
      },
      chatCliente: (id, texto) => commit((s) => ({ ...s, chats: s.chats.map((c) => (c.id === id ? { ...c, mensajes: [...c.mensajes, mensaje('cliente', texto, new Date())] } : c)) })),
      chatResponderIA: (id) =>
        commit((s) => {
          const c = s.chats.find((x) => x.id === id)
          const ultimo = c ? [...c.mensajes].reverse().find((m) => m.de === 'cliente') : undefined
          if (!c || !ultimo || c.estado === 'atendido' || !s.iaContesta) return s
          const cuando = new Date()
          const nuevo = conRespuesta(c, responder(c, ultimo.texto, cuando), cuando)
          const agendo = nuevo.prueba && nuevo.prueba !== c.prueba
          return {
            ...s,
            chats: s.chats.map((x) => (x.id === id ? nuevo : x)),
            interesados: s.interesados.map((l) =>
              l.id === c.interesadoId
                ? { ...l, disciplina: nuevo.disciplina ?? l.disciplina, contactado: l.contactado ?? cuando.toISOString(), ...(agendo ? { prueba: nuevo.prueba, etapa: 'agendo' as const } : {}) }
                : l,
            ),
          }
        }),
      chatEquipo: (id, texto) =>
        commit((s) => {
          const c = s.chats.find((x) => x.id === id)
          return {
            ...s,
            chats: s.chats.map((x) => (x.id === id ? { ...x, estado: 'atendido' as const, mensajes: [...x.mensajes, mensaje('equipo', texto, new Date())] } : x)),
            interesados: s.interesados.map((l) => (l.id === c?.interesadoId ? { ...l, contactado: l.contactado ?? new Date().toISOString() } : l)),
          }
        }),
      chatDevolverIA: (id) => commit((s) => ({ ...s, chats: s.chats.map((c) => (c.id === id ? { ...c, estado: 'ia' as const, motivo: undefined } : c)) })),
      setIaContesta: (v) => commit((s) => ({ ...s, iaContesta: v })),
      setVozYape: (v) => commit((s) => ({ ...s, vozYape: v })),
      setAutomatico: (t, v) => commit((s) => ({ ...s, automaticos: { ...s.automaticos, [t]: v } })),
      reiniciar: () => {
        try {
          localStorage.removeItem(CLAVE)
        } catch {
          /* nada */
        }
        commit(() => sembrar())
      },
    }),
    [e, ahora, cobrar, commit],
  )

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useDemo() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useDemo debe usarse dentro de DemoStoreProvider')
  return c
}

/** Cobros de la caja abierta (desde que se abrió). */
export function cobrosDeLaCaja(s: EstadoDemo): Cobro[] {
  if (!s.caja) return []
  return s.cobros.filter((c) => c.fecha >= s.caja!.abiertaDesde)
}

/** Lo que debería haber por medio: el efectivo arranca con el fondo y le restan los gastos. */
export function esperadoEnCaja(s: EstadoDemo): Record<Medio, number> {
  const r = Object.fromEntries(MEDIOS.map((m) => [m, 0])) as Record<Medio, number>
  if (!s.caja) return r
  r.EFECTIVO = s.caja.fondo
  for (const c of cobrosDeLaCaja(s)) r[c.medio] += c.total
  for (const m of s.movimientos) if (m.fecha >= s.caja.abiertaDesde) r.EFECTIVO += m.tipo === 'gasto' ? -m.monto : m.monto
  for (const k of MEDIOS) r[k] = Math.round(r[k] * 100) / 100
  return r
}
