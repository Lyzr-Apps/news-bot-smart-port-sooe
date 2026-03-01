'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { FiSend, FiMail, FiCheck, FiClock, FiRefreshCw } from 'react-icons/fi'

type AppState = 'idle' | 'generating' | 'draft_ready' | 'publishing' | 'published'

interface PublishResult {
  status: string
  recipients_count: string
  sent_at: string
  subject_line: string
  message: string
}

interface PublishSectionProps {
  appState: AppState
  recipientEmail: string
  onEmailChange: (email: string) => void
  onPublish: () => void
  publishResult: PublishResult | null
  error: string | null
}

export default function PublishSection({
  appState,
  recipientEmail,
  onEmailChange,
  onPublish,
  publishResult,
  error,
}: PublishSectionProps) {
  const showPublishForm = appState === 'draft_ready' || appState === 'publishing'
  const showResult = appState === 'published' && publishResult
  const isPublishing = appState === 'publishing'

  if (!showPublishForm && !showResult) return null

  return (
    <section className="max-w-4xl mx-auto px-6 py-12">
      <Separator className="bg-border mb-12" />

      {showPublishForm && (
        <Card className="bg-card border border-border rounded-none">
          <CardHeader>
            <CardTitle className="font-serif text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <FiMail className="w-5 h-5" />
              Approve and Publish
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Review the newsletter above, then enter a recipient email to send it.
            </p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="recipient-email" className="text-sm font-medium text-foreground">
                Recipient Email *
              </Label>
              <Input
                id="recipient-email"
                type="email"
                placeholder="reader@example.com"
                value={recipientEmail}
                onChange={(e) => onEmailChange(e.target.value)}
                className="bg-background border-border text-foreground placeholder:text-muted-foreground rounded-none"
                disabled={isPublishing}
              />
            </div>

            <Button
              onClick={onPublish}
              disabled={isPublishing || !recipientEmail}
              className="w-full bg-[hsl(0,70%,55%)] hover:bg-[hsl(0,70%,45%)] text-white py-5 text-sm font-medium tracking-tight transition-colors duration-200 rounded-none"
            >
              {isPublishing ? (
                <>
                  <FiRefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <FiSend className="w-4 h-4 mr-2" />
                  Approve and Send Newsletter
                </>
              )}
            </Button>

            {error && appState === 'draft_ready' && (
              <div className="border border-[hsl(0,70%,55%)] bg-[hsl(0,70%,55%)]/10 px-4 py-3">
                <p className="text-sm text-[hsl(0,70%,55%)]">{error}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {showResult && publishResult && (
        <Card className="bg-card border border-border rounded-none">
          <CardHeader>
            <CardTitle className="font-serif text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <FiCheck className="w-5 h-5 text-green-500" />
              Newsletter Published
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Status</span>
                <p className="text-sm text-foreground">
                  <Badge variant="secondary" className="bg-green-500/10 text-green-500 border-0">
                    {publishResult?.status ?? 'Sent'}
                  </Badge>
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Recipients</span>
                <p className="text-sm text-foreground">{publishResult?.recipients_count ?? '1'}</p>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Sent At</span>
                <p className="text-sm text-foreground flex items-center gap-1.5">
                  <FiClock className="w-3.5 h-3.5 text-muted-foreground" />
                  {publishResult?.sent_at ?? 'Just now'}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Subject Line</span>
                <p className="text-sm text-foreground">{publishResult?.subject_line ?? 'N/A'}</p>
              </div>
            </div>

            {publishResult?.message && (
              <>
                <Separator className="bg-border" />
                <div className="space-y-1">
                  <span className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Message</span>
                  <p className="text-sm text-foreground/80 leading-relaxed">{publishResult.message}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </section>
  )
}
