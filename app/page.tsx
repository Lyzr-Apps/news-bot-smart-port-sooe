'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { FiFileText } from 'react-icons/fi'
import HeroSection from './sections/HeroSection'
import NewsletterPreview from './sections/NewsletterPreview'
import PublishSection from './sections/PublishSection'

// --- Types ---

type AppState = 'idle' | 'generating' | 'draft_ready' | 'publishing' | 'published'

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

interface PublishResult {
  status: string
  recipients_count: string
  sent_at: string
  subject_line: string
  message: string
}

// --- Agent IDs ---

const COORDINATOR_ID = '69a3bf1e615c2690e736d15f'
const PUBLISHER_ID = '69a3bf35615c2690e736d161'

// --- Helpers ---

function parseAgentResult(result: any): any {
  if (!result?.response?.result) return null
  const data = result.response.result
  if (typeof data === 'string') {
    try { return JSON.parse(data) } catch { return null }
  }
  return data
}

// --- Sample Data ---

const SAMPLE_DRAFT: CoordinatorOutput = {
  status: 'complete',
  edition_title: 'GenAI Pulse -- Edition 47: The Rise of Reasoning Models',
  edition_date: 'March 1, 2026',
  editorial_intro: 'Welcome to this week\'s GenAI Pulse. The past seven days have been dominated by a new wave of **reasoning-first architectures** that challenge the scaling assumptions we\'ve held since GPT-4. Meanwhile, open-source momentum continues to accelerate, with three major model releases crossing the 100B-parameter mark. Let\'s dive in.',
  sections: [
    {
      section_title: 'Tools and Launches',
      stories: [
        {
          headline: 'Anthropic Unveils Extended Thinking for Claude',
          body: 'Anthropic has rolled out an extended thinking mode that allows Claude to reason step-by-step before answering complex queries. Early benchmarks show a **32% improvement** on graduate-level math and a 19% lift on multi-hop reasoning tasks. The feature is now available across all API tiers.',
          source_url: 'https://anthropic.com/news/extended-thinking',
          category_tag: 'Product Launch',
        },
        {
          headline: 'Google DeepMind Releases Gemini 2.5 Pro',
          body: 'DeepMind has released Gemini 2.5 Pro with a native 1M token context window and improved multimodal capabilities. The model demonstrates state-of-the-art performance on long-document analysis, outperforming GPT-4.1 on the SCROLLS benchmark by **14 points**.',
          source_url: 'https://deepmind.google/gemini-2-5',
          category_tag: 'Model Release',
        },
      ],
    },
    {
      section_title: 'Research Breakthroughs',
      stories: [
        {
          headline: 'Chain-of-Draft: Efficient Reasoning with Minimal Tokens',
          body: 'Researchers at UC Berkeley have introduced Chain-of-Draft (CoD), a prompting strategy that achieves **90% of Chain-of-Thought accuracy** while using only 7.6% of the tokens. The technique is particularly effective for arithmetic and commonsense reasoning tasks, offering significant cost savings at scale.',
          source_url: 'https://arxiv.org/abs/2502.chain-of-draft',
          category_tag: 'Research',
        },
      ],
    },
    {
      section_title: 'Industry News',
      stories: [
        {
          headline: 'EU AI Act Enforcement Begins for General-Purpose Models',
          body: 'The European Union has officially begun enforcing the AI Act for general-purpose AI models. Companies have until August 2026 to comply with transparency requirements, including mandatory disclosure of training data sources and energy consumption metrics.',
          source_url: 'https://digital-strategy.ec.europa.eu/ai-act',
          category_tag: 'Regulation',
        },
        {
          headline: 'Nvidia Reports Record Q4 Data Center Revenue',
          body: 'Nvidia posted $39.3 billion in data center revenue for Q4, a **73% year-over-year increase**. CEO Jensen Huang attributed the growth to "insatiable demand for reasoning compute" and announced the Blackwell Ultra architecture shipping in Q2 2026.',
          source_url: 'https://nvidia.com/earnings-q4-2026',
          category_tag: 'Business',
        },
      ],
    },
  ],
  closing_note: 'That wraps this week\'s GenAI Pulse. The convergence of reasoning-first architectures, regulatory clarity, and open-source momentum paints a compelling picture for the months ahead. Stay curious, stay building.',
  total_stories: '5',
  research_summary: 'Scanned 142 sources across arXiv, TechCrunch, The Verge, Hacker News, and official company blogs. Identified 23 candidate stories, shortlisted 5 for editorial relevance and novelty. Key themes this week: reasoning models, regulatory enforcement, open-source scaling.',
}

const SAMPLE_PUBLISH: PublishResult = {
  status: 'sent',
  recipients_count: '1',
  sent_at: 'March 1, 2026 at 10:42 AM EST',
  subject_line: 'GenAI Pulse -- Edition 47: The Rise of Reasoning Models',
  message: 'Newsletter successfully delivered to the recipient inbox.',
}

// --- Error Boundary ---

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Agent Info ---

const AGENTS = [
  { id: COORDINATOR_ID, name: 'Newsletter Coordinator', role: 'Orchestrates research + drafting pipeline' },
  { id: '69a3befa778070004ef82c6c', name: 'Gen AI Research Agent', role: 'Scans web for latest Gen AI news' },
  { id: '69a3bf0c8ccfa8dc65981a70', name: 'Newsletter Drafting Agent', role: 'Curates and drafts newsletter content' },
  { id: PUBLISHER_ID, name: 'Newsletter Publisher', role: 'Sends newsletter via Gmail' },
]

