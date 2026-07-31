import { useState, useRef, useEffect } from 'react'
import { FiCamera, FiUpload, FiRefreshCw } from 'react-icons/fi'
import Modal from './Modal'
import Button from './Button'
import * as attendanceService from '../services/attendanceService'
import { descriptorFromImage } from '../services/faceRecognition'

export default function FaceEnrollment({ student, onClose, onSaved }) {
  const [mode, setMode] = useState('upload') // 'upload' | 'webcam'
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [consent, setConsent] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const videoRef = useRef(null)
  const streamRef = useRef(null)

  useEffect(() => {
    if (mode === 'webcam' && student) {
      let mounted = true
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
        .then(stream => {
          if (!mounted) {
            stream.getTracks().forEach(track => track.stop())
            return
          }
          streamRef.current = stream
          if (videoRef.current) {
            videoRef.current.srcObject = stream
            videoRef.current.play()
          }
        })
        .catch(err => {
          setError('Could not access camera. Please check permissions or switch to file upload.')
        })
      return () => {
        mounted = false
        streamRef.current?.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
    }
  }, [mode, student])

  const captureWebcamPhoto = () => {
    if (!videoRef.current) return
    const canvas = document.createElement('canvas')
    canvas.width = videoRef.current.videoWidth || 640
    canvas.height = videoRef.current.videoHeight || 480
    const ctx = canvas.getContext('2d')
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(blob => {
      if (blob) {
        const fileFromBlob = new File([blob], `enrollment_${student.roll_number}.jpg`, { type: 'image/jpeg' })
        setFile(fileFromBlob)
        setPreviewUrl(URL.createObjectURL(blob))
        setMode('upload')
      }
    }, 'image/jpeg', 0.95)
  }

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] || null
    setFile(selected)
    if (selected) {
      setPreviewUrl(URL.createObjectURL(selected))
    } else {
      setPreviewUrl('')
    }
  }

  const enroll = async () => {
    if (!file || !consent) {
      setError('Provide a photo (via upload or webcam snapshot) and confirm student consent.')
      return
    }

    setSaving(true)
    setError('')
    try {
      const descriptor = await descriptorFromImage(file)
      await attendanceService.enrollFaceProfile(student.id, { descriptor, consent: true })
      onSaved()
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not enroll this face profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={Boolean(student)} onClose={onClose} title="Enroll Face Profile">
      <div className="space-y-4">
        <p className="text-sm text-ink-soft">
          Enroll a clear front-facing face profile for <span className="font-medium text-ink">{student?.user_details?.name || student?.roll_number}</span>.
        </p>

        {/* Mode Selector */}
        <div className="flex rounded-lg border border-border p-1 bg-cream-soft">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 ${
              mode === 'upload' ? 'bg-surface text-ink shadow-sm' : 'text-ink-soft hover:text-ink'
            }`}
          >
            <FiUpload size={14} /> Upload Photo
          </button>
          <button
            type="button"
            onClick={() => setMode('webcam')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 ${
              mode === 'webcam' ? 'bg-surface text-ink shadow-sm' : 'text-ink-soft hover:text-ink'
            }`}
          >
            <FiCamera size={14} /> Live Webcam Capture
          </button>
        </div>

        {mode === 'upload' ? (
          <div className="space-y-3">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="block w-full text-sm text-ink-soft file:mr-4 file:rounded-lg file:border-0 file:bg-cream-soft file:px-3 file:py-2 file:text-sm file:font-medium file:text-ink hover:file:bg-border"
            />
            {previewUrl && (
              <div className="relative w-36 h-36 mx-auto rounded-xl overflow-hidden border border-border shadow-sm">
                <img src={previewUrl} alt="Enrollment Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3 text-center">
            <div className="relative aspect-video max-w-sm mx-auto rounded-xl overflow-hidden bg-black/80 border border-border">
              <video ref={videoRef} muted playsInline className="w-full h-full object-cover" />
            </div>
            <Button type="button" variant="outline" size="sm" onClick={captureWebcamPhoto}>
              <FiCamera size={14} /> Capture Snapshot
            </Button>
          </div>
        )}

        <label className="flex gap-2 text-sm text-ink-soft items-start pt-1">
          <input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} className="mt-1" />
          <span>I confirm that this student (or their authorised guardian) has consented to face-based attendance enrollment.</span>
        </label>

        {error && <p role="alert" className="text-sm text-danger font-medium">{error}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={enroll} disabled={saving || !file}>
            <FiCamera size={16} /> {saving ? 'Extracting YOLOv8 Features...' : 'Enroll Face Profile'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

