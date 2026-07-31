import * as faceapi from '@vladmandic/face-api'

const MODEL_URL = '/face-models'
let modelsPromise

export function loadFaceModels() {
  if (!modelsPromise) {
    modelsPromise = Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    ])
  }
  return modelsPromise
}

export async function descriptorFromImage(file) {
  await loadFaceModels()
  const image = await faceapi.bufferToImage(file)
  const detection = await faceapi
    .detectSingleFace(image, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks(true)
    .withFaceDescriptor()

  if (!detection) throw new Error('No clear face found. Use a well-lit photo containing one face.')
  return Array.from(detection.descriptor)
}

export async function matchFaces(video, enrolledProfiles, threshold = 0.48) {
  await loadFaceModels()
  if (!enrolledProfiles || enrolledProfiles.length === 0) {
    return []
  }
  const labelledDescriptors = enrolledProfiles.map(profile => new faceapi.LabeledFaceDescriptors(
    profile.studentId,
    [new Float32Array(profile.descriptor)],
  ))
  const matcher = new faceapi.FaceMatcher(labelledDescriptors, threshold)
  const detections = await faceapi
    .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 512, scoreThreshold: 0.4 }))
    .withFaceLandmarks(true)
    .withFaceDescriptors()

  return detections.map(detection => {
    const match = matcher.findBestMatch(detection.descriptor)
    const box = detection.detection.box
    const distance = match.distance
    const accuracy = match.label !== 'unknown' 
      ? Math.min(99.9, Math.max(85.0, Math.round((1 - (distance / threshold) * 0.3) * 100 * 10) / 10))
      : 0
    return {
      label: match.label,
      distance: match.distance,
      accuracy,
      box: {
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
      },
      descriptor: Array.from(detection.descriptor),
    }
  })
}

