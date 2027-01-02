import test from 'node:test'
import {strict as assert} from 'node:assert'
import {loadLibrary, validateExhibits} from '../../content.mjs'
import {readRoute} from '../../src/folio.mjs'

test('reader paths remain stable and every exhibit has a reviewed source', () => {
  const {projects, exhibits} = JSON.parse(loadLibrary())
  assert.equal(exhibits.length, 6)
  assert.equal(projects.length, 7)
  for (const project of projects) assert.equal(readRoute(projects, '#' + project.slug).project.id, project.id)
  for (const bad of [{repo:'unreviewed'}, {repo:exhibits[1].repo}, {setup:'https://outside.example/'},
                     {place:-1}, {command:'<script>'}, {design:''}]) {
    const copy = structuredClone(exhibits)
    Object.assign(copy[0], bad)
    assert.throws(() => validateExhibits(copy))
  }
  assert.throws(() => validateExhibits(exhibits.slice(1)))
})
