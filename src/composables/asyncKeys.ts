import type { RefOrRaw } from '~/interfaces/utils'

export const asyncKeyEqual = (userKey: string, nuxtKey: string): boolean => {
  return userKey === nuxtKey
}

export const asyncKeyStartWith = (userKey: string, nuxtKey: string): boolean => {
  return nuxtKey.startsWith(userKey)
}

/**
 * refresh all matching user keys
 *
 * @function
 * @name findedAsyncKeys
 * @kind variable
 * @param {string[]} keys
 * @param {(userKey: string, nuxtKey: string) => boolean} finded?
 * @returns {string[]}
 * @exports
 */
export const findedAsyncKeys = (
  keys: string[],
  finded: (userKey: string, nuxtKey: string) => boolean = asyncKeyStartWith
): string[] => {
  const nuxt = useNuxtApp()

  const nuxtKeys = Object.keys(nuxt.payload.data)

  const findedKeys = new Set<string>()

  keys.forEach((userKey) => {
    nuxtKeys.forEach((nuxtKey) => {
      if (finded(userKey, nuxtKey)) {
        findedKeys.add(nuxtKey)
      }
    })
  })

  return [...findedKeys]
}

export const useNuxtDataKeys = <Result = { [key: string]: any }>(
  keys: RefOrRaw<{ [key in keyof Result]: string }>
) => {
  return computed(() => {
    const results = Object.fromEntries(
      Object.keys(unref(keys)).map((k) => [k, undefined])
    ) as Result

    Object.entries(unref(keys)).forEach(([output, key]: [string, string]) => {
      const keys = findedAsyncKeys([unref(key)])
      if (keys.length) {
        const { data } = useNuxtData(keys.at(-1))
        results[output] = unref(data)
      }
    })

    return results
  })
}

export const useNuxtDataKey = <DataT = any>(key: RefOrRaw<string>) => {
  return computed(() => {
    return useNuxtDataKeys<{ base: DataT }>({ base: unref(key) }).value.base
  })
}
