import { Link } from 'react-router-dom'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Card } from '@/components/common/Card'

const GAMES = [
  { key: 'familyMatch',   path: '/patient/games/family-match',   emoji: '👨‍👩‍👧', color: '#FDDDE6' },
  { key: 'memoryPairs',   path: '/patient/games/memory-pairs',   emoji: '🃏', color: '#D6EAF8' },
  { key: 'sequence',      path: '/patient/games/sequence',       emoji: '🔢', color: '#D5F5E3' },
  { key: 'placesObjects', path: '/patient/games/places-objects', emoji: '🏡', color: '#FEF9E7' },
  { key: 'memoryJourney', path: '/patient/games/memory-journey', emoji: '🗺️', color: '#F4ECF7' },
]

export default function GamesHub() {
  const { t } = useLanguage()
  return (
    <PageContainer>
      <PageHeader title={t('games.title')} subtitle={t('games.subtitle')} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {GAMES.map(({ key, path, emoji, color }) => (
          <Link key={path} to={path}>
            <Card elevated className="hover:scale-[1.02] transition-transform cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-[var(--mn-radius-lg)] flex items-center justify-center text-3xl flex-shrink-0"
                  style={{ backgroundColor: color }}>
                  {emoji}
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--mn-text)]">
                    {t(`games.${key}.title`)}
                  </h3>
                  <p className="text-sm text-[var(--mn-text-muted)] mt-0.5">
                    {t(`games.${key}.description`)}
                  </p>
                </div>
              </div>
              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5
                bg-[var(--mn-accent)] text-white text-sm font-medium rounded-full">
                {t('games.play')} →
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </PageContainer>
  )
}
