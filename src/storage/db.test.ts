import { expect, test } from 'vitest'
import { migrateCollectionV1, migrateDesignV1 } from './db.ts'

test('a v1 design becomes a front-pose design with one Lines layer', () => {
  const image = new Blob(['png'])
  const d = migrateDesignV1({ id: 'a', name: 'Dress', image, fabric: 'silk', createdAt: 5 })
  expect(d.poseId).toBe('front')
  expect(d.layers).toHaveLength(1)
  expect(d.layers[0]).toMatchObject({ name: 'Lines', visible: true, opacity: 1, image })
  expect(d.thumbnail).toBe(image)
  expect(d).toMatchObject({ palette: [], fabric: 'silk', createdAt: 5, updatedAt: 5 })
})

test('a v1 collection gains empty palette, mood images and fabrics', () => {
  expect(migrateCollectionV1({ id: 'c', name: 'S', designIds: ['a'] }))
    .toEqual({ id: 'c', name: 'S', designIds: ['a'], palette: [], moodImages: [], fabrics: [] })
})
