'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { FiRefreshCw, FiFileText } from 'react-icons/fi'
import { TbSparkles } from 'react-icons/tb'

type AppState = 'idle' | 'generating' | 'draft_ready' | 'publishing' | 'published'

interface HeroSectionProps {
  appState: AppState
  onGenerate: () => void
  error: string | null
}

export default function HeroSection({ appState, onGenerate, error }: HeroSectionProps) {
  const isGenerating = appState === 'generating'

  return (
    <section className="relative border-b border-border">
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <div className="flex items-center justify-center gap-2 mb-6">
          <TbSparkles className="w-5 h-5 text-[hsl(0,70%,55%)]" />
          <span className="text-xs font-medium tracking-widest uppercase text-muted-foreground">AI-Powered Newsletter</span>
        </div>

        <h1 className="font-serif text-5xl md:text-7xl font-bold tracking-tight leading-none mb-6 text-foreground">
          GenAI Pulse
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          Your AI-powered Generative AI newsletter, curated daily. One click to research, draft, and publish.
        </p>

        {appState === 'idle' && (
          <Button
            onClick={onGenerate}
            className="bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white px-8 py-6 text-base font-medium tracking-tight transition-colors duration-200"
          >
            <FiFileText className="w-4 h-4 mr-2" />
            Generate Newsletter
          </Button>
        )}

        {isGenerating && (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 px-6 py-3 border border-border bg-card">
              <FiRefreshCw className="w-4 h-4 animate-spin text-[hsl(0,70%,55%)]" />
              <span className="text-sm font-medium text-foreground">Generating your newsletter</span>
            </div>
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground animate-pulse">Researching latest Gen AI news...</p>
              <p className="text-xs text-muted-foreground animate-pulse" style={{ animationDelay: '0.5s' }}>Curating top stories...</p>
              <p className="text-xs text-muted-foreground animate-pulse" style={{ animationDelay: '1s' }}>Drafting your newsletter...</p>
            </div>
            <p className="text-xs text-muted-foreground mt-2">This may take a few minutes</p>
          </div>
        )}

        {(appState === 'draft_ready' || appState === 'publishing' || appState === 'published') && (
          <Button
            onClick={onGenerate}
            variant="outline"
            className="border-border text-foreground hover:bg-secondary px-6 py-5 text-sm font-medium tracking-tight transition-colors duration-200"
            disabled={appState === 'publishing'}
          >
            <FiRefreshCw className="w-4 h-4 mr-2" />
            Regenerate Newsletter
          </Button>
        )}

        {error && (
          <div className="mt-6 max-w-lg mx-auto border border-[hsl(0,70%,55%)] bg-[hsl(0,70%,55%)]/10 px-4 py-3">
            <p className="text-sm text-[hsl(0,70%,55%)]">{error}</p>
          </div>
        )}
      </div>
    </section>
  )
}
