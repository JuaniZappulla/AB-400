# Servidor de usuarios y avance

Sirve la web (`../web`) y una API que guarda cuentas y avance en SQL Server. La contraseña de la base queda solo en `.env`, en la máquina que ejecuta esto.

## Probar en tu computadora

1. Instala [Node.js LTS](https://nodejs.org) (20.6 o superior).
2. En esta carpeta, copia `.env.example` como `.env` y completa los datos de la base.
3. Instala las dependencias y prueba la conexión:

```bash
npm install
```

```bash
npm run probar-db
```

4. Crea tu usuario administrador (pide la contraseña sin mostrarla):

```bash
npm run crear-usuario -- tuusuario "Tu Nombre" --admin
```

5. Arranca y abre http://localhost:3000

```bash
npm start
```

Las tablas (todas con prefijo `ab400_`) se crean solas. El usuario de la base necesita permiso para crear tablas la primera vez.

## Subirlo al servidor

1. Copia las carpetas `server/` y `web/`, una al lado de la otra (sin `node_modules`).
2. En el servidor: instala Node.js, crea el `.env` y ejecuta `npm install`.
3. Deja `npm start` funcionando como servicio (en Linux, systemd o pm2; en Windows, un servicio con NSSM o una tarea al iniciar).
4. Publícalo con **HTTPS** detrás de IIS o nginx como proxy inverso hacia el puerto 3000, y pon en `.env`: `COOKIE_SECURE=true` y `TRUST_PROXY=true`.
5. Si solo tú quieres crear cuentas, pon `ALLOW_REGISTRATION=false`.

Si la API y SQL Server están en la misma máquina, usa `DB_SERVER=localhost` y no expongas el puerto de SQL Server a internet.

## Qué se guarda

Usuarios (contraseña con hash scrypt), sesiones, fichas estudiadas, examen en curso, y cada simulacro o práctica terminada con sus aciertos por pregunta. Los administradores ven el resumen en «Avance del equipo».

El puntaje lo calcula el navegador: sirve para seguir el estudio, no como evaluación formal.

En GitHub Pages no hay servidor, así que allí la web funciona sin cuentas y guarda el avance solo en el navegador.
