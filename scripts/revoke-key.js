// npm run revoke -- writer
import { db } from '../src/db.js'

const [name] = process.argv.slice(2)
if (!name) {
  console.error('Использование: npm run revoke -- <имя>')
  process.exit(1)
}

const remove = db.prepare('DELETE FROM api_keys WHERE name = ?')
const { changes } = remove.run(name)
console.log(`Отозвано ключей: ${changes}`)
