const express = require('express')
const app = express()

// allow the frontend (localhost:5173) to call this server
app.use((_req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Headers', 'Content-Type')
  res.header('Access-Control-Allow-Methods', 'GET, POST')
  next()
})

// after the headers above, so the browser can also read the error for broken JSON
app.use(express.json())

const MAX_ITEMS = 500
const MAX_TEXT_LENGTH = 100
const STATUSES = ['Available', 'Unavailable']

// test data that get resets during server restart
const items = [
  { id: 1, name: "Arduino Kit", category: "Hardware", quantity: 5, status: "Available" },
  { id: 2, name: "Figma License", category: "Software", quantity: 20, status: "Available" },
  { id: 3, name: "Raspberry Pi", category: "Hardware", quantity: 3, status: "Available" },
  { id: 4, name: "Slack License", category: "Software", quantity: 15, status: "Unavailable" },
  { id: 5, name: "Soldering Iron", category: "Hardware", quantity: 2, status: "Available" },
]

// return all items
app.get('/inventory', (req, res) => {
  res.json(items)
})

// anyone can post here, so only accept what the page can display
function findProblem({ name, category, quantity, status }) {
  for (const [field, text] of Object.entries({ name, category })) {
    if (typeof text !== 'string' || !text.trim()) return `${field} is required`
    if (text.trim().length > MAX_TEXT_LENGTH) return `${field} must be ${MAX_TEXT_LENGTH} characters or less`
  }
  if (!Number.isSafeInteger(quantity) || quantity < 0) return 'quantity must be a whole number, 0 or more'
  if (!STATUSES.includes(status)) return `status must be ${STATUSES.join(' or ')}`
  return null
}

// add new item
app.post('/inventory', (req, res) => {
  const body = req.body ?? {}
  const problem = findProblem(body)
  if (problem) return res.status(400).json({ error: problem })
  if (items.length >= MAX_ITEMS) return res.status(409).json({ error: 'the list is full' })

  const newItem = {
    id: items.length + 1,
    name: body.name.trim(),
    category: body.category.trim(),
    quantity: body.quantity,
    status: body.status
  }
  items.push(newItem)
  res.json({ message: 'item added successfully' })
})

// the tests start the app on a port of their own
if (require.main === module) {
  app.listen(3001, () => {
    console.log('running on http://localhost:3001')
  })
}

module.exports = app
