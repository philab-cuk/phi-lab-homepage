// Publications 를 2027-01-02 연구성과 기준 목록(증빙 대조본)에 맞추는 데이터 시드.
// 멱등(여러 번 실행해도 동일). 스키마 변경 없음.
//   A. 오기 수정(INC 2026 장소·학회명, ESMO 2026 저자 Cho Y·장소·초록 게재·url)
//   B. 2026 KOSMI 추계 포스터 5건 추가   C. 초청강연 4건 추가
//   D. ISPOR 2025 제1저자 Yoon JH, SAC 2027 게재확정 논문 추가, Professor Bio 직함(assistant)
//   E. 비어 있는 값만 보강(ASCO·ISPOR·JMIR AI·Drug Safety·Clinical Breast Cancer)
// 개최 기간만 아는 항목은 날짜를 지어내지 않고 월만 적는다(예: "November 2026").
// 수상·발표번호·게재확정은 전용 컬럼이 없어 venue_details 에 적는다.
//
// 실행: node scripts/seed-publications-2027-01.mjs            (.env.local 의 service role 키)
//       node scripts/seed-publications-2027-01.mjs --dry-run  (anon 키로 읽기만, 바뀔 내용 출력)
import { createClient } from '@supabase/supabase-js'
import { existsSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

// ── 새 저자 ────────────────────────────────────────────────────────────────
export const NEW_AUTHORS = [
  { name: 'Park JY', full_name: null, member_id: null },
  { name: 'Jeong EJ', full_name: 'EunJin Jeong', member_id: 'ejjeong' },
]

// ── 새 항목 (B·C·D) — id 로 upsert, 저자는 통째로 교체 ───────────────────────
const KOSMI_AUTUMN_2026 = {
  venue: 'Korean Society of Medical Informatics Autumn Conference',
  location: 'Gyeongju Hwabaek International Convention Center (HICO)',
  date: 'November 2026', // 개최 2026-11-25~27, 발표일 미상 → 월만
  year: 2026,
}
const PI = (name) => ({ name, isPi: true })

export const NEW_PUBS = [
  // B. 2026 KOSMI 추계학술대회 포스터
  {
    id: 'her2026-faers-llm-coverage-kosmi-autumn', category: 'national-presentation', ...KOSMI_AUTUMN_2026,
    title: 'Comparative Performance of Large Language Models and Supervised Machine-Learning Models for FAERS Seriousness Classification by Training-Set Item Coverage',
    venue_details: 'E-poster',
    authors: [{ name: 'Her JS' }, { name: 'Park JY' }, { name: 'Yoo JW' }, PI('Kim HJ')],
  },
  {
    id: 'han2026-hpv-transport-kosmi-autumn', category: 'national-presentation', ...KOSMI_AUTUMN_2026,
    title: 'Transporting a High-Risk HPV Prediction Model to Unlabeled Target Populations under Limited Covariate Overlap: Instability of Inverse-Odds Weighting and Prevalence Recalibration',
    venue_details: 'E-poster · Best Poster Award',
    authors: [{ name: 'Han JH' }, { name: 'Her JS' }, PI('Kim HJ')],
  },
  {
    id: 'han2026-observation-process-kosmi-autumn', category: 'national-presentation', ...KOSMI_AUTUMN_2026,
    title: 'Evaluating Concordance Between Value-Ablated Retention and Observation-Process Contribution for Informative Measurement Patterns in EHR-Based Clinical Prediction',
    venue_details: 'Poster P1-28',
    authors: [{ name: 'Han JH' }, PI('Kim HJ')],
  },
  {
    id: 'lee2026-gaming-longitudinal-kosmi-autumn', category: 'national-presentation', ...KOSMI_AUTUMN_2026,
    title: 'Longitudinal Analysis of Gaming Behaviors and Depressive Symptoms in Children and Adolescents Using Repeated-Measures Data',
    venue_details: 'Poster P2-03',
    authors: [{ name: 'Lee Y' }, { name: 'Her JS' }, PI('Kim HJ')],
  },
  {
    id: 'jeong2026-reimbursement-db-kosmi-autumn', category: 'national-presentation', ...KOSMI_AUTUMN_2026,
    title: 'Reconstruction of Korean National Health Insurance Drug Reimbursement Lists Into a Research-Ready Longitudinal Ingredient Database',
    venue_details: 'E-poster 5-5 · Best Poster Award',
    authors: [{ name: 'Jeong EJ' }, PI('Kim HJ')],
  },
  // C. 초청강연 (Kim HJ 단독)
  {
    id: 'kim2025-interdisciplinary-kosmi-spring', category: 'national-presentation',
    title: 'Interdisciplinary Collaboration: The Key to Bridging Data, Systems, and Real-World Healthcare in the AI Era',
    venue: 'Korean Society of Medical Informatics Spring Conference',
    venue_details: 'Invited Talk · Nursing Informatics Symposium',
    location: 'BPEX, Busan',
    date: 'June 2025', // 개최 2025-06-22~24, 발표일 미상 → 월만
    year: 2025,
    authors: [PI('Kim HJ')],
  },
  {
    id: 'kim2026-rectal-prolapse-eunpyeong-seminar', category: 'national-presentation',
    title: 'Trends in Surgical Management of Rectal Prolapse and Rectocele in Korea: A Nationwide Longitudinal Analysis, 2009–2024',
    venue: "Eunpyeong St. Mary's Hospital Research Seminar",
    venue_details: 'Invited Talk',
    date: 'July 10, 2026',
    year: 2026,
    authors: [PI('Kim HJ')],
  },
  {
    id: 'kim2026-esource-kosmi-autumn', category: 'national-presentation', ...KOSMI_AUTUMN_2026,
    title: 'Expanding eSource: External Data Linkage and the Future of AI-Driven Quality Management',
    venue_details: 'Invited Talk · Symposium 18',
    authors: [PI('Kim HJ')],
  },
  {
    id: 'kim2026-genai-fundamentals-nursing-ksfn', category: 'national-presentation',
    title: 'The Role and Expansion of Fundamentals of Nursing in the Era of Generative AI: From Nursing Practice to Knowledge Representation and Research Design',
    venue: 'Korean Society of Fundamentals of Nursing Winter Conference',
    venue_details: 'Invited Talk',
    location: 'Ewha Womans University ECC, Seoul',
    date: 'December 15, 2026',
    year: 2026,
    authors: [PI('Kim HJ')],
  },
  // D. SAC 2027 게재확정 (main track)
  {
    id: 'her2027-item-coverage-sac', category: 'article',
    title: 'Training-Set Item Coverage and Adverse Event Seriousness Classification: Comparing LLMs with TF-IDF-Based Supervised Models',
    venue: 'ACM SAC 2027',
    venue_details: 'Main Track (Accepted)',
    year: 2027,
    authors: [{ name: 'Her JS' }, { name: 'Yoo JW' }, { name: 'Park JY' }, PI('Kim HJ')],
  },
]

// ── 기존 항목 수정 (A·D, 값이 있어도 덮어씀) ─────────────────────────────────
const INC_2026 = '0835be67-c2df-4e7e-a192-18db2dbbc69e'
const ESMO_2026 = 'c5b0a4b3-5f8c-45ab-8238-6ddc340f7ae3'
const ISPOR_2025 = 'yoon2025-aromatase-ispor'

export const UPDATES = [
  { id: INC_2026, set: {
    venue: 'The 16th International Nursing Conference (INC 2026)',
    location: 'Swiss Grand Hotel, Seoul, Korea',
  } },
  { id: ESMO_2026, set: {
    location: 'IFEMA Madrid, Spain',
    venue_details: 'ePoster 1928eP · Annals of Oncology 37, S1169–S1170 (December 2026)',
    url: 'https://www.annalsofoncology.org/article/S0923-7534(26)03716-6/abstract',
  } },
  { id: ISPOR_2025, set: { location: 'Tokyo Prince Hotel, Tokyo, Japan' } },
]

// ── 기존 항목 보강 (E, 비어 있을 때만) ───────────────────────────────────────
export const FILL_IF_EMPTY = [
  { id: 'yoon2026-aromatase-msk-asco', set: {
    venue_details: 'J Clin Oncol 44(19_suppl):51',
    doi: '10.1200/JCO.2026.44.19_suppl.51',
  } },
  { id: ISPOR_2025, set: { venue_details: 'RWD244 · Value in Health Regional Issues 49 (Suppl 1)' } },
  { id: 'choo2026-covid-screening', set: { doi: '10.2196/54956' } },
  { id: '929c03da-82c9-4406-8aea-dfeaeb540751', set: { doi: '10.1007/s40264-026-01761-8' } }, // Drug Safety 2026
  { id: 'kim2025-capecitabine-tnbc', set: { venue_details: '25(4), e431–e439.e4' } },
]

// ── 저자 정정: 그 논문의 그 자리만 다른 저자로 다시 연결(저자 레코드 이름은 안 바꿈) ─
export const AUTHOR_REPOINTS = [
  { publication_id: ISPOR_2025, from: 'Yoon JW', to: 'Yoon JH' },
  { publication_id: ESMO_2026, from: 'Cho V', to: 'Cho Y' },
]
// 단독 발표의 교신(굵게) 표시를 다른 단독 강연과 맞춤
export const PI_FLAGS = [{ publication_id: INC_2026, name: 'Kim HJ' }]
// 정정 후 어떤 논문에도 안 쓰이면 지우는 옛 저자 레코드
export const ORPHAN_AUTHORS = ['Yoon JW', 'Cho V']

// ── Professor Bio 첫 문장 직함 (title = Assistant Professor 와 맞춤) ───────────
export const BIO_FIX = { member_id: 'hkim', from: 'is an associate professor', to: 'is an assistant professor' }

const pubRow = (p) => ({
  id: p.id, category: p.category, title: p.title,
  venue: p.venue ?? null, venue_details: p.venue_details ?? null,
  location: p.location ?? null, date: p.date ?? null, year: p.year,
  doi: p.doi ?? null, url: p.url ?? null,
})

function loadEnv() {
  const file = existsSync('.env.local')
    ? Object.fromEntries(readFileSync('.env.local', 'utf8').split('\n').map(l => l.trim())
      .filter(l => l && !l.startsWith('#')).map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1)] }))
    : {}
  return { ...file, ...process.env }
}

