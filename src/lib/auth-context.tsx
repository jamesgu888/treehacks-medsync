'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface User {
  id: string
  email: string
  name: string
  role: 'physician' | 'pharmacist' | 'nurse' | 'admin'
  organization?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  signup: (email: string, password: string, name: string, role: User['role']) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Demo users for hackathon
const DEMO_USERS: Record<string, User & { password: string }> = {
  'demo@hospital.org': {
    id: 'user-001',
    email: 'demo@hospital.org',
    name: 'Dr. Sarah Chen',
    role: 'physician',
    organization: 'Stanford Health Care',
    password: 'demo123'
  },
  'pharmacist@hospital.org': {
    id: 'user-002',
    email: 'pharmacist@hospital.org',
    name: 'James Wilson, PharmD',
    role: 'pharmacist',
    organization: 'Stanford Health Care',
    password: 'demo123'
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check localStorage for existing session
    const stored = localStorage.getItem('medrec_user')
    if (stored) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        localStorage.removeItem('medrec_user')
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const demoUser = DEMO_USERS[email.toLowerCase()]
    if (demoUser && demoUser.password === password) {
      const { password: _, ...userWithoutPassword } = demoUser
      setUser(userWithoutPassword)
      localStorage.setItem('medrec_user', JSON.stringify(userWithoutPassword))
      return true
    }
    
    // Allow any email/password for demo purposes
    if (password.length >= 6) {
      const newUser: User = {
        id: `user-${Date.now()}`,
        email: email.toLowerCase(),
        name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        role: 'physician',
        organization: 'Demo Hospital'
      }
      setUser(newUser)
      localStorage.setItem('medrec_user', JSON.stringify(newUser))
      return true
    }
    
    return false
  }

  const signup = async (email: string, password: string, name: string, role: User['role']): Promise<boolean> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    if (password.length < 6) return false
    
    const newUser: User = {
      id: `user-${Date.now()}`,
      email: email.toLowerCase(),
      name,
      role,
      organization: 'Demo Hospital'
    }
    setUser(newUser)
    localStorage.setItem('medrec_user', JSON.stringify(newUser))
    return true
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('medrec_user')
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
