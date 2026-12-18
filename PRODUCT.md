# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Next.js (App Router) + TypeScript + Tailwind CSS. La demo guarda los datos en el navegador (localStorage) para poder presentarse sin servidor; la versión real usará PostgreSQL (Supabase propuesto).

## Users

- **Socios / administradores (3):** dueños de la administradora. Revisan finanzas, ocupación y el estado de cada departamento desde la computadora de la oficina.
- **Gestión y call center (3 a 4):** capturan reservas, atienden huéspedes y asignan tareas.
- **Limpieza (~10):** hacen la limpieza y la revisión de inventario en cada salida, desde su celular, dentro del departamento.
- **Mantenimiento (3 a 4):** atienden reparaciones y reposiciones, desde el celular.
- **Propietarios:** dueños de los departamentos que la administradora renta. Quieren ver cómo van sus departamentos sin pedirlo por WhatsApp.
- **Huéspedes:** turistas que buscan y reservan en la web pública.

## Product Purpose

Sistema a la medida para una administradora de rentas turísticas en Mazatlán con unos 300 departamentos que hoy opera con Excel, WhatsApp y Word. Centraliza departamentos, reservas, huéspedes, personal, inspecciones, mantenimiento y finanzas. Éxito: que las revisiones de salida dejen de ser el cuello de botella y que cada propietario tenga su estado de cuenta sin trabajo manual.

## Positioning

Hecho para cómo trabaja esta administradora: zonas de Mazatlán (Marina, Cerritos, Malecón, Zona Dorada, Centro Histórico), una hoja de inventario distinta y editable por departamento comparada automáticamente entre entrada y salida, y los tres modelos de comisión que usan las administradoras locales. En español y en pesos, a diferencia de Guesty, Hostaway o Lodgify.

## Operating Context

- Publican en Airbnb y otros portales; cobran por transferencia; tarifas por temporada.
- Cada salida se revisa contra el inventario de entrada para detectar faltantes, roturas o daños.
- Pagan unos $500 MXN por limpieza.
- Entregan cuentas a propietarios por Word o WhatsApp (supuesto, por confirmar).

## Capabilities and Constraints

- Primera versión = demo para vender, con datos de ejemplo, centrada en 4 momentos: inspección de salida, portal del propietario, calendario por zona, web pública.
- Empieza solo con Mazatlán; el modelo de datos soporta varias ciudades.
- Por confirmar: modelo de comisión real, si facturan (CFDI), qué otros portales usan.

## Evidence on Hand

Ninguna todavía: no hay Excel ni hoja de revisión real. Todos los datos de la demo son inventados y deben marcarse como ejemplo.

## Product Principles

1. La tarea primero: cada pantalla responde a un trabajo concreto de un rol concreto.
2. El celular del personal manda: si limpieza no lo puede usar con una mano dentro del depa, no sirve.
3. Cada depa es distinto: hojas, tarifas y comisiones se ajustan por departamento.
4. Transparencia para el propietario: lo que ve el dueño sale de los mismos datos que usa la oficina.
