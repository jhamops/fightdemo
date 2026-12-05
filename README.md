# Demo para academias de deportes de contacto

Demo navegable (solo front, sin servidor) de un sistema para academias de MMA, Muay Thai, BJJ y Boxeo.
Es **white-label**: la misma app se viste con la marca de cada academia (Sparta en Huancayo, Bulls FC en Lima).

Todo pasa con datos ficticios de **hoy**: 35 alumnos, pagos de los últimos meses, asistencias, interesados,
tienda y caja. Lo que hagas se guarda en el navegador; «Reiniciar» (botón **Demo**, abajo a la derecha) vuelve a empezar.

## Correrla

```bash
npm install
npm run dev        # http://localhost:5173
npm run build && npm run preview
```

Entrar: en `/login`, «Entrar como administrador» o «Entrar como alumno». El botón **Demo** cambia de academia,
simula Yapes que entran y tiene un recorrido de 5 minutos.

## Qué resuelve (y dónde verlo)

| Problema de la academia | Pantalla |
|---|---|
| «¿Quién me debe?» y cobrar sin perseguir por WhatsApp | **Hoy** · **Mensajes** |
| El Yape llega al celular del dueño y nadie sabe de quién es | Suena y **se dice en voz alta**; propone el alumno y renueva con un toque. Solo si el monto calza con su plan |
| La puerta: ¿está al día?, ¿le quedan clases? | **Check-in** (QR simulado): vencido → cobrar y marcar, o dejar pasar y queda anotado |
| Cuadrar la caja | **Caja del día**: conteo a ciegas, vacío no es cero, tolerancia S/ 0.50 |
| El «¿cuánto cuesta?» que se pierde en el chat | **Interesados**: preguntó → prueba → vino → inscrito, y por qué no siguió |
| Mensajes automáticos con costo real | **Mensajes**: cuáles salen solos, cuántos al mes y cuánto cuestan |
| ¿Gano o pierdo? | **Números**: lo fijo por los días que van, coaches por clase, lo que falta cobrar, clases vacías |
| Congelar por lesión, darse de baja sin pelear (Indecopi) | **Ficha del alumno** |
| El alumno paga solo | App del alumno (`/mi`): carnet QR, «Renovar con Yape», reservar clase |

## Reglas que usa (en `src/data/domain.ts`)

- Gracia de 7 días: si paga con hasta 7 días de atraso, el plan corre desde que venció.
- «Por vencer» = 5 días; «no viene» = 10 días sin venir. Nunca se renueva ni se cobra solo.
- Congelar devuelve los días; la baja deja constancia con número.
- Grados por clases asistidas; el examen se cobra y sube el grado.

Lo simulado: SUNAT (el número de boleta es de mentira), el Yape (botón Demo), el envío automático por WhatsApp
y el QR de la puerta.
