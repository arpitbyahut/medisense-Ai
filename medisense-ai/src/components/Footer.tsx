// src/components/Footer.tsx

import { Link } from 'react-router-dom'
import { Activity, HeartPulse } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-10">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 text-blue-600 font-bold text-xl mb-3">
              <Activity size={24} />
              MediSense AI
            </div>

            <p className="text-sm text-gray-500 leading-relaxed">
              AI-powered healthcare assistant for symptom analysis,
              report understanding, and health guidance.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-3">
              Quick Links
            </h3>

            <div className="flex flex-col gap-2 text-sm">
              <Link
                to="/"
                className="text-gray-500 hover:text-blue-600 transition-colors"
              >
                Dashboard
              </Link>

              <Link
                to="/symptom-checker"
                className="text-gray-500 hover:text-blue-600 transition-colors"
              >
                Symptom Checker
              </Link>

              <Link
                to="/report-analyzer"
                className="text-gray-500 hover:text-blue-600 transition-colors"
              >
                Report Analyzer
              </Link>

              <Link
                to="/chatbot"
                className="text-gray-500 hover:text-blue-600 transition-colors"
              >
                AI Chatbot
              </Link>
            </div>
          </div>

          {/* Disclaimer */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <HeartPulse size={18} className="text-red-500" />
              <h3 className="font-semibold text-gray-800">
                Medical Disclaimer
              </h3>
            </div>

            <p className="text-sm text-gray-500 leading-relaxed">
              MediSense AI provides informational assistance only and
              should not replace professional medical advice,
              diagnosis, or treatment.
            </p>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-100 mt-8 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-400 text-center sm:text-left">
            © 2026 MediSense AI. All rights reserved.
          </p>

          <p className="text-xs text-gray-400 text-center sm:text-right">
            Built with AI for smarter healthcare assistance.
          </p>
        </div>
      </div>
    </footer>
  )
}