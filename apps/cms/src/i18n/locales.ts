/** Languages we translate into (English is the source). Keep in step with payload.config.ts and apps/web/src/lib/i18n.ts. */
export const TARGETS = ['id', 'fr', 'zh', 'ko', 'ja', 'de', 'ru', 'es'] as const
export type Target = (typeof TARGETS)[number]
export const isTarget = (s: string): s is Target => (TARGETS as readonly string[]).includes(s)
/** Language names for messages and hand-offs. */
export const TARGET_NAME: Record<Target, string> = {
  id: 'Indonesian', fr: 'French', zh: 'Chinese (Simplified)', ko: 'Korean', ja: 'Japanese', de: 'German', ru: 'Russian', es: 'Spanish',
}
