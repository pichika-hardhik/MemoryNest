// @ts-nocheck
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { usePatient } from '@/contexts/PatientContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Card } from '@/components/common/Card'
import { Loading } from '@/components/common/Loading'

interface TreeStats {
  roots: number; branches: number; leaves: number; flowers: number; fruits: number
}

function TreeSVG({ stats }: { stats: TreeStats }) {
  const leaves = Math.min(stats.leaves, 20)
  const flowers = Math.min(stats.flowers, 5)
  const fruits = Math.min(stats.fruits, 8)
  const branches = Math.min(stats.branches, 6)
  const roots = Math.min(stats.roots, 8)
  return (
    <svg viewBox="0 0 300 350" className="w-full max-w-xs mx-auto" aria-label="Memory tree">
      <rect width="300" height="350" fill="var(--mn-bg)" rx="20" />
      <ellipse cx="150" cy="310" rx="90" ry="12" fill="var(--mn-border)" opacity="0.4" />
      {roots > 0 && Array.from({ length: Math.max(2, roots) }).map((_, i) => {
        const angle = -60 + (120 / Math.max(1, roots - 1)) * i
        const rad = (angle * Math.PI) / 180
        return <line key={i} x1="150" y1="295" x2={150 + Math.cos(rad) * 40} y2={310 + Math.sin(Math.abs(rad)) * 20} stroke="#8B6F47" strokeWidth="3" strokeLinecap="round" />
      })}
      <rect x="143" y="200" width="14" height="100" rx="7" fill="#8B6F47" />
      {branches > 0 && Array.from({ length: Math.max(2, branches) }).map((_, i) => (
        <line key={i} x1="150" y1={200 + i * 20} x2={150 + (i % 2 === 0 ? -1 : 1) * (40 + i * 5)} y2={200 + i * 20 - 30} stroke="#8B6F47" strokeWidth="4" strokeLinecap="round" />
      ))}
      <ellipse cx="150" cy="145" rx="80" ry="70" fill="#5A9E5A" opacity="0.85" />
      <ellipse cx="100" cy="160" rx="45" ry="40" fill="#4A8A4A" opacity="0.7" />
      <ellipse cx="200" cy="160" rx="45" ry="40" fill="#4A8A4A" opacity="0.7" />
      <ellipse cx="150" cy="100" rx="55" ry="45" fill="#6AB56A" opacity="0.8" />
      {Array.from({ length: leaves }).map((_, i) => {
        const angle = (i / Math.max(1,leaves)) * 2 * Math.PI
        const cx = 150 + Math.cos(angle) * (30 + (i % 3) * 15)
        const cy = 130 + Math.sin(angle) * (20 + (i % 2) * 10)
        return <ellipse key={i} cx={cx} cy={cy} rx="6" ry="4" fill="#90D080" opacity="0.9" transform={`rotate(${angle * 57}, ${cx}, ${cy})`} />
      })}
      {Array.from({ length: flowers }).map((_, i) => {
        const angle = (i / Math.max(1,flowers)) * 2 * Math.PI
        const cx = 150 + Math.cos(angle) * 55
        const cy = 125 + Math.sin(angle) * 40
        return (
          <g key={i}>
            {[0,60,120,180,240,300].map((a) => {
              const r = (a * Math.PI) / 180
              return <ellipse key={a} cx={cx + Math.cos(r) * 5} cy={cy + Math.sin(r) * 5} rx="4" ry="3" fill="#FDEBF3" opacity="0.95" />
            })}
            <circle cx={cx} cy={cy} r="3" fill="#F9B84B" />
          </g>
        )
      })}
      {Array.from({ length: fruits }).map((_, i) => {
        const angle = (i / Math.max(1,fruits)) * 2 * Math.PI + 0.5
        return <circle key={i} cx={150 + Math.cos(angle) * 50} cy={140 + Math.sin(angle) * 38} r="7" fill="var(--mn-accent)" opacity="0.9" />
      })}
    </svg>
  )
}

export default function MemoryTree() {
  const { patientId } = usePatient()
  const { t } = useLanguage()
  const [stats, setStats] = useState<TreeStats>({ roots: 0, branches: 0, leaves: 0, flowers: 0, fruits: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!patientId) { setLoading(false); return }
    setLoading(true)
    Promise.all([
      supabase.from('game_sessions').select('game_type').eq('patient_id', patientId),
      supabase.from('routine_completions').select('id', { count: 'exact' }).eq('patient_id', patientId),
    ]).then(([{ data: games }, { count }]) => {
      const leaves = count ?? 0
      setStats({
        roots: games?.filter((g) => g.game_type === 'memory_journey').length ?? 0,
        branches: games?.filter((g) => g.game_type === 'family_match').length ?? 0,
        leaves,
        flowers: Math.floor(leaves / 10),
        fruits: games?.filter((g) => !['memory_journey','family_match'].includes(g.game_type)).length ?? 0,
      })
      setLoading(false)
    })
  }, [patientId])

  if (loading) return <Loading size="lg" fullScreen />

  const indicators = [
    { key: 'roots',    icon: '🌱', value: stats.roots },
    { key: 'branches', icon: '🌿', value: stats.branches },
    { key: 'leaves',   icon: '🍃', value: stats.leaves },
    { key: 'flowers',  icon: '🌸', value: stats.flowers },
    { key: 'fruits',   icon: '🍎', value: stats.fruits },
  ]

  return (
    <PageContainer>
      <PageHeader title={t('tree.title')} subtitle={t('tree.subtitle')} />
      <TreeSVG stats={stats} />
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
        {indicators.map(({ key, icon, value }) => (
          <Card key={key} className="text-center py-4">
            <div className="text-3xl mb-1">{icon}</div>
            <div className="text-2xl font-bold text-[var(--mn-accent)]">{value}</div>
            <div className="text-sm font-medium text-[var(--mn-text-muted)] mt-1">{t(`tree.${key}`)}</div>
          </Card>
        ))}
      </div>
    </PageContainer>
  )
}
