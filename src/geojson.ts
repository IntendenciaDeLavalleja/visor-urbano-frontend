export function saveGeoJson(file: string, value: unknown) {
  const href = URL.createObjectURL(
    new Blob([JSON.stringify(value)], { type: 'application/geo+json' }),
  )
  const link = document.createElement('a')
  link.href = href
  link.download = file
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(href), 1000)
}
