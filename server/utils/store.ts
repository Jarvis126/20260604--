import type { ApiErrorResponse, ApiSuccessResponse } from '~/types/api'

/**
 * 阶段 4B 数据底座：基于 Nitro 内置 unstorage（fs 驱动）的轻量集合存储。
 * 集合以 key 前缀区分：leads: / events: / feedback: / diagnosis:
 * 无第三方依赖，服务端持久化、跨设备共享。
 */
const useDb = () => useStorage('db')

export const COLLECTION = {
  leads: 'leads',
  events: 'events',
  feedback: 'feedback',
  diagnosis: 'diagnosis',
} as const

export const genId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

const docKey = (collection: string, id: string) => `${collection}:${id}`

export async function listDocs<T>(collection: string): Promise<T[]> {
  const db = useDb()
  const keys = await db.getKeys(`${collection}:`)
  if (!keys.length) return []
  const items = await Promise.all(keys.map((key) => db.getItem<T>(key)))
  return items.filter((item): item is T => Boolean(item))
}

export async function getDoc<T>(collection: string, id: string): Promise<T | null> {
  return (await useDb().getItem<T>(docKey(collection, id))) ?? null
}

export async function setDoc<T>(collection: string, id: string, value: T): Promise<T> {
  await useDb().setItem(docKey(collection, id), value as unknown as string)
  return value
}

export async function removeDoc(collection: string, id: string): Promise<void> {
  await useDb().removeItem(docKey(collection, id))
}

export async function clearCollection(collection: string): Promise<void> {
  const db = useDb()
  const keys = await db.getKeys(`${collection}:`)
  await Promise.all(keys.map((key) => db.removeItem(key)))
}

export const ok = <T>(data: T, message = 'ok'): ApiSuccessResponse<T> => ({
  success: true,
  data,
  message,
})

export const fail = (code: string, message: string, details?: unknown): ApiErrorResponse => ({
  success: false,
  error: { code, message, details },
})