// --- Main Page ---

export default function Page() {
  const [appState, setAppState] = useState<AppState>('idle')
  const [newsletterDraft, setNewsletterDraft] = useState<CoordinatorOutput | null>(null)
  const [publishResult, setPublishResult] = useState<PublishResult | null>(null)
  const [recipientEmail, setRecipientEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [useSample, setUseSample] = useState(false)

  const handleGenerate = async () => {
    if (useSample) {
      setNewsletterDraft(SAMPLE_DRAFT)
      setPublishResult(null)
      setAppState('draft_ready')
      setError(null)
      return
    }

    setAppState('generating')
    setError(null)
    setPublishResult(null)
    setActiveAgentId(COORDINATOR_ID)

    const result = await callAIAgent(
      "Generate today's GenAI Pulse newsletter. Research the latest Generative AI news, curate top stories, and draft a polished newsletter edition.",
      COORDINATOR_ID
    )

    setActiveAgentId(null)

    if (result.success) {
      const data = parseAgentResult(result)
      if (data) {
        setNewsletterDraft(data as CoordinatorOutput)
        setAppState('draft_ready')
      } else {
        setError('Failed to parse newsletter draft. The agent response may be malformed.')
        setAppState('idle')
      }
    } else {
      setError(result.error || 'Failed to generate newsletter. Please try again.')
      setAppState('idle')
    }
  }

  const handlePublish = async () => {
    if (!newsletterDraft || !recipientEmail) return

    if (useSample) {
      setPublishResult(SAMPLE_PUBLISH)
      setAppState('published')
      setError(null)
      return
    }

    setAppState('publishing')
    setError(null)
    setActiveAgentId(PUBLISHER_ID)

    const sectionsText = Array.isArray(newsletterDraft?.sections)
      ? newsletterDraft.sections
          .map((s) => {
            const storiesText = Array.isArray(s?.stories)
              ? s.stories
                  .map(
                    (story) =>
                      `**${story?.headline ?? 'Untitled'}**\n${story?.body ?? ''}\nSource: ${story?.source_url ?? ''}\n`
                  )
                  .join('\n')
              : ''
            return `## ${s?.section_title ?? 'Section'}\n${storiesText}`
          })
          .join('\n\n')
      : ''

    const newsletterContent = `Subject: ${newsletterDraft?.edition_title ?? 'GenAI Pulse'}\nDate: ${newsletterDraft?.edition_date ?? ''}\n\n${newsletterDraft?.editorial_intro ?? ''}\n\n${sectionsText}\n\n${newsletterDraft?.closing_note ?? ''}`.trim()

    const result = await callAIAgent(
      `Send this newsletter via email to ${recipientEmail}.\n\nNewsletter content:\n${newsletterContent}`,
      PUBLISHER_ID
    )

    setActiveAgentId(null)

    if (result.success) {
      const data = parseAgentResult(result)
      if (data) {
        setPublishResult(data as PublishResult)
        setAppState('published')
      } else {
        setError('Failed to parse publish result.')
        setAppState('draft_ready')
      }
    } else {
      setError(result.error || 'Failed to publish newsletter. Please try again.')
      setAppState('draft_ready')
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        {/* Top Bar */}
        <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
          <div className="max-w-4xl mx-auto px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiFileText className="w-4 h-4 text-[hsl(0,70%,55%)]" />
              <span className="font-serif text-base font-bold tracking-tight text-foreground">GenAI Pulse</span>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
                Sample Data
              </Label>
              <Switch
                id="sample-toggle"
                checked={useSample}
                onCheckedChange={setUseSample}
              />
            </div>
          </div>
        </header>

        {/* Hero */}
        <HeroSection
          appState={appState}
          onGenerate={handleGenerate}
          error={appState === 'idle' || appState === 'generating' ? error : null}
        />

        {/* Newsletter Preview */}
        <NewsletterPreview
          draft={newsletterDraft}
          visible={appState === 'draft_ready' || appState === 'publishing' || appState === 'published'}
        />

        {/* Publish Section */}
        <PublishSection
          appState={appState}
          recipientEmail={recipientEmail}
          onEmailChange={setRecipientEmail}
          onPublish={handlePublish}
          publishResult={publishResult}
          error={error}
        />

        {/* Agent Info */}
        <footer className="border-t border-border bg-card/50">
          <div className="max-w-4xl mx-auto px-6 py-8">
            <h4 className="text-xs font-medium tracking-widest uppercase text-muted-foreground mb-4">Powered by 4 AI Agents</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {AGENTS.map((agent) => (
                <div
                  key={agent.id}
                  className="flex items-center gap-3 px-3 py-2 border border-border bg-card"
                >
                  <div className={`w-2 h-2 rounded-full shrink-0 ${activeAgentId === agent.id ? 'bg-[hsl(0,70%,55%)] animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <div className="min-w-0">
                    <span className="text-xs font-medium text-foreground block truncate">{agent.name}</span>
                    <span className="text-[10px] text-muted-foreground block truncate">{agent.role}</span>
                  </div>
                  {activeAgentId === agent.id && (
                    <Badge variant="secondary" className="text-[10px] bg-[hsl(0,70%,55%)]/10 text-[hsl(0,70%,55%)] border-0 ml-auto shrink-0">
                      Active
                    </Badge>
                  )}
                </div>
              ))}
            </div>
            <Separator className="bg-border my-6" />
            <p className="text-[10px] text-muted-foreground text-center tracking-wider uppercase">
              GenAI Pulse -- Automated newsletter generation powered by Lyzr Agent Studio
            </p>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  )
}
