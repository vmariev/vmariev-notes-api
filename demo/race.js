// Две регистрации одновременно, пользователи — в JSON-файле
import { readFile, writeFile } from 'node:fs/promises'

const file = new URL('users.json', import.meta.url)
await writeFile(file, '[]') // начинаем с пустого списка

async function register(email) {
  const users = JSON.parse(await readFile(file, 'utf8'))
  users.push({ email })
  await writeFile(file, JSON.stringify(users))
}

await Promise.all([
  register('anna@example.com'),
  register('boris@example.com'),
])

console.log(await readFile(file, 'utf8'))
