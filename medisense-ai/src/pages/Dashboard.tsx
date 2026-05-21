import { Link } from 'react-router-dom'
import { Activity, FileText, MessageCircle, Heart, Shield, Zap } from 'lucide-react'

const features = [
  {
    to: '/symptom-checker',
    icon: Activity,
    light: 'bg-blue-50',
    text: 'text-blue-600',
    title: 'AI Symptom Checker',
    desc: 'Describe your symptoms and get AI-powered diagnosis, severity assessment, and specialist recommendations.',
  },
  {
    to: '/report-analyzer',
    icon: FileText,
    light: 'bg-green-50',
    text: 'text-green-600',
    title: 'Medical Report Analyzer',
    desc: 'Upload your medical reports or prescriptions. AI explains results in simple language and highlights key findings.',
  },
  {
    to: '/chatbot',
    icon: MessageCircle,
    light: 'bg-purple-50',
    text: 'text-purple-600',
    title: 'AI Health Chatbot',
    desc: 'Ask any health question 24/7. Get personalized advice, medicine info, and wellness tips instantly.',
  },
]

const stats = [
  { icon: Heart, label: 'AI-Powered', value: '3 Features', color: 'text-red-500' },
  { icon: Shield, label: 'Privacy First', value: 'No Data Stored', color: 'text-green-500' },
  { icon: Zap, label: 'Instant Results', value: 'Real-time AI', color: 'text-yellow-500' },
]

export default function Dashboard() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-r from-blue-200 via-indigo-200 to-purple-300 px-4 py-6 sm:py-10">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <Zap size={14} /> Powered by Google Gemini AI
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 leading-tight">
            Your Personal <span className="text-blue-600">AI Health Assistant</span>
          </h1>
          <p className="text-gray-500 text-base sm:text-lg max-w-xl mx-auto">
            Get instant AI-powered health insights, analyze medical reports, and chat with your personal health assistant — anytime, anywhere.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 sm:mb-10">
          {stats.map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm text-center">
              <Icon size={28} className={`${color} mx-auto mb-2`} />
              <p className="font-bold text-gray-800 text-base sm:text-lg">{value}</p>
              <p className="text-gray-500 text-sm">{label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {features.map(({ to, icon: Icon, light, text, title, desc }) => (
            <Link
              key={to}
              to={to}
              className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all group"
            >
              <div className={`${light} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                <Icon size={24} className={text} />
              </div>
              <h2 className="font-bold text-gray-800 text-lg mb-2 group-hover:text-blue-600 transition-colors">
                {title}
              </h2>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              <div className={`mt-4 ${text} text-sm font-medium flex items-center gap-1`}>
                Try now →
              </div>
            </Link>
          ))}
        </div>

        <p className="text-center text-gray-400 text-xs mt-10">
          For informational purposes only. Always consult a qualified medical professional for diagnosis and treatment.
        </p>
      </div>
    </div>
  )
}