import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../api'

export default function Login() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const res = await API.post('/auth/login', formData)
      localStorage.setItem('token', res.data.token)
      navigate('/')
    } catch {
      alert('Invalid Credentials')
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-r from-blue-200 via-indigo-200 to-purple-300 px-4 py-6 sm:py-10">
      <div className="bg-white shadow-2xl rounded-3xl overflow-hidden max-w-4xl w-full grid grid-cols-1 md:grid-cols-2">
        <div className="hidden md:flex flex-col justify-center items-center bg-indigo-600 text-white p-10">
          <h1 className="text-4xl font-bold mb-4">Welcome Back</h1>
          <p className="text-center text-lg opacity-90">
            Login to access your MediSense healthcare dashboard.
          </p>
          <img
            src="https://illustrations.popsy.co/white/digital-nomad.svg"
            alt="login"
            className="w-72 mt-10 max-w-full"
          />
        </div>

        <div className="p-6 sm:p-8 md:p-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Sign In</h2>
          <p className="text-gray-500 mb-8">Login to continue</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-700">Email Address</label>
              <input
                type="email"
                placeholder="example@email.com"
                className="w-full mt-2 p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                onChange={e =>
                  setFormData({
                    ...formData,
                    email: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Password</label>
              <input
                type="password"
                placeholder="********"
                className="w-full mt-2 p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                onChange={e =>
                  setFormData({
                    ...formData,
                    password: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 text-sm">
              <label className="flex items-center gap-2 text-gray-600">
                <input type="checkbox" />
                Remember me
              </label>
              <a href="#" className="text-indigo-600 hover:underline">
                Forgot Password?
              </a>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition duration-300"
            >
              Login
            </button>
          </form>

          <p className="text-center text-gray-500 mt-6">
            Don’t have an account?{' '}
            <Link to="/signup" className="text-indigo-600 font-semibold hover:underline">
              Signup
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}