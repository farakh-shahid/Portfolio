'use client'

import { EditorialContactGlobe } from '@/components/premium/editorial-contact-globe'

const STORY_BODY =
  'into cloud systems that stay quick under pressure — renewable energy, IoT, healthcare, and SaaS.'
const STORY_MUTED =
  'Leading 10 engineers at Terrasmart. From the React on screen to the queues, caches, Lambdas, and RAG pipelines underneath.'

export function EditorialStory() {
  return (
    <section id="story" className="editorial-section editorial-section--story">
      <div className="editorial-wrap editorial-story-inner">
        <header className="editorial-story-header">
          <span className="editorial-eyebrow">The work</span>
          <span className="editorial-story-line" aria-hidden />

          <h2 className="editorial-story-heading">
            <span className="editorial-story-hline">
              <span className="editorial-story-hword">Seven</span>{' '}
              <span className="editorial-story-hword">years</span>{' '}
              <span className="editorial-story-hword">turning</span>
            </span>
            <span className="editorial-story-hline">
              <em className="editorial-story-hword editorial-story-em">tangled</em>{' '}
              <em className="editorial-story-hword editorial-story-em">requirements</em>
            </span>
          </h2>
          <div className="editorial-story-beam" aria-hidden />
        </header>

        <div className="editorial-story-grid">
          <div className="editorial-story-copy">
            <p className="editorial-story-body">{STORY_BODY}</p>
            <p className="editorial-story-body editorial-story-muted">{STORY_MUTED}</p>
          </div>

          <div className="editorial-story-visual" data-globe-zone aria-hidden>
            <div className="editorial-story-globe-inner">
              <EditorialContactGlobe />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
