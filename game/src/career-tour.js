// Career tour: five rinks from club night to the world final. Ice gets
// faster and curlier, crowds get bigger, skips get sharper.

export const TOUR = [
  { name: 'MAPLE CLUB', rival: 'CLUB SKIP MO', ends: 4, ice: { friction: 62, curl: 8.5, label: 'HEAVY ICE' }, crowd: 0.25, skill: 0.35, banner: '#2e7d5b' },
  { name: 'HARBOR ARENA', rival: 'HARBOR CREW', ends: 6, ice: { friction: 57, curl: 10, label: 'CLUB ICE' }, crowd: 0.45, skill: 0.5, banner: '#2563a8' },
  { name: 'NORTHERN OPEN', rival: 'TEAM FROST', ends: 8, ice: { friction: 53, curl: 11.5, label: 'KEEN ICE' }, crowd: 0.65, skill: 0.65, banner: '#6d3fa0' },
  { name: 'GRAND SLAM', rival: 'SLAM CHAMPS', ends: 8, ice: { friction: 50, curl: 13, label: 'SLAM ICE' }, crowd: 0.85, skill: 0.8, banner: '#b03a2e' },
  { name: 'WORLD FINAL', rival: 'WORLD CHAMPIONS', ends: 10, ice: { friction: 47, curl: 14.5, label: 'GLASS ICE' }, crowd: 1, skill: 0.93, banner: '#8a6d00' },
];

export const DIFFICULTY = [
  { name: 'CLUB', error: 1.5 },
  { name: 'PRO', error: 1 },
  { name: 'WORLD', error: 0.55 },
];

export function loadCareer() {
  try {
    const raw = localStorage.getItem('hammer-house-career');
    if (raw) return { stop: 0, wins: 0, ...JSON.parse(raw) };
  } catch { /* private mode: career lives for the session */ }
  return { stop: 0, wins: 0 };
}

export function saveCareer(career) {
  try { localStorage.setItem('hammer-house-career', JSON.stringify(career)); } catch { /* ignore */ }
}
