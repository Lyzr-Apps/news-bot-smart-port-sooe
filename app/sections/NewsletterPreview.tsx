'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { FiExternalLink, FiClock, FiChevronDown, FiFileText } from 'react-icons/fi'
import { TbSparkles } from 'react-icons/tb'

interface Story {
  headline: string
  body: string
  source_url: string
  category_tag: string
}

interface Section {
  section_title: string
  stories: Story[]
}

interface CoordinatorOutput {
  status: string
  edition_title: string
  edition_date: string
  editorial_intro: string
  sections: Section[]
  closing_note: string
  total_stories: string
  research_summary: string
}

interface NewsletterPreviewProps {
  draft: CoordinatorOutput | null
  visible: boolean
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

export default function NewsletterPreview({ draft, visible }: NewsletterPreviewProps) {
  const [researchExpanded, setResearchExpanded] = useState(false)

  if (!visible || !draft) return null

  const sections = Array.isArray(draft?.sections) ? draft.sections : []

  return (
    <section className="max-w-4xl mx-auto px-6 py-12">
      {/* Edition Header */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-4">
          <TbSparkles className="w-4 h-4 text-[hsl(0,70%,55%)]" />
          <span className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Draft Preview</span>
          <Badge variant="secondary" className="text-xs bg-secondary text-secondary-foreground border-0">
            {draft?.total_stories ?? '0'} stories
          </Badge>
        </div>

        <h2 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-3">
          {draft?.edition_title ?? 'Untitled Edition'}
        </h2>

        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <FiClock className="w-3.5 h-3.5" />
          <span>{draft?.edition_date ?? 'Date unavailable'}</span>
          {draft?.status && (
            <>
              <span className="mx-2">|</span>
              <Badge variant="outline" className="text-xs border-[hsl(0,70%,55%)] text-[hsl(0,70%,55%)]">
                {draft.status}
              </Badge>
            </>
          )}
        </div>

        <Separator className="bg-border" />
      </div>

      {/* Editorial Intro */}
      {draft?.editorial_intro && (
        <div className="mb-10 border-l-2 border-[hsl(0,70%,55%)] pl-6">
          <div className="text-base leading-relaxed text-foreground/90">
            {renderMarkdown(draft.editorial_intro)}
          </div>
        </div>
      )}

      {/* Sections */}
      {sections.map((section, sIdx) => {
        const stories = Array.isArray(section?.stories) ? section.stories : []
        return (
          <div key={sIdx} className="mb-10">
            <h3 className="font-serif text-xl md:text-2xl font-bold tracking-tight text-foreground mb-6 pb-3 border-b border-border">
              {section?.section_title ?? `Section ${sIdx + 1}`}
            </h3>

            <div className="space-y-6">
              {stories.map((story, stIdx) => (
                <Card key={stIdx} className="bg-card border border-border rounded-none">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-4">
                      <CardTitle className="font-serif text-lg font-bold tracking-tight text-foreground leading-tight">
                        {story?.headline ?? 'Untitled Story'}
                      </CardTitle>
                      {story?.category_tag && (
                        <Badge variant="secondary" className="text-[10px] uppercase tracking-wider bg-secondary text-secondary-foreground border-0 shrink-0">
                          {story.category_tag}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="text-sm leading-relaxed text-foreground/80 mb-3">
                      {renderMarkdown(story?.body ?? '')}
                    </div>
                    {story?.source_url && story.source_url !== 'sample string' && (
                      <a
                        href={story.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-[hsl(0,70%,55%)] hover:underline transition-colors duration-200"
                      >
                        <FiExternalLink className="w-3 h-3" />
                        Source
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )
      })}

      {/* Closing Note */}
      {draft?.closing_note && (
        <div className="mb-10 border-t border-border pt-8">
          <div className="flex items-center gap-2 mb-3">
            <FiFileText className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Closing Note</span>
          </div>
          <div className="text-sm leading-relaxed text-foreground/80 italic">
            {renderMarkdown(draft.closing_note)}
          </div>
        </div>
      )}

      {/* Research Summary - Collapsible */}
      {draft?.research_summary && (
        <div className="mb-10 border border-border bg-secondary/30">
          <button
            onClick={() => setResearchExpanded(!researchExpanded)}
            className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-secondary/50 transition-colors duration-200"
          >
            <span className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Research Summary</span>
            <FiChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${researchExpanded ? 'rotate-180' : ''}`} />
          </button>
          {researchExpanded && (
            <div className="px-5 pb-5 border-t border-border pt-4">
              <div className="text-sm leading-relaxed text-foreground/80">
                {renderMarkdown(draft.research_summary)}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
