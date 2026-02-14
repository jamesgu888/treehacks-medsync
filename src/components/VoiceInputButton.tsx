'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface VoiceInputButtonProps {
  onTranscript: (transcript: string) => void
  onListeningChange?: (isListening: boolean) => void
  className?: string
  variant?: 'default' | 'compact'
}

import type {
  SpeechRecognitionEvent,
  SpeechRecognitionInstance,
  SpeechRecognitionErrorEvent
} from '@/types/speech.d'

export function VoiceInputButton({
  onTranscript,
  onListeningChange,
  className,
  variant = 'default'
}: VoiceInputButtonProps) {
  const [isListening, setIsListening] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const [interimTranscript, setInterimTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        setIsSupported(true)
        
        const recognition = new SpeechRecognition()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = 'en-US'
        
        recognition.onresult = (event: SpeechRecognitionEvent) => {
          let interim = ''
          let final = ''
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i]
            if (result.isFinal) {
              final += result[0].transcript
            } else {
              interim += result[0].transcript
            }
          }
          
          setInterimTranscript(interim)
          
          if (final) {
            onTranscript(final.trim())
          }
        }
        
        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
          console.error('Speech recognition error:', event.error)
          setError(event.error === 'not-allowed' 
            ? 'Microphone access denied' 
            : 'Recognition error')
          setIsListening(false)
          onListeningChange?.(false)
        }
        
        recognition.onend = () => {
          setIsListening(false)
          setInterimTranscript('')
          onListeningChange?.(false)
        }
        
        recognitionRef.current = recognition
      }
    }
    
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {
          // Ignore errors on cleanup
        }
      }
    }
  }, [onTranscript, onListeningChange])
  
  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) return
    
    setError(null)
    
    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
      setInterimTranscript('')
      onListeningChange?.(false)
    } else {
      try {
        recognitionRef.current.start()
        setIsListening(true)
        onListeningChange?.(true)
      } catch (e) {
        console.error('Failed to start recognition:', e)
        setError('Failed to start')
      }
    }
  }, [isListening, onListeningChange])
  
  if (!isSupported) {
    return null
  }
  
  if (variant === 'compact') {
    return (
      <Button
        variant={isListening ? 'destructive' : 'outline'}
        size="icon"
        onClick={toggleListening}
        className={cn('relative', className)}
        title={isListening ? 'Stop listening' : 'Voice input'}
      >
        {isListening ? (
          <>
            <MicOff className="h-4 w-4" />
            <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-red-500 animate-pulse" />
          </>
        ) : (
          <Mic className="h-4 w-4" />
        )}
      </Button>
    )
  }
  
  return (
    <div className={cn('flex flex-col', className)}>
      <motion.div
        initial={false}
        animate={{
          scale: isListening ? 1.02 : 1,
          boxShadow: isListening 
            ? '0 0 20px rgba(239, 68, 68, 0.3)' 
            : '0 0 0px rgba(0, 0, 0, 0)'
        }}
        className={cn(
          'flex items-center gap-3 rounded-xl p-3 transition-colors',
          isListening 
            ? 'bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200' 
            : 'bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200'
        )}
      >
        <Button
          variant={isListening ? 'destructive' : 'default'}
          onClick={toggleListening}
          className={cn(
            'gap-2 transition-all',
            isListening && 'animate-pulse'
          )}
        >
          {isListening ? (
            <>
              <MicOff className="h-4 w-4" />
              Stop Recording
            </>
          ) : (
            <>
              <Mic className="h-4 w-4" />
              Voice Input
            </>
          )}
        </Button>
        
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            {isListening ? (
              <motion.div
                key="listening"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="flex items-center gap-2"
              >
                <div className="flex items-center gap-1">
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 bg-red-500 rounded-full"
                      animate={{
                        height: ['8px', '16px', '8px'],
                      }}
                      transition={{
                        duration: 0.5,
                        repeat: Infinity,
                        delay: i * 0.1,
                      }}
                    />
                  ))}
                </div>
                <p className="text-sm font-medium text-red-700">
                  Listening... speak now
                </p>
              </motion.div>
            ) : (
              <motion.p
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm text-purple-700"
              >
                Click to add medications by voice
              </motion.p>
            )}
          </AnimatePresence>
          
          {interimTranscript && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-slate-500 mt-1 truncate"
            >
              "{interimTranscript}"
            </motion.p>
          )}
          
          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-red-500 mt-1"
            >
              {error}
            </motion.p>
          )}
        </div>
      </motion.div>
      
      {isListening && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="text-xs text-slate-400 mt-2 text-center"
        >
          Try: "Lisinopril 10 milligrams once daily" or "Metformin 500mg twice daily"
        </motion.p>
      )}
    </div>
  )
}
