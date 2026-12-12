// 논문/발표의 자유 입력 날짜 문자열 → 정렬용 숫자(YYYYMMDD). 인식 못 하면 0.
// 인식 형식:
//   2026.11.20 · 2026-11-20 · 2026/11/20 · 2026년 11월 20일   (일 생략 가능: 2026.11, 2026-11)
//   November 20, 2026 · Nov 20, 2026 · Nov. 20-22, 2026 · 20 November 2026 · November 2026
// 연도가 빠진 날짜(12.10, 12/10, Dec 10)는 fallbackYear(논문의 Year)를 연도로 쓴다.
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const MONTH_RE = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?/i

export function parsePubDate(d, fallbackYear) {
  if (!d) return 0
  const s = String(d).trim()

  // 숫자형: 연 → 월 → (일)
  const num = s.match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})(?!\d)(?:\s*[.\-/월]\s*(\d{1,2})(?!\d))?/)
  if (num) {
    const mo = +num[2]
    const day = num[3] ? +num[3] : 0
    if (mo >= 1 && mo <= 12 && day <= 31) return +num[1] * 10000 + mo * 100 + day
  }

  // 연도 없는 월.일 — Year 필드로 보완
  const md = fallbackYear && s.match(/^(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?$/)
  if (md && +md[1] >= 1 && +md[1] <= 12 && +md[2] >= 1 && +md[2] <= 31) {
    return +fallbackYear * 10000 + +md[1] * 100 + +md[2]
  }

  // 영문 월 이름(전체/약어)
  const mon = s.match(MONTH_RE)
  const yr = s.match(/\b(\d{4})\b/)?.[1] ?? fallbackYear
  if (mon && yr) {
    const mo = MONTHS.indexOf(mon[1].toLowerCase()) + 1
    const after = s.slice(mon.index + mon[0].length).match(/^\s*(\d{1,2})(?!\d)/) // "Nov 20, 2026", "Nov 20-22, 2026"
    const before = s.slice(0, mon.index).match(/(\d{1,2})\s*$/)                    // "20 November 2026"
    const day = after ? +after[1] : before ? +before[1] : 0
    return +yr * 10000 + mo * 100 + (day <= 31 ? day : 0)
  }
  return 0
}
