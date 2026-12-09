import { Link } from 'react-router-dom'
import { useLanguage } from '@/contexts/LanguageContext'
import { PageContainer, PageHeader } from '@/components/layout/AppLayout'
import { Card } from '@/components/common/Card'

const GAMES = [
  { key: 'familyMatch',   path: '/patient/games/family-match',   emoji: '👨‍👩‍👧' },
  { key: 'memoryPairs',   path: '/patient/games/memory-pairs',   emoji: '🃏' },
  { key: 'sequence',      path: '/patient/games/sequence',       emoji: '🔢' },
  { key: 'placesObjects', path: '/patient/games/places-objects', emoji: '🏡' },
  { key: 'memoryJourney', path: '/patient/games/memory-journey', emoji: '🗺️' },
]

export default function GamesHub() {
  const { t } = useLanguage()
  return (
    <PageContainer className="max-w-4xl">
      <PageHeader title={t('games.title')} subtitle={t('games.subtitle')} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {GAMES.map(({ key, path, emoji }) => (
          <Link key={path} to={path}>
            <Card elevated className="hover:scale-[1.02] hover:border-[var(--mn-accent)] transition-all cursor-pointer p-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-[var(--mn-radius-lg)] bg-[var(--mn-bg)] border border-[var(--mn-border)] flex items-center justify-center text-4xl flex-shrink-0">
                  {emoji}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-[var(--mn-text)]">
                    {t(`games.${key}.title`)}
                  </h3>
                  <p className="text-base text-[var(--mn-text-muted)] mt-1">
                    {t(`games.${key}.description`)}
                  </p>
                </div>
              </div>
              <div className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 min-h-[48px]
                bg-[var(--mn-accent)] text-[var(--mn-text-on-accent)] text-base font-semibold rounded-full">
                {t('games.play')} →
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </PageContainer>
  )
}
