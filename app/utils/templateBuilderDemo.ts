import type { BookModel, CharacterModel, SentenceModel } from '@/types/bookModel'

/**
 * A made-up dialogue for the constructor preview: a rock opera in seven parts
 * about three friends building a rocket out of junk to leave their planet.
 * It shows every element a template styles: narration, both sides, long texts,
 * author remarks, grouped replies and characters without an avatar.
 *
 * The texts live in i18n/locales under `template_builder.demo`;
 * this file only turns them into a book model the templates understand.
 */

/** Odd ids go to the right side in the templates, even ones to the left */
const SPEAKER_IDS = {
  kraiolla: 2,
  spatifablax: 1,
  jenny: 4
} as const

export type TemplateBuilderDemoSpeaker = keyof typeof SPEAKER_IDS

export interface TemplateBuilderDemoLine {
  /** No speaker means a narration line */
  speaker?: TemplateBuilderDemoSpeaker
  text: string
  remark?: string
}

export interface TemplateBuilderDemoScript {
  title: string
  names: Record<TemplateBuilderDemoSpeaker, string>
  lines: TemplateBuilderDemoLine[]
}

type DemoSentence = SentenceModel & { author_text?: string }

const isSpeaker = (value: unknown): value is TemplateBuilderDemoSpeaker =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(SPEAKER_IDS, value)

export const buildTemplateBuilderDemoBook = (script: TemplateBuilderDemoScript): BookModel => {
  const characters: CharacterModel[] = (Object.keys(SPEAKER_IDS) as TemplateBuilderDemoSpeaker[])
    .map((speaker) => {
      const name = script.names[speaker] || speaker
      return { id: SPEAKER_IDS[speaker], name, names: [name], avatar: null, full_name: name }
    })

  const lines: DemoSentence[] = script.lines
    .filter(line => line.text)
    .map((line, index) => {
      const line_number = index + 1

      if (!isSpeaker(line.speaker)) {
        return { content: line.text, parts: [], is_dialogue: false, line_number, characters: [], author_id: null }
      }

      return {
        content: line.text,
        parts: [line.text],
        is_dialogue: true,
        line_number,
        characters: [],
        author_id: SPEAKER_IDS[line.speaker],
        ...(line.remark ? { author_text: line.remark } : {})
      }
    })

  return { name: script.title, lines, characters }
}
