import { defineMiddleware } from 'astro:middleware';
import { createPb } from './lib/pb.js';

const COOKIE = 'pb_auth';
const PUBLIC_ADMIN_PATHS = new Set(['/admin/login', '/admin/login/']);

/**
 * Protege /admin: lee la sesión de PocketBase desde una cookie httpOnly,
 * la renueva y redirige al login si no hay un editor válido.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  if (pathname !== '/admin' && !pathname.startsWith('/admin/')) {
    const response = await next();
    // En entornos de prueba (NOINDEX=true) ninguna página debe aparecer en buscadores.
    if (process.env.NOINDEX === 'true') {
      try {
        response.headers.set('X-Robots-Tag', 'noindex, nofollow');
      } catch {
        // respuesta inmutable (p. ej. archivos estáticos): no pasa nada
      }
    }
    return response;
  }

  const pb = createPb();
  pb.authStore.loadFromCookie(context.request.headers.get('cookie') ?? '', COOKIE);

  if (pb.authStore.isValid && pb.authStore.record?.collectionName === 'editores') {
    try {
      await pb.collection('editores').authRefresh();
    } catch {
      pb.authStore.clear();
    }
  } else {
    pb.authStore.clear();
  }

  context.locals.pb = pb;
  context.locals.user = pb.authStore.record;

  const isLoginPage = PUBLIC_ADMIN_PATHS.has(pathname);
  if (!context.locals.user && !isLoginPage) {
    return context.redirect('/admin/login');
  }

  const response = await next();

  // Guarda (o borra) la sesión en la cookie.
  const secure = context.url.protocol === 'https:';
  const cookie = pb.authStore.exportToCookie({ httpOnly: true, secure, sameSite: 'Lax', path: '/' }, COOKIE);
  try {
    response.headers.append('Set-Cookie', cookie);
    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  } catch {
    const copy = new Response(response.body, response);
    copy.headers.append('Set-Cookie', cookie);
    copy.headers.set('Cache-Control', 'no-store');
    return copy;
  }
  return response;
});
