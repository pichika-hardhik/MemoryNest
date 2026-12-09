import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'

interface Message { role: 'user' | 'assistant'; text: string }

function getRuleBasedResponse(input: string, patientName?: string): string {
  const lower = input.toLowerCase()
  if (lower.includes('family') || lower.includes('children') || lower.includes('grandchild'))
    return `Your family is so important. Would you like to tell me about someone special in your family?`
  if (lower.includes('childhood') || lower.includes('young') || lower.includes('school'))
    return `Those early memories are precious. What do you remember most fondly from your childhood?`
  if (lower.includes('hobby') || lower.includes('hobbies') || lower.includes('garden') || lower.includes('cook'))
    return `That sounds wonderful! What activities bring you the most joy?`
  if (lower.includes('feel') || lower.includes('sad') || lower.includes('worried'))
    return `I hear you. It's okay to feel that way. Would you like to talk about something that makes you smile?`
  if (lower.includes('hello') || lower.includes('hi ') || lower.includes('namaste') || lower.includes('hola'))
    return `Hello${patientName ? ` ${patientName}` : ''}! It's lovely to chat with you today. How are you feeling?`
  if (lower.includes('thank'))
    return `You're very welcome! I'm always here whenever you'd like to chat.`
  if (lower.includes('music') || lower.includes('song'))
    return `Music can bring back such wonderful memories. Do you have a favourite song?`
  if (lower.includes('food') || lower.includes('eat') || lower.includes('cook'))
    return `Food and memories go so well together! What's your favourite dish to eat or cook?`
  return `That's really interesting. Tell me more — I love hearing your stories.`
}

export default function Companion() {
  const { patient } = usePatient()
  const { t } = useLanguage()
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: `Hello${patient?.name ? ` ${patient.name.split(' ')[0]}` : ''}! I'm your friendly companion. How are you feeling today?` }
  ])
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function send() {
    const text = input.trim()
    if (!text) return
    const userMsg: Message = { role: 'user', text }
    const response = getRuleBasedResponse(text, patient?.name?.split(' ')[0])
    setMessages((m) => [...m, userMsg, { role: 'assistant', text: response }])
    setInput('')
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <PageContainer className="flex flex-col h-[calc(100dvh-var(--mn-bottomnav-h)-88px)] md:h-[calc(100dvh-140px)] max-w-4xl">
      <PageHeader title={t('companion.title')} subtitle={t('companion.subtitle')} />

      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && (
              <div className="w-10 h-10 rounded-full bg-[var(--mn-accent)] flex items-center justify-center text-white text-xl flex-shrink-0 mr-2.5 mt-1">
                🪺
              </div>
            )}
            <div className={[
              'max-w-[78%] px-5 py-3.5 rounded-[var(--mn-radius-lg)] text-base leading-relaxed',
              m.role === 'user'
                ? 'bg-[var(--mn-accent)] text-[var(--mn-text-on-accent)] rounded-br-sm'
                : 'bg-[var(--mn-surface)] text-[var(--mn-text)] border border-[var(--mn-border)] rounded-bl-sm',
            ].join(' ')}>
              {m.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <p className="text-sm text-[var(--mn-text-muted)] text-center mb-3">{t('companion.disclaimer')}</p>

      <div className="flex gap-3">
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKey}
          placeholder={t('companion.placeholder')}
          className="flex-1 px-4 py-3.5 min-h-[52px] rounded-[var(--mn-radius-lg)] border border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-text)] focus:outline-none focus:ring-2 focus:ring-[var(--mn-accent)] text-lg" />
        <button onClick={send} disabled={!input.trim()}
          aria-label={t('companion.send')}
          className="w-14 h-14 rounded-[var(--mn-radius-lg)] bg-[var(--mn-accent)] text-[var(--mn-text-on-accent)] flex items-center justify-center hover:bg-[var(--mn-accent-hover)] disabled:opacity-40 transition-colors flex-shrink-0">
          <Send size={22} />
        </button>
      </div>
    </PageContainer>
  )
}
