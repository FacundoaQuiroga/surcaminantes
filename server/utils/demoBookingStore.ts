import {
  mkdir,
  readFile,
  readdir,
  writeFile,
  rename,
  unlink
} from 'node:fs/promises'

import { createHash, randomBytes } from 'node:crypto'
import { join, basename } from 'node:path'

const root = '/var/lib/sc-booking-demo/sessions'

function bookingPath(
  session: string,
  experienceId: number,
  reservationId?: number
) {
  if (
    !/^[a-f0-9]{64}$/.test(session) ||
    !Number.isSafeInteger(experienceId) ||
    experienceId < 1
  ) {
    throw new Error('Invalid booking session')
  }

  const fingerprint = createHash('sha256')
    .update(session)
    .digest('hex')

  return join(root, `${fingerprint}-${experienceId}${reservationId ? `-${reservationId}` : ''}.json`)
}

export async function saveDemoBooking(
  session: string,
  experienceId: number,
  reservationId: number,
  token: string
) {
  if (
    !Number.isSafeInteger(reservationId) ||
    reservationId < 1 ||
    !/^[a-f0-9]{64}$/.test(token)
  ) {
    throw new Error('Invalid booking access')
  }

  await mkdir(root, {
    recursive: true,
    mode: 0o700
  })

  const path = bookingPath(session, experienceId, reservationId)
  const temp = path + randomBytes(8).toString('hex')

  try {
    await writeFile(temp, JSON.stringify({
      reservationId,
      token,
      savedAt: Date.now()
    }), {
      mode: 0o600,
      flag: 'wx'
    })

    await rename(temp, path)
  } finally {
    await unlink(temp).catch(() => {})
  }
}

export async function readDemoBookings(
  session: string,
  experienceId: number
) {
  const legacy = basename(bookingPath(session, experienceId))
  const prefix = legacy.slice(0, -5)

  let files: string[]

  try {
    files = await readdir(root)
  } catch (error: any) {
    if (error.code === 'ENOENT') return []
    throw error
  }

  const records = new Map<number, {
    reservationId: number
    token: string
    savedAt: number
  }>()

  for (const file of files) {
    if (
      file !== legacy &&
      !(
        file.startsWith(prefix + '-') &&
        /^\d+\.json$/.test(file.slice(prefix.length + 1))
      )
    ) continue

    const path = join(root, file)
    const record = JSON.parse(await readFile(path, 'utf8'))

    if (
      !Number.isSafeInteger(record.reservationId) ||
      !/^[a-f0-9]{64}$/.test(record.token)
    ) {
      throw new Error('Invalid booking record')
    }

    if (Date.now() - record.savedAt > 86400000) {
      await unlink(path)
      continue
    }

    const previous = records.get(record.reservationId)

    if (!previous || previous.savedAt < record.savedAt) {
      records.set(record.reservationId, record)
    }
  }

  return Array.from(records.values())
    .sort((a, b) => b.reservationId - a.reservationId)
}
