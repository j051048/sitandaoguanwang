'use client'

import { useState, type CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'

export type SolutionCinemaSlide = {
  id: string
  eyebrow: string
  title: string
  description: string
  image: string
  imageAlt: string
  primary: { label: string; href: string }
  secondary: { label: string; href: string }
  flows: { label: string; href: string }[]
}

export function SolutionCinemaCarousel({
  slides,
  previousLabel,
  nextLabel,
  regionLabel,
}: {
  slides: SolutionCinemaSlide[]
  previousLabel: string
  nextLabel: string
  regionLabel: string
}) {
  const [index, setIndex] = useState(0)
  if (!slides.length) return null

  const slide = slides[index]
  const move = (direction: 1 | -1) => setIndex(current => (current + direction + slides.length) % slides.length)

  return (
    <section
      key={slide.id}
      className="school-solutions-feature school-cinema solution-cinema"
      aria-label={regionLabel}
      aria-roledescription="carousel"
    >
      <Image
        className="school-cinema__bg"
        src={slide.image}
        alt={slide.imageAlt}
        fill
        priority={index === 0}
        sizes="(max-width: 760px) 100vw, 80vw"
      />
      <div className="solution-cinema__controls">
        <span className="solution-cinema__count" aria-live="polite">
          {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
        </span>
        <button
          type="button"
          className="solution-cinema__control"
          aria-label={previousLabel}
          onClick={() => move(-1)}
        >
          <ChevronLeft size={19} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="solution-cinema__control"
          aria-label={nextLabel}
          onClick={() => move(1)}
        >
          <ChevronRight size={19} aria-hidden="true" />
        </button>
      </div>
      <div className="school-cinema__text" key={slide.id}>
        <span className="school-cinema__eyebrow">
          <i />
          {slide.eyebrow}
        </span>
        <h2>{slide.title}</h2>
        <p>{slide.description}</p>
        <div className="school-cinema__actions">
          <Link className="school-cinema__btn school-cinema__btn--main" href={slide.primary.href}>
            {slide.primary.label} <ArrowUpRight size={17} />
          </Link>
          <Link className="school-cinema__btn school-cinema__btn--plain" href={slide.secondary.href}>
            {slide.secondary.label} <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
      <div
        className="school-cinema__flow"
        style={{ '--flow-count': Math.max(1, slide.flows.length) } as CSSProperties}
      >
        {slide.flows.map((flow, flowIndex) => (
          <Link key={`${slide.id}-${flowIndex}`} href={flow.href}>
            <small>{String(flowIndex + 1).padStart(2, '0')}</small>
            <span>{flow.label}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  )
}
