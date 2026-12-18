# Rentas Mazatlán · Sistema de administración (demo)

Demo del sistema para una administradora de rentas turísticas en Mazatlán: departamentos por zona, hoja de inventario editable por depa, revisión de salida desde el celular comparada contra la entrada, tareas y seguimiento.

Todos los datos son de ejemplo y se guardan en el navegador (localStorage). El botón "Reiniciar datos de ejemplo" los regenera.

## Correr en tu computadora

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

- `/panel`: el día de hoy para la oficina.
- `/departamentos`: lista por zona y ficha de cada depa con su hoja de inventario.
- `/inspecciones`: salidas revisadas y sus diferencias contra la entrada.
- `/m`: la app de limpieza para el celular.
- `/calendario`: reservas de todos los depas por zona y temporada.
- `/propietarios` y `/propietario`: estados de cuenta y el portal de cada dueño.
- `/web`: la página pública con catálogo por zona y reservas.

## Estructura

- `src/lib/tipos.ts`: modelo de datos.
- `src/lib/semilla.ts`: datos de ejemplo.
- `src/lib/store.ts`: estado y acciones (se reemplazará por una base de datos real).
- `PRODUCT.md` y `docs/direccion.md`: contexto de producto y dirección de diseño (skill impeccable).