async function main() {
  const dry = process.argv.includes('--dry-run')
  const env = loadEnv()
  const key = dry ? env.VITE_SUPABASE_ANON_KEY : env.SUPABASE_SERVICE_ROLE_KEY
  if (!env.VITE_SUPABASE_URL || !key) {
    console.error(`✗ VITE_SUPABASE_URL / ${dry ? 'VITE_SUPABASE_ANON_KEY' : 'SUPABASE_SERVICE_ROLE_KEY'} 필요`)
    process.exit(1)
  }
  const db = createClient(env.VITE_SUPABASE_URL, key, { auth: { persistSession: false } })
  const log = (msg) => console.log(`${dry ? '[dry-run] ' : ''}${msg}`)
  const bail = (what, error) => { console.error(`✗ ${what}:`, error.message); process.exit(1) }

  // 저자 이름 → id. 없으면 만든다.
  const { data: authorRows, error: aErr } = await db.from('authors').select('id, name')
  if (aErr) bail('authors 조회', aErr)
  const authorId = new Map(authorRows.map(r => [r.name, r.id]))
  const needed = new Set([
    ...NEW_AUTHORS.map(a => a.name),
    ...NEW_PUBS.flatMap(p => p.authors.map(a => a.name)),
    ...AUTHOR_REPOINTS.map(r => r.to),
  ])
  for (const name of needed) {
    if (authorId.has(name)) continue
    const spec = NEW_AUTHORS.find(a => a.name === name) ?? { name, full_name: null, member_id: null }
    log(`+ author ${name}`)
    if (dry) { authorId.set(name, `(new:${name})`); continue }
    const { data, error } = await db.from('authors').insert(spec).select('id, name').single()
    if (error) bail(`author ${name} 추가`, error)
    authorId.set(name, data.id)
  }

  // 새 항목 upsert + 저자 통째로 교체
  const ids = NEW_PUBS.map(p => p.id)
  const { data: existingNew } = await db.from('publications').select('id').in('id', ids)
  const have = new Set((existingNew ?? []).map(r => r.id))
  for (const p of NEW_PUBS) log(`${have.has(p.id) ? '~' : '+'} publication ${p.id}`)
  if (!dry) {
    const { error } = await db.from('publications').upsert(NEW_PUBS.map(pubRow), { onConflict: 'id' })
    if (error) bail('publications upsert', error)
    const { error: dErr } = await db.from('publication_authors').delete().in('publication_id', ids)
    if (dErr) bail('publication_authors 정리', dErr)
    const rows = NEW_PUBS.flatMap(p => p.authors.map((a, position) => ({
      publication_id: p.id, author_id: authorId.get(a.name), position,
      is_pi: !!a.isPi, is_co_first: !!a.coFirst, is_co_correspond: !!a.coCorrespond,
    })))
    const { error: iErr } = await db.from('publication_authors').insert(rows)
    if (iErr) bail('publication_authors 추가', iErr)
  }

  // 기존 항목: 덮어쓰기 / 빈 값만 채우기
  const touched = [...new Set([...UPDATES, ...FILL_IF_EMPTY].map(u => u.id))]
  const { data: cur, error: cErr } = await db.from('publications').select('*').in('id', touched)
  if (cErr) bail('publications 조회', cErr)
  const byId = new Map(cur.map(r => [r.id, r]))
  for (const id of touched) {
    const row = byId.get(id)
    if (!row) { console.warn(`⚠ DB 에 없는 publication: ${id}`); continue }
    const set = {}
    for (const u of UPDATES.filter(u => u.id === id)) Object.assign(set, u.set)
    for (const u of FILL_IF_EMPTY.filter(u => u.id === id)) {
      for (const [k, v] of Object.entries(u.set)) if (row[k] == null || row[k] === '') set[k] = v
    }
    const changed = Object.fromEntries(Object.entries(set).filter(([k, v]) => row[k] !== v))
    if (!Object.keys(changed).length) continue
    for (const [k, v] of Object.entries(changed)) log(`~ ${id}.${k}: ${JSON.stringify(row[k])} → ${JSON.stringify(v)}`)
    if (!dry) {
      const { error } = await db.from('publications').update(changed).eq('id', id)
      if (error) bail(`publication ${id} 수정`, error)
    }
  }

  // 저자 다시 연결
  for (const r of AUTHOR_REPOINTS) {
    const from = authorId.get(r.from)
    if (!from) continue // 이미 정정됨(옛 저자 레코드 삭제됨)
    const { data: pa } = await db.from('publication_authors').select('position')
      .eq('publication_id', r.publication_id).eq('author_id', from)
    for (const { position } of pa ?? []) {
      log(`~ ${r.publication_id} 저자[${position}]: ${r.from} → ${r.to}`)
      if (dry) continue
      const { error } = await db.from('publication_authors').update({ author_id: authorId.get(r.to) })
        .eq('publication_id', r.publication_id).eq('position', position)
      if (error) bail(`${r.publication_id} 저자 정정`, error)
    }
  }
  for (const f of PI_FLAGS) {
    const { data: pa } = await db.from('publication_authors').select('position, is_pi')
      .eq('publication_id', f.publication_id).eq('author_id', authorId.get(f.name))
    for (const { position, is_pi } of pa ?? []) {
      if (is_pi) continue
      log(`~ ${f.publication_id} 저자[${position}] ${f.name}: is_pi → true`)
      if (dry) continue
      const { error } = await db.from('publication_authors').update({ is_pi: true })
        .eq('publication_id', f.publication_id).eq('position', position)
      if (error) bail(`${f.publication_id} 교신 표시`, error)
    }
  }

  // 안 쓰이게 된 옛 저자 레코드 정리 (dry-run 에선 위 정정이 반영 안 돼 건너뜀)
  for (const name of ORPHAN_AUTHORS) {
    const id = authorId.get(name)
    if (!id) continue
    if (dry) { log(`- author ${name} (정정 후 안 쓰이면 삭제)`); continue }
    const { count } = await db.from('publication_authors').select('*', { count: 'exact', head: true }).eq('author_id', id)
    if (count) { console.warn(`⚠ ${name} 는 아직 ${count}건에 쓰여 남겨 둠`); continue }
    const { error } = await db.from('authors').delete().eq('id', id)
    if (error) bail(`author ${name} 삭제`, error)
    log(`- author ${name}`)
  }

  // Professor Bio
  const { data: m, error: mErr } = await db.from('members').select('bio_full').eq('id', BIO_FIX.member_id).single()
  if (mErr) bail('professor 조회', mErr)
  if (m.bio_full?.includes(BIO_FIX.from)) {
    log(`~ members.${BIO_FIX.member_id}.bio_full: "${BIO_FIX.from}" → "${BIO_FIX.to}"`)
    if (!dry) {
      const { error } = await db.from('members').update({ bio_full: m.bio_full.replace(BIO_FIX.from, BIO_FIX.to) })
        .eq('id', BIO_FIX.member_id)
      if (error) bail('professor bio 수정', error)
    }
  }

  log('✓ 완료')
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main()
