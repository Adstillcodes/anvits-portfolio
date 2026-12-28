// Tells the page which country the visitor is in, using the header Vercel adds.
// Nothing is stored.
export function GET(request) {
  const country = request.headers.get('x-vercel-ip-country') || '';
  return Response.json({ country }, { headers: { 'cache-control': 'private, no-store' } });
}
