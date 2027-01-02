// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App'

const json = (body, status = 200) => new Response(JSON.stringify(body), { status })

let onPost
let onGet
let requests

beforeEach(() => {
  requests = []
  onGet = async () => json([{ id: 1, name: 'Arduino Kit', category: 'Hardware', quantity: 5, status: 'Available' }])
  onPost = async () => json({ message: 'item added successfully' })
  vi.stubGlobal('fetch', (url, { method = 'GET' } = {}) => {
    requests.push({ url, method })
    return method === 'POST' ? onPost() : onGet()
  })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const posts = () => requests.filter(r => r.method === 'POST')
const nameField = () => screen.getByPlaceholderText('Name')

async function addItem() {
  render(<App />)
  await screen.findByText('Arduino Kit')
  fireEvent.change(nameField(), { target: { value: 'Desk' } })
  fireEvent.change(screen.getByPlaceholderText('Category'), { target: { value: 'Furniture' } })
  fireEvent.change(screen.getByPlaceholderText('Quantity'), { target: { value: '2' } })
  fireEvent.click(screen.getByRole('button'))
}

test('a saved item clears the form and reloads the list', async () => {
  await addItem()
  await vi.waitFor(() => expect(nameField().value).toBe(''))
  expect(requests.map(r => r.method)).toEqual(['GET', 'POST', 'GET'])
  expect(screen.getByRole('alert').textContent).toBe('')
})

test('a refused item keeps the form and says why', async () => {
  onPost = async () => json({ error: 'the list is full' }, 409)
  await addItem()
  expect(await screen.findByText(/not added: the list is full/)).toBeTruthy()
  expect(nameField().value).toBe('Desk')
})

test('an unreachable server keeps the form and says so', async () => {
  onPost = async () => { throw new TypeError('Failed to fetch') }
  await addItem()
  expect(await screen.findByText(/could not be reached/)).toBeTruthy()
  expect(nameField().value).toBe('Desk')
})

test('a double click adds the item once', async () => {
  let finish
  onPost = () => new Promise(resolve => { finish = () => resolve(json({})) })
  await addItem()
  fireEvent.click(screen.getByRole('button'))
  expect(posts()).toHaveLength(1)
  finish()
  await vi.waitFor(() => expect(screen.getByRole('button').disabled).toBe(false))
})

test('a list that cannot be loaded is not shown as an empty one', async () => {
  onGet = async () => json({}, 500)
  render(<App />)
  expect(await screen.findByText(/Could not load the inventory/)).toBeTruthy()
})

test('development uses the local backend', async () => {
  render(<App />)
  await screen.findByText('Arduino Kit')
  expect(requests[0].url).toBe('http://localhost:3001/inventory')
})
