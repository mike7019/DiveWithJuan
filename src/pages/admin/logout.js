export function POST({ locals, redirect }) {
  locals.pb.authStore.clear();
  return redirect('/admin/login');
}

export function GET({ redirect }) {
  return redirect('/admin');
}
