import raw from './assets/sitting-reading.svg?raw'

const art = raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace('#FF5678', '#F0A4CC')

/** Open Doodles "sitting-reading" by Pablo Stanley (CC0), shirt recolored to the CO rose. */
export default function Art({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 1024 768" className={className} aria-hidden dangerouslySetInnerHTML={{ __html: art }} />
}
