'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowRight, Check, GripVertical, Scale, X } from 'lucide-react'
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from '@dnd-kit/core'
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { localeHref } from '@/lib/i18n'

const STORAGE_KEY = 'zhz-compare-v1'
const CHANGE_EVENT = 'zhz-compare-change'
const LIMIT_EVENT = 'zhz-compare-limit'
const MAX_ITEMS = 3

export type CompareEntry = {
  slug: string
  label: string
}

function readEntries(): CompareEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is CompareEntry => Boolean(item && typeof item.slug === 'string' && typeof item.label === 'string'))
      .slice(0, MAX_ITEMS)
  } catch {
    return []
  }
}

export function syncCompareStorage(entries: CompareEntry[]) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ITEMS)))
    window.dispatchEvent(new Event(CHANGE_EVENT))
  } catch {
    // 隐私模式禁用存储时静默回退
  }
}

function useEntries() {
  const [entries, setEntries] = useState<CompareEntry[]>([])
  useEffect(() => {
    const sync = () => setEntries(readEntries())
    sync()
    window.addEventListener(CHANGE_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return entries
}

export function CompareToggle({
  slug,
  label,
  entryLabel,
  selectedLabel,
  maxLabel,
}: {
  slug: string
  label: string
  entryLabel: string
  selectedLabel: string
  maxLabel: string
}) {
  const entries = useEntries()
  const active = entries.some((entry) => entry.slug === slug)
  const full = entries.length >= MAX_ITEMS && !active

  const toggle = () => {
    const current = readEntries()
    if (current.some((entry) => entry.slug === slug)) {
      syncCompareStorage(current.filter((entry) => entry.slug !== slug))
      return
    }
    if (current.length >= MAX_ITEMS) {
      window.dispatchEvent(new CustomEvent(LIMIT_EVENT, { detail: maxLabel }))
      return
    }
    syncCompareStorage([...current, { slug, label: entryLabel }])
  }

  return (
    <button
      type="button"
      className={`compare-toggle product-card-compare${active ? ' is-added' : ''}${full ? ' is-full' : ''}`}
      onClick={toggle}
      title={full ? maxLabel : undefined}
      aria-pressed={active}
    >
      {active ? <Check size={14} /> : <Scale size={14} />}
      <span>{active ? selectedLabel : label}</span>
    </button>
  )
}

const restrictToHorizontalAxis: Modifier = ({ transform }) => ({ ...transform, y: 0 })

function SortableChip({
  entry,
  index,
  en,
  onRemove,
}: {
  entry: CompareEntry
  index: number
  en: boolean
  onRemove: (slug: string) => void
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: entry.slug })
  return (
    <li
      ref={setNodeRef}
      className={`compare-chip-item${isDragging ? ' is-dragging' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <div className="compare-chip">
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="compare-chip__drag"
          aria-label={en ? `Drag to reorder ${entry.label}` : `拖动调整 ${entry.label} 的对比顺序`}
          {...attributes}
          {...listeners}
        >
          <GripVertical size={13} aria-hidden="true" />
        </button>
        <span className="compare-chip__index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <span className="compare-chip__label">{entry.label}</span>
        <button type="button" onClick={() => onRemove(entry.slug)} aria-label={`${en ? 'Remove' : '移除'} ${entry.label}`}>
          <X size={12} aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}

export function CompareBasket() {
  const entries = useEntries()
  const pathname = usePathname()
  const [limitNotice, setLimitNotice] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const locale = pathname.startsWith('/en') ? 'en' : 'zh'
  const hidden = pathname.includes('/compare') || entries.length === 0
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  useEffect(() => {
    document.body.classList.toggle('has-compare-dock', !hidden)
    return () => document.body.classList.remove('has-compare-dock')
  }, [hidden])

  useEffect(() => {
    let timer: number | undefined
    const onLimit = (event: Event) => {
      const msg = (event as CustomEvent<string>).detail
      setLimitNotice(msg || '')
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setLimitNotice(''), 2600)
    }
    window.addEventListener(LIMIT_EVENT, onLimit)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener(LIMIT_EVENT, onLimit)
    }
  }, [])

  if (hidden) return null

  const params = new URLSearchParams()
  entries.forEach((entry) => params.append('product', entry.slug))
  const href = `${localeHref('/compare', locale)}?${params.toString()}`
  const en = locale === 'en'
  const ready = entries.length >= 2

  const clear = () => syncCompareStorage([])
  const remove = (slug: string) => syncCompareStorage(entries.filter((entry) => entry.slug !== slug))
  const reorder = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = entries.findIndex((entry) => entry.slug === active.id)
    const newIndex = entries.findIndex((entry) => entry.slug === over.id)
    if (oldIndex < 0 || newIndex < 0) return
    const next = arrayMove(entries, oldIndex, newIndex)
    syncCompareStorage(next)
    setAnnouncement(en
      ? `${next[newIndex].label} moved to position ${newIndex + 1}.`
      : `已将 ${next[newIndex].label} 调整到第 ${newIndex + 1} 位。`)
  }

  const hintText = limitNotice
    || (ready
      ? (en ? 'Ready for side-by-side comparison.' : '已选满可对比数量，一键并排核对参数。')
      : (en ? 'Pick 1–2 more models to compare side by side.' : '再选 1–2 款即可并排核对参数差异。'))

  return (
    <aside className="compare-dock" aria-label={en ? 'Compare selection' : '产品对比篮'}>
      <div className="container compare-dock__inner">
        <div className="compare-dock__summary" aria-live="polite">
          <Scale size={18} aria-hidden="true" />
          <strong>{en ? `Compare ${entries.length} / 3` : `已选 ${entries.length} / 3`}</strong>
          <span className={limitNotice ? 'compare-dock__warn' : undefined}>{hintText}</span>
        </div>
        <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToHorizontalAxis]} onDragEnd={reorder}>
          <SortableContext items={entries.map((entry) => entry.slug)} strategy={horizontalListSortingStrategy}>
            <ol className="compare-dock__items" aria-label={en ? 'Selected products — drag to reorder' : '已选产品，可拖动调整对比顺序'}>
              {entries.map((entry, index) => (
                <SortableChip key={entry.slug} entry={entry} index={index} en={en} onRemove={remove} />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
        <div className="compare-dock__actions">
          <button type="button" className="compare-dock__clear" onClick={clear}>{en ? 'Clear' : '清空'}</button>
          <Link className="button button-primary button-small" href={href}>
            {ready
              ? (en ? `Compare (${entries.length})` : `一键对比 (${entries.length})`)
              : (en ? 'Add more on compare page' : '前往选型对比')}
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">{announcement}</span>
    </aside>
  )
}
