const POSITION_BADGE_STYLES: Record<string, string> = {
  vorstand: 'bg-primary text-primary-foreground border-transparent',
  teamer: 'bg-bdkj-yellow text-neutral-900 border-transparent',
  helfer: 'bg-bdkj-green text-white border-transparent',
  ehemalige: 'bg-muted text-muted-foreground border-border',
}

export function getPositionBadgeClass(position: string): string {
  return POSITION_BADGE_STYLES[position] ?? ''
}
