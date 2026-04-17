import getUuid from 'uuid-by-string'
import rawProjects from '../../projects.json'

const assetModules = import.meta.glob('../../*.{jpg,jpeg,png,JPG,JPEG,PNG}', {
  eager: true,
  import: 'default',
})

const assetMap = Object.fromEntries(
  Object.entries(assetModules).map(([path, url]) => [path.split('/').pop(), url]),
)

function buildLayout(total) {
  const columns = 5
  const xGap = 2.9
  const yGap = 2.7
  const startX = -((columns - 1) * xGap) / 2
  const startY = 2.9

  return Array.from({ length: total }, (_, index) => {
    const row = Math.floor(index / columns)
    const column = index % columns
    const rowCount = Math.min(columns, total - row * columns)
    const rowOffset = ((rowCount - 1) * xGap) / 2
    const x = startX + column * xGap + (((columns - 1) * xGap) / 2 - rowOffset)
    const y = startY - row * yGap
    const z = row % 2 === 0 ? -0.25 - column * 0.04 : -0.12 - (columns - column) * 0.03

    return [x, y, z]
  })
}

const layout = buildLayout(rawProjects.length)

function resolveAsset(fileName) {
  return assetMap[fileName] ?? ''
}

export const projects = rawProjects.map((project, index) => {
  const units = project.units ?? []
  const totalFlats = units.reduce((sum, unit) => sum + (unit.totalFlats ?? 0), 0)

  return {
    ...project,
    totalFlats,
    sceneId: getUuid(`${project.id}-${project.name}-${project.maharera}`),
    renderUrl: resolveAsset(project.images?.render),
    locationUrl: resolveAsset(project.images?.location),
    position: layout[index] ?? [0, -index * 2.4, -0.5],
  }
})

export const projectsBySceneId = Object.fromEntries(projects.map((project) => [project.sceneId, project]))
