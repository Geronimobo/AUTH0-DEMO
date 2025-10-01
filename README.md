# Auth0 + Express (Demo mínima y estable)

**Objetivo del video (7–10 min):** mostrar login con Auth0, ruta protegida y endpoint de API protegido usando **Express** y el SDK oficial **express-openid-connect**.

## 1) Puesta en marcha (local)

```bash
npm i
cp .env.example .env
# Genera un secreto de 32 bytes
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# pega ese valor en SESSION_SECRET del archivo .env
npm run dev
```

### Variables en `.env`
```
SESSION_SECRET=<32-bytes-hex>
BASE_URL=http://localhost:3000
AUTH0_ISSUER_BASE_URL=https://YOUR-TENANT.us.auth0.com
AUTH0_CLIENT_ID=...
AUTH0_CLIENT_SECRET=...
```

### Config en el Dashboard de Auth0 (Application → Regular Web App)
- **Allowed Callback URLs**: `http://localhost:3000/callback`
- **Allowed Logout URLs**: `http://localhost:3000/`
- **Allowed Web Origins**: `http://localhost:3000`

> Nota: El middleware expone por defecto `/login`, `/logout` y `/callback`.

## 2) 
1. Entrar a `http://localhost:3000` → clic **Login** → Universal Login → volver.
2. Abrir `/profile` (protegida) y mostrar datos del usuario.
3. Abrir `/api/me` (protegida) y ver JSON con el usuario.
4. Cerrar sesión en **/logout** y comprobar que `/api/me` vuelve 401.

## 3) Scripts útiles
- `npm run dev` — arranca el servidor (http://localhost:3000).

## 4) Referencias oficiales
- Express Quickstart: https://auth0.com/docs/quickstart/webapp/express/01-login
- SDK express-openid-connect: https://github.com/auth0/express-openid-connect
- Documentación del SDK: https://auth0.github.io/express-openid-connect/

MIT © 2025
