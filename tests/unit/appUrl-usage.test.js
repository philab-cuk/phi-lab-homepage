import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// U3-url-7 — 사이트 절대 주소는 app/lib/appUrl.js 에서만 만든다 (B4 사용처 검사).
// 기본 경로가 / 인 지금은 화면 동작이 같아 e2e 로 잡을 수 없으므로, 코드 규칙으로 고정한다.

const APP_DIR = 'app'
const files = readdirSync(APP_DIR, { recursive: true })
  .filter((f) => /\.(js|jsx)$/.test(f))
  .map((f) => join(APP_DIR, f).split('\\').join('/'))
  .sort()

function findLines(pattern) {
  const hits = []
  for (const file of files) {
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      if (pattern.test(line)) hits.push(`${file}:${i + 1}`)
    })
  }
  return hits
}

describe('appUrl 사용처', () => {
  it('U3-url-7a: window.location.origin 은 app/lib/appUrl.js 에서만 쓴다', () => {
    const hits = findLines(/window\.location\.origin/)
    const filesWithHits = [...new Set(hits.map((h) => h.split(':')[0]))]
    expect(filesWithHits, `appUrl() 을 쓰세요:\n${hits.join('\n')}`).toEqual(['app/lib/appUrl.js'])
  })

  it('U3-url-7b: 사이트 경로 문자열을 window.location.href 에 직접 넣지 않는다', () => {
    // 따옴표 바로 뒤가 / 인 경우만 (mailto: 등은 제외)
    const hits = findLines(/window\.location\.href\s*=\s*['"`]\//)
    expect(hits, `appUrl() 을 쓰세요:\n${hits.join('\n')}`).toEqual([])
  })
})
