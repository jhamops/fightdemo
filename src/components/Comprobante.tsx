import { Printer } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useDemo } from '../context/DemoStore'
import { fechaLarga, hora, planDe, primerNombre, soles2, type Cobro } from '../data/domain'
import { BotonWhatsApp, Button, Modal, NotaDemo } from './ui'

/** El papel: lo mismo que sale en la ticketera y lo que recibe el alumno. */
export function Ticket({ cobro }: { cobro: Cobro }) {
  const { academy } = useApp()
  const esBoleta = cobro.tipo === 'BOLETA'
  return (
    <div className="mx-auto w-full max-w-[320px] border border-dashed border-border bg-white p-4 font-mono text-[13px] leading-snug text-black">
      <div className="text-center">
        <div className="font-bold uppercase">{academy.name}</div>
        <div>RUC 20612345678 (demo)</div>
        <div>{academy.landing.address}</div>
        <div className="mt-2 font-bold">{esBoleta ? 'BOLETA DE VENTA ELECTRÓNICA' : 'NOTA DE VENTA'}</div>
        <div className="font-bold">{cobro.numero}</div>
      </div>
      <div className="mt-2 border-t border-dashed border-black/40 pt-2">
        <div>
          Fecha: {new Date(cobro.fecha).toLocaleDateString('es-PE')} {hora(cobro.fecha)}
        </div>
        <div>Cliente: {cobro.cliente}</div>
        {cobro.dni && <div>DNI: {cobro.dni}</div>}
      </div>
      <div className="mt-2 border-t border-dashed border-black/40 pt-2">
        {cobro.lineas.map((l, i) => (
          <div key={i} className="flex justify-between gap-2">
            <span>
              {l.cantidad > 1 ? `${l.cantidad} x ` : ''}
              {l.descripcion}
            </span>
            <span className="shrink-0">{soles2(l.precio * l.cantidad)}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between border-t border-dashed border-black/40 pt-2 text-[15px] font-bold">
        <span>TOTAL</span>
        <span>{soles2(cobro.total)}</span>
      </div>
      <div>Pagó con: {cobro.medio}</div>
      {cobro.venceNuevo && <div className="mt-2 font-bold">Tu plan vence: {fechaLarga(cobro.venceNuevo)}</div>}
      <div className="mt-3 text-center text-[11px]">
        {esBoleta ? 'Representación impresa de la boleta electrónica.' : 'Comprobante interno, no es boleta.'}
        <br />¡Gracias por entrenar con nosotros!
      </div>
    </div>
  )
}

export function textoDelComprobante(cobro: Cobro, academia: string): string {
  const n = primerNombre(cobro.cliente)
  const plan = cobro.lineas.find((l) => l.tipo === 'plan')
  const partes = [
    `Hola ${n}, gracias por tu pago de ${soles2(cobro.total)} en ${academia} 🙌`,
    plan && cobro.venceNuevo ? `Tu plan ${planDe(plan.refId).nombre} ahora vence el ${fechaLarga(cobro.venceNuevo)}.` : null,
    `${cobro.tipo === 'BOLETA' ? 'Boleta' : 'Nota de venta'} ${cobro.numero} (te la adjuntamos en PDF).`,
  ]
  return partes.filter(Boolean).join(' ')
}

/** Después de cobrar: el comprobante, para imprimir o mandar por WhatsApp. */
export function ComprobanteModal({ cobro, onClose }: { cobro: Cobro | null; onClose: () => void }) {
  const { academy } = useApp()
  const { e, registrarMensaje } = useDemo()
  if (!cobro) return null
  const alumno = cobro.alumnoId ? e.alumnos.find((a) => a.id === cobro.alumnoId) : undefined
  const celular = alumno ? (alumno.apoderado?.celular ?? alumno.celular) : ''
  const yaMandado = e.mensajes.some((m) => m.clave === `comprobante:${cobro.id}`)
  return (
    <Modal open onClose={onClose} title={`Cobrado · ${cobro.numero}`}>
      <div className="space-y-4">
        <Ticket cobro={cobro} />
        <div className="grid gap-2 sm:grid-cols-2">
          {celular ? (
            <BotonWhatsApp
              grande
              celular={celular}
              label={yaMandado ? 'Mandar otra vez' : 'Mandar por WhatsApp'}
              texto={textoDelComprobante(cobro, academy.name)}
              onEnviado={() => registrarMensaje({ clave: `comprobante:${cobro.id}`, tipo: 'comprobante', para: alumno!.id, texto: cobro.numero })}
            />
          ) : (
            <div className="flex items-center text-sm text-muted">Venta sin alumno: no hay a quién mandarla.</div>
          )}
          <Button variant="outline" className="min-h-12" onClick={() => window.print()}>
            <Printer size={17} /> Imprimir
          </Button>
        </div>
        <Button className="min-h-12 w-full" onClick={onClose}>
          Listo
        </Button>
        <NotaDemo>
          En el sistema real la boleta sale a SUNAT y el PDF (hoja A4) se adjunta en el chat, como ya hace ILLAK en las tiendas.
        </NotaDemo>
      </div>
    </Modal>
  )
}
