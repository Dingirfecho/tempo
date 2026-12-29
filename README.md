# Tempo

Tableros con carriles, equipos y sprints. Web sin paso de compilación; después, apps de iPhone y Android con el mismo código.

- `apps/web/`: la app. `app.js` (tableros, sprints, Trello, sincronización) y `nube.js` (sesión y llamadas a Supabase).
- `supabase/tempo.sql`: tablas `tempo_` y funciones. Nadie lee ni escribe las tablas directo: todo pasa por las funciones, que miran el rol.
- `pruebas/`: `local.mjs` (sin cuenta) y `nube.mjs` (cuentas, permisos, dos personas a la vez, sin conexión).

## Cómo se sincroniza
Cada cambio manda sólo los campos que tocó, así dos personas pueden editar la misma tarjeta. Cada 10 segundos la app pide lo nuevo de sus equipos. Sin conexión, los cambios esperan en el navegador. Si dos personas cambian el mismo campo, queda el último.

## Probar
Hace falta Postgres, Playwright y el paquete `pg`. Con una base vacía en el puerto 5544:

    psql -h 127.0.0.1 -p 5544 -U postgres -f pruebas/base.sql -f supabase/tempo.sql -f supabase/tempo_adjuntos.sql -f supabase/tempo_voz.sql
    node pruebas/servidor.mjs      # nunca usa el Supabase real
    node pruebas/local.mjs
    node pruebas/nube.mjs

## Mudar a un Supabase propio
Correr `supabase/tempo.sql` allá (quitando la mirada a `uku_` en `tempo_borrar_cuenta`), copiar `auth.users` y las tablas `tempo_`, y cambiar `URL_BASE` y `CLAVE` en `apps/web/nube.js`.

## Voz

El botón «Hablar» deja el micrófono escuchando hasta que se apaga (Web Speech API: Chrome, Edge y Safari). `apps/web/voz.js` convierte la frase en un pedido, sin tocar datos, y `app.js` lo hace. Para sumar una frase, agregala primero en `pruebas/voz.cjs`.

    node pruebas/voz.cjs       # frases
    node pruebas/hablado.mjs   # la app entera, con un micrófono simulado (necesita pruebas/servidor.mjs)

Con cuenta, lo que no es una frase corta lo interpreta Claude: la función `supabase/functions/tempo-voz` recibe la frase y un resumen del tablero, y devuelve acciones que hace la app con los permisos de la persona. Necesita el secreto `ANTHROPIC_API_KEY` y `supabase/tempo_voz.sql` (quién puede usarla y topes de 200 pedidos por persona y 500 en total por día). Sin la llave, quedan las reglas de `voz.js`.

    node pruebas/claude.mjs    # con respuestas de Claude simuladas; no gasta
