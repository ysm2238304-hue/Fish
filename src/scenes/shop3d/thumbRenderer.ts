import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { furnitureById } from '../../data/furniture'
import { applyAnimeToonStyle } from './toonStyle'
import { buildInteractiveMachine3D, isCustomMachineModel } from './interactiveMachines'

const cache = new Map<string, string>()
const inflight = new Map<string, Promise<string>>()
let queue: Promise<void> = Promise.resolve()

interface Rig {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  loader: GLTFLoader
  holder: THREE.Group
}

let rig: Rig | null = null

function getRig(): Rig {
  if (rig) return rig
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(160, 160, false)
  renderer.setPixelRatio(1)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12

  const scene = new THREE.Scene()
  const hemi = new THREE.HemisphereLight(0xeef8ff, 0x6a8ba8, 1.35)
  scene.add(hemi)
  const key = new THREE.DirectionalLight(0xfff6e8, 1.45)
  key.position.set(4, 7, 5)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x9edbff, 0.65)
  rim.position.set(-4, 3, -4)
  scene.add(rim)

  const holder = new THREE.Group()
  scene.add(holder)

  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 100)
  const loader = new GLTFLoader()
  rig = { renderer, scene, camera, loader, holder }
  return rig
}

export function peekFurnitureThumb(id: string): string | undefined {
  return cache.get(id)
}

export function getFurnitureThumb(id: string): Promise<string> {
  const hit = cache.get(id)
  if (hit) return Promise.resolve(hit)
  const pending = inflight.get(id)
  if (pending) return pending

  const def = furnitureById(id)
  if (!def) return Promise.resolve('')

  const url = `${import.meta.env.BASE_URL}assets/models/${def.file}`
  const job = new Promise<string>((resolve) => {
    queue = queue
      .then(async () => {
        if (cache.has(id)) {
          resolve(cache.get(id)!)
          return
        }
        try {
          const r = getRig()
          let model: THREE.Object3D
          if (isCustomMachineModel(id)) {
            model = buildInteractiveMachine3D(THREE, id)
          } else {
            const gltf = await r.loader.loadAsync(url)
            model = gltf.scene
            applyAnimeToonStyle(THREE, model, { outline: true })
          }
          r.holder.clear()
          r.holder.add(model)

          const box = new THREE.Box3().setFromObject(model)
          const size = new THREE.Vector3()
          const center = new THREE.Vector3()
          box.getSize(size)
          box.getCenter(center)
          model.position.sub(center)

          const maxDim = Math.max(size.x, size.y, size.z, 0.25)
          const fovRad = (r.camera.fov * Math.PI) / 180
          const dist = (maxDim / 2 / Math.tan(fovRad / 2)) * 1.48

          r.camera.position.set(dist * 0.68, dist * 0.56, dist * 0.78)
          r.camera.lookAt(0, 0, 0)
          r.camera.updateProjectionMatrix()

          r.renderer.setClearColor(0x000000, 0)
          r.renderer.render(r.scene, r.camera)
          const dataUrl = r.renderer.domElement.toDataURL('image/png')
          r.holder.clear()

          cache.set(id, dataUrl)
          resolve(dataUrl)
        } catch {
          resolve('')
        } finally {
          inflight.delete(id)
        }
      })
      .catch(() => {
        inflight.delete(id)
        resolve('')
      })
  })

  inflight.set(id, job)
  return job
}
