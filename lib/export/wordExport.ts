import { Document, Packer, Paragraph, HeadingLevel } from 'docx'

import * as Sharing from 'expo-sharing'
import type { Section } from '../api/reponses'
import * as FileSystem from 'expo-file-system/legacy'

export async function exporterReponseWord(
  sections: Section[],
  aoIntitule: string,
  aoReference: string
) {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ text: aoIntitule, heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ text: aoReference, spacing: { after: 300 } }),
          ...sections.flatMap(s => [
            new Paragraph({
              text: s.titre,
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 300, after: 150 },
            }),
            ...s.contenu.split('\n').map(
              ligne => new Paragraph({ text: ligne, spacing: { after: 100 } })
            ),
          ]),
        ],
      },
    ],
  })

  const base64 = await Packer.toBase64String(doc)

  // Nettoie la référence pour un nom de fichier valide (retire / \ : etc.)
  const refSafe = (aoReference || 'ao').replace(/[\/\\:*?"<>|]/g, '-')
  const fileName = `reponse-${refSafe}.docx`
  const fileUri = FileSystem.documentDirectory + fileName

  await FileSystem.writeAsStringAsync(fileUri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  })

  const disponible = await Sharing.isAvailableAsync()
  if (disponible) {
    await Sharing.shareAsync(fileUri, {
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      dialogTitle: 'Exporter la réponse',
    })
  }

  return fileUri
}