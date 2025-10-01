// server.js  —  Auth0 + Express (ESM)
// Requisitos: package.json con "type": "module", express y express-openid-connect instalados.
import 'dotenv/config'
import express from 'express'
import eoc from 'express-openid-connect'
const { auth, requiresAuth } = eoc

// ===== 1) Validar variables mínimas (ayuda a diagnosticar) =====
const REQ_ENVS = [
  'SESSION_SECRET',
  'BASE_URL',
  'AUTH0_ISSUER_BASE_URL',
  'AUTH0_CLIENT_ID',
  'AUTH0_CLIENT_SECRET'
]
for (const k of REQ_ENVS) {
  if (!process.env[k] || String(process.env[k]).trim() === '') {
    console.error(`❌ Falta variable de entorno: ${k}`)
  }
}

// ===== 2) App y configuración de Auth0 =====
const app = express()

const config = {
  authRequired: false,                    // Por defecto, rutas públicas (usa requiresAuth() donde quieras proteger)
  auth0Logout: true,                      // /logout cierra sesión en Auth0 también
  secret: process.env.SESSION_SECRET,     // Firma/cifra la cookie de sesión
  baseURL: process.env.BASE_URL,          // p.ej. http://localhost:3000
  clientID: process.env.AUTH0_CLIENT_ID,
  issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL
}

// *** IMPORTANTE: montar el middleware ANTES de definir rutas ***
app.use(auth(config))

// ===== 3) Home (estado rápido + enlaces) =====
app.get('/', (req, res) => {
  const logged = req.oidc?.isAuthenticated?.() ? true : false
  const u = req.oidc?.user
  res.type('html').send(`
    <!doctype html>
    <html lang="es">
      <head>
        <meta charset="utf-8"/>
        <title>Auth0 + Express Demo</title>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <style>
          body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; margin: 24px; color: #222; }
          h1 { margin-bottom: 6px; }
          .muted { color:#666; }
          ul { line-height: 1.8; }
        </style>
      </head>
      <body>
        <h1>Auth0 + Express Demo</h1>
        <p class="muted">Estado: <b>${logged ? 'Autenticado' : 'Anónimo'}</b></p>
        ${logged && u ? `<p>Hola, <b>${u.name || u.email}</b></p>` : ''}

        <ul>
          ${logged ? `
            <li><a href="/profile">/profile</a> — (vista protegida en HTML)</li>
            <li><a href="/api/me" target="_blank">/api/me</a> — (API protegida: JSON)</li>
            <li><a href="/logout">/logout</a></li>
          ` : `
            <li><a href="/login">/login</a> — Universal Login de Auth0</li>
            <li><a href="/profile">/profile</a> — redirige a login si no hay sesión</li>
            <li><a href="/api/me" target="_blank">/api/me</a> — 401 (no autorizado) si no hay sesión</li>
          `}
        </ul>
      </body>
    </html>
  `)
})

// ===== 4) Vista protegida (HTML, redirige a /login si no hay sesión) =====
app.get('/profile', requiresAuth(), (req, res) => {
  const u = req.oidc.user || {}
  res.type('html').send(`<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8"/>
    <title>Mi perfil</title>
    <meta name="viewport" content="width=device-width,initial-scale=1"/>
    <style>
      body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; margin: 24px; color: #222; }
      header { display:flex; align-items:center; gap:16px; margin-bottom: 24px; }
      img { border-radius: 50%; width: 64px; height:64px; object-fit: cover; }
      table { border-collapse: collapse; min-width: 420px; margin-top: 4px; }
      th, td { border: 1px solid #ddd; padding: 8px 10px; text-align:left; }
      th { background:#f7f7f7; width: 140px; }
      .links { margin-top: 16px; }
      .links a { margin-right: 12px; }
    </style>
  </head>
  <body>
    <header>
      ${u.picture ? `<img src="${u.picture}" alt="avatar">` : ''}
      <div>
        <h1>Hola, ${u.name || u.email || 'usuario'}</h1>
        <div class="links">
          <a href="/">Home</a>
          <a href="/api/me" target="_blank">/api/me (API JSON)</a>
          <a href="/logout">Logout</a>
        </div>
      </div>
    </header>

    <h2>Datos del usuario</h2>
    <table>
      <tr><th>name</th><td>${u.name || ''}</td></tr>
      <tr><th>email</th><td>${u.email || ''}</td></tr>
      <tr><th>sub</th><td>${u.sub || ''}</td></tr>
      <tr><th>nickname</th><td>${u.nickname || ''}</td></tr>
      <tr><th>updated_at</th><td>${u.updated_at || ''}</td></tr>
    </table>
  </body>
</html>`)
})

// ===== 5) API protegida (JSON, NUNCA redirige: fuerza 401 sin sesión) =====
function ensureApiAuth(req, res, next) {
  try {
    if (!req.oidc || !req.oidc.isAuthenticated()) {
      return res.status(401).json({ error: 'unauthorized' })
    }
    next()
  } catch (e) {
    console.error('ensureApiAuth error:', e)
    return res.status(401).json({ error: 'unauthorized' })
  }
}

app.get('/api/me', ensureApiAuth, (req, res) => {
  res.json({ user: req.oidc.user })
})

// ===== 6) Manejador de errores =====
app.use((err, req, res, next) => {
  console.error('🔴 Error:', err)
  res.status(500).send('Internal Server Error')
})

// ===== 7) Arrancar servidor =====
const port = process.env.PORT || 3000
app.listen(port, () => {
  console.log(`✅ Server en ${process.env.BASE_URL || 'http://localhost:3000'} (PORT ${port})`)
})
