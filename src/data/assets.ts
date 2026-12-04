/** Where a file under public/assets is served from (works under the /Fish/ base path). */
export function assetUrl(file: string): string {
  return `${import.meta.env.BASE_URL}assets/${file}`
}
