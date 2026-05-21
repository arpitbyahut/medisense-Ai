import { useEffect, useRef, useState } from 'react'
import { Activity, AlertCircle, CheckCircle, Loader2, Mic, MicOff } from 'lucide-react'
import { askGemini } from '../lib/gemini'

interface DiagnosisResult {
  possibleConditions: { name: string; probability: string; description: string }[]
  severity: string
  severityColor: string
  recommendedSpecialist: string
  immediateActions: string[]
  whenToSeekEmergency: string
}

interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
  resultIndex: number
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
  message?: string
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike

export default function SymptomChecker() {
  const [symptoms, setSymptoms] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [result, setResult] = useState<DiagnosisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [voiceError, setVoiceError] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [voiceSupported, setVoiceSupported] = useState(false)
  const [voiceLanguage, setVoiceLanguage] = useState<'hi-IN' | 'en-US'>('hi-IN')

  const timeoutRef = useRef<number | null>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  useEffect(() => {
    const SpeechRecognitionAPI = (
      window as Window & {
        SpeechRecognition?: SpeechRecognitionConstructor
        webkitSpeechRecognition?: SpeechRecognitionConstructor
      }
    ).SpeechRecognition ?? (window as Window & {
      webkitSpeechRecognition?: SpeechRecognitionConstructor
    }).webkitSpeechRecognition

    if (!SpeechRecognitionAPI) return

    setVoiceSupported(true)
    recognitionRef.current = new SpeechRecognitionAPI()
    recognitionRef.current.continuous = false
    recognitionRef.current.interimResults = true
    recognitionRef.current.lang = voiceLanguage

    recognitionRef.current.onresult = event => {
      let transcript = ''
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i]
        if (result.isFinal) transcript += result[0].transcript
      }

      const cleaned = transcript.trim()
      if (cleaned) {
        setSymptoms(prev => `${prev ? `${prev} ` : ''}${cleaned}`.replace(/\s+/g, ' ').trim())
      }
    }

    recognitionRef.current.onerror = event => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceError('Microphone access was denied. Please allow microphone permissions and try again.')
      } else {
        setVoiceError('Voice input stopped unexpectedly. Please try again.')
      }
      setIsListening(false)
    }

    recognitionRef.current.onend = () => {
      setIsListening(false)
    }

    return () => {
  recognitionRef.current?.abort()

  if (timeoutRef.current) {
    clearTimeout(timeoutRef.current)
    timeoutRef.current = null
  }

  recognitionRef.current = null
}
  }, [voiceLanguage])

  const toggleVoiceInput = () => {
  if (!recognitionRef.current) {
    setVoiceError('Voice input is not supported in this browser.')
    return
  }

  setVoiceError('')

  // Stop if already listening
  if (isListening) {
    recognitionRef.current.stop()

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }

    setIsListening(false)
    return
  }

  try {
    recognitionRef.current.lang = voiceLanguage
    recognitionRef.current.start()
    setIsListening(true)

    // Stop automatically after 30 seconds
    timeoutRef.current = window.setTimeout(() => {
      recognitionRef.current?.stop()
      setIsListening(false)
      timeoutRef.current = null
    }, 30000)
  } catch {
    setVoiceError('Could not start voice input. Please try again.')
    setIsListening(false)
  }
}
  const analyze = async () => {
    if (!symptoms.trim()) return

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const prompt = `You are a medical AI assistant. Analyze the following symptoms and provide a structured assessment.
      if sentence in Hindi language reply in Hindi Language.

Patient Info:
- Age: ${age || 'Not specified'}
- Gender: ${gender || 'Not specified'}
- Symptoms: ${symptoms}

Return ONLY valid JSON in this exact format:
{
  "possibleConditions": [
    { "name": "Condition name", "probability": "High/Medium/Low", "description": "Brief description" },
    { "name": "Condition name", "probability": "High/Medium/Low", "description": "Brief description" },
    { "name": "Condition name", "probability": "High/Medium/Low", "description": "Brief description" }
  ],
  "severity": "Mild / Moderate / Severe",
  "severityColor": "green / yellow / red",
  "recommendedSpecialist": "Type of doctor to consult",
  "immediateActions": ["Action 1", "Action 2", "Action 3"],
  "whenToSeekEmergency": "Brief description of emergency warning signs"
}`

      const text = await askGemini(prompt)
      const cleaned = text
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/g, '')
        .trim()

      const parsed = JSON.parse(cleaned)
      setResult(parsed)
    } catch {
      setError('Could not analyze symptoms. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const severityBg: Record<string, string> = {
    green: 'bg-green-50 border-green-200 text-green-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    red: 'bg-red-50 border-red-200 text-red-700',
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-r from-blue-200 via-indigo-200 to-purple-300 px-4 py-6 sm:py-10">
      <div className="w-full max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-blue-50 p-2 rounded-xl">
            <Activity size={22} className="text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">AI Symptom Checker</h1>
        </div>

        <p className="text-gray-500 mb-8 ml-1">
          Describe your symptoms and get an AI-powered health assessment.
        </p>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age (optional)</label>
              <input
                type="number"
                value={age}
                onChange={e => setAge(e.target.value)}
                placeholder="e.g. 25"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender (optional)</label>
              <select
                value={gender}
                onChange={e => setGender(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="mb-2">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-1">
              <label className="block text-sm font-medium text-gray-700">Describe your symptoms *</label>

              <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                <select
                  value={voiceLanguage}
                  onChange={e => setVoiceLanguage(e.target.value as 'hi-IN' | 'en-US')}
                  disabled={isListening}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-100 disabled:text-gray-400"
                  aria-label="Voice language"
                >
                  <option value="hi-IN">Hindi</option>
                  <option value="en-US">English</option>
                </select>

                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  disabled={!voiceSupported}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    !voiceSupported
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : isListening
                        ? 'bg-red-50 text-red-600 hover:bg-red-100'
                        : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                  }`}
                  aria-pressed={isListening}
                  aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                >
                  {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                  {isListening ? 'Listening (30s)' : 'Voice input'}
                </button>
              </div>
            </div>

            <textarea
              value={symptoms}
              onChange={e => setSymptoms(e.target.value)}
              rows={4}
              placeholder="e.g. I have been experiencing a headache for 2 days, along with mild fever and fatigue..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />

            <p className="mt-2 text-xs text-gray-500">
              {voiceSupported
                ? isListening
                  ? 'Listening... speak clearly and your words will be added to the box.'
                  : 'Tip: Use the microphone to dictate symptoms, then edit the text if needed.'
                : 'Voice input is not available in this browser. Chrome or Edge usually works best.'}
            </p>
          </div>

          {voiceError && <p className="mb-4 text-sm text-red-600">{voiceError}</p>}

          <button
            onClick={analyze}
            disabled={!symptoms.trim() || loading}
            className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Analyzing...
              </>
            ) : (
              <>
                <Activity size={18} /> Analyze Symptoms
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm flex items-center gap-2 mb-6">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {result && (
          <div className="space-y-4">
            <div className={`border rounded-2xl p-4 flex items-center gap-3 ${severityBg[result.severityColor] || severityBg.green}`}>
              <AlertCircle size={20} />
              <div>
                <p className="font-semibold">Severity: {result.severity}</p>
                <p className="text-sm opacity-80">
                  Consult a <strong>{result.recommendedSpecialist}</strong>
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h2 className="font-bold text-gray-800 mb-4">Possible Conditions</h2>
              <div className="space-y-3">
                {result.possibleConditions.map((c, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <div
                      className={`text-xs font-bold px-2 py-0.5 rounded-full mt-0.5 ${
                        c.probability === 'High'
                          ? 'bg-red-100 text-red-600'
                          : c.probability === 'Medium'
                            ? 'bg-yellow-100 text-yellow-600'
                            : 'bg-green-100 text-green-600'
                      }`}
                    >
                      {c.probability}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{c.name}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{c.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h2 className="font-bold text-gray-800 mb-3">Recommended Actions</h2>
              <ul className="space-y-2">
                {result.immediateActions.map((a, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle size={16} className="text-green-500 mt-0.5 shrink-0" /> {a}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-red-50 border border-red-100 rounded-2xl p-4">
              <p className="text-sm font-semibold text-red-700 mb-1">When to seek emergency care:</p>
              <p className="text-sm text-red-600">{result.whenToSeekEmergency}</p>
            </div>

            <p className="text-xs text-gray-400 text-center">This is not a medical diagnosis. Please consult a doctor.</p>
          </div>
        )}
      </div>
    </div>
  )
}