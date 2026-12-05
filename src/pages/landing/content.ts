import { disciplines } from '../../data/mock'

export const stats = [
  { value: '28', label: 'Alumnos activos' },
  { value: '3,500', label: 'm s. n. m.' },
  { value: '4', label: 'Disciplinas' },
  { value: '0', label: 'Soles la 1ª clase' },
]

export const pathSteps = [
  {
    n: '01',
    title: 'Reserva',
    text: 'Déjanos tu WhatsApp. Te escribimos el mismo día para agendar.',
  },
  {
    n: '02',
    title: 'Entrenas',
    text: 'Primera clase gratis. Guantes si no tienes. Cero teatro, hay plan.',
  },
  {
    n: '03',
    title: 'Te quedas',
    text: 'Eliges un plan. Sin contrato anual. Congelas el mes si viajas.',
  },
]

export const reviews = [
  {
    name: 'Diego Ramírez',
    role: 'Muay Thai · 11 meses',
    text: 'Llegué sin saber golpear. A los cuatro meses pelee amateur en Huancayo. Pecho no suelta una clase sin plan.',
  },
  {
    name: 'Fiorella Quispe',
    role: 'Boxeo · 2 años',
    text: 'Entreno a las 7 AM. El pulmón de altura no es slogan: se nota en el round 3, abajo en el valle no.',
  },
  {
    name: 'Luis Torres',
    role: 'BJJ · 8 meses',
    text: '28 alumnos, no una fábrica. Valeria te nombra el error y lo corrige en el tapiz, no en un discurso.',
  },
]

export const faqs = [
  {
    q: '¿Nunca entrené. Puedo empezar?',
    a: 'Sí. La primera clase es de prueba y es gratis. Empiezas en el grupo de principiantes; nadie te manda a sparring el día uno.',
  },
  {
    q: '¿Qué llevo a la primera clase?',
    a: 'Short, polo y botella de agua. Si no tienes guantes, te prestamos un par. Bucal a partir de la segunda semana si entras a contacto.',
  },
  {
    q: '¿Hay contrato anual?',
    a: 'No. Pagas el mes. Puedes congelar 30 días si viajas. El plan Competidor es el único con sparring de pelea incluido.',
  },
  {
    q: '¿Entreno para pelear o para condición?',
    a: 'Las dos. La clase tiene el mismo método. El equipo de competencia se arma aparte, con visto bueno del coach.',
  },
  {
    q: '¿Aceptan niños?',
    a: 'Desde 12 años, con autorización del padre. Menores de 12: escríbenos y te decimos el grupo que abre ese mes.',
  },
]

export const gallery = [
  { src: '/victory.jpg', alt: 'Omar Pecho, brazo en alto' },
  { src: '/RESILIENCE.jpeg', alt: 'Esquina de combate' },
  { src: disciplines[0].imgDark, alt: 'MMA' },
  { src: disciplines[1].imgDark, alt: 'Muay Thai' },
  { src: disciplines[2].imgDark, alt: 'Boxeo' },
  { src: disciplines[3].imgDark, alt: 'BJJ' },
]

export const planPerks: Record<string, string[]> = {
  p1: ['Todas las disciplinas', 'Horario completo', 'Sin tope de clases'],
  p2: ['12 entradas al mes', 'Cualquier disciplina', 'Válido 30 días'],
  p3: ['8 entradas al mes', 'Para empezar sin saturarte', 'Válido 30 días'],
  p4: ['Ilimitado + sparring', 'Rincón de pelea', 'Seguimiento de coach'],
}
