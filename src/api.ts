import { useAuthStore } from '@/stores/auth'

const BASE_URL = 'https://pixeldraw.cituljko.pp.ua/api'

export class ApiError extends Error {
  code: string

  constructor(code: string, message: string) {
    super(message)
    this.code = code
  }
}

const messages: Record<string, string> = {
  DUPLICATE_USERNAME: 'Korisničko ime je već zauzeto.',
  BAD_PICTURE_DATA: 'Crtež nije u ispravnom formatu.',
  LOGGED_IN: 'Već ste prijavljeni.',
  INCORRECT_CREDENTIALS: 'Pogrešno korisničko ime ili lozinka.',
  INVALID_DATA: 'Uneti podaci nisu ispravni.',
  NO_SUCH_ENTITY: 'Tražena stavka ne postoji.',
  NOT_YOURS: 'Ovaj crtež nije vaš.',
  NOT_AUTHENTICATED: 'Morate biti prijavljeni.',
  INTERNAL_ERROR: 'Greška na serveru. Pokušajte ponovo.',
}

export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const auth = useAuthStore()

  const headers: Record<string, string> = {}
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  if (auth.token) headers['Authorization'] = `Bearer ${auth.token}`

  let res: Response
  try {
    res = await fetch(BASE_URL + path, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new ApiError('NETWORK', 'Nema veze sa serverom.')
  }

  const data = await res.json().catch(() => null)

  if (!res.ok || (data && data.failed)) {
    const code: string = data?.code ?? 'INTERNAL_ERROR'
    if (code === 'NOT_AUTHENTICATED') auth.logout()
    throw new ApiError(code, messages[code] ?? 'Došlo je do greške.')
  }

  return data as T
}