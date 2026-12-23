import { validProduct, validPrices } from '../domain/products.js'
import { modes } from '../domain/quiz.js'
import { dateKey } from '../domain/dates.js'
import { byId } from './garments.js'
import { emptyStudy, modes as studyModes, lessons } from './study.js'
export const VERSION = 2
export const emptyGuide = () => ({
  guideAttempts: [],
  guideNotes: {},
  guideStudy: emptyStudy(),
})
const week = [0, 1, 2, 3, 4, 5, 6]
export function emptyState() {
  return {
    version: VERSION,
    ...emptyGuide(),
    revision: 0,
    products: [],
    reviews: {},
    attempts: [],
    activity: {},
    promotions: [],
    settings: {
      theme: 'dark',
      haptics: true,
      sound: false,
      thousandsInput: true,
      rounding: 0,
      newPerDay: 8,
      dailyGoal: 30,
      questionType: 'auto',
      workSchedule: { days: [1, 2, 3, 4, 5, 6], start: '08:00', end: '18:00' },
      reminders: ['Repaso antes de salir', 'Repaso nocturno'].map(
        (label, i) => ({
          id: 'r' + i,
          label,
          time: i ? '19:30' : '06:30',
          days: [...week],
          enabled: true,
        }),
      ),
      shiftEndPrompt: { enabled: false, time: '18:10' },
    },
  }
}
const obj = (x) =>
  x !== null &&
  typeof x === 'object' &&
  !Array.isArray(x) &&
  Object.getPrototypeOf(x) === Object.prototype
const str = (x) => typeof x === 'string' && x.length <= 2000
const label = (x) => str(x) && !!x.trim()
const id = (x) => label(x) && /^[a-zA-Z0-9_-]{1,100}$/.test(x)
const bool = (x) => typeof x === 'boolean'
const int = (x) => Number.isSafeInteger(x) && x >= 0
const positive = (x) => int(x) && x > 0
const timestamp = (x) => int(x) && x <= 8640000000000000
const time = (x) => str(x) && /^([01]\d|2[0-3]):[0-5]\d$/.test(x)
const date = (x) =>
  str(x) &&
  /^\d{4}-\d\d-\d\d$/.test(x) &&
  dateKey(new Date(x + 'T12:00:00')) === x
const list = (xs, test, max = Infinity) =>
  Array.isArray(xs) && xs.length <= max && xs.every(test)
const unique = (xs) => new Set(xs).size === xs.length
const days = (x) => list(x, (n) => int(n) && n < 7, 7) && unique(x)
const records = (x, test) =>
  list(x, (r) => obj(r) && id(r.id) && test(r)) && unique(x.map((r) => r.id))
const keys = (x, k) =>
  obj(x) &&
  Object.keys(x).length === k.split(' ').length &&
  k.split(' ').every((f) => Object.hasOwn(x, f))
export function validPromotion(p) {
  if (
    !keys(p, 'id name type params categories active') ||
    !label(p.name) ||
    !bool(p.active) ||
    !(
      p.categories === null ||
      (list(p.categories, label) && p.categories.length && unique(p.categories))
    )
  )
    return false
  const x = p.params
  return (
    (p.type === 'nxm'
      ? keys(x, 'n m') && positive(x.m) && x.m < x.n
      : ['pct_total', 'pct_nth'].includes(p.type) &&
        keys(x, 'n pct') &&
        positive(x.pct) &&
        x.pct <= 100) && positive(x.n)
  )
}
function settings(s) {
  return (
    keys(s, Object.keys(emptyState().settings).join(' ')) &&
    ['dark', 'light'].includes(s.theme) &&
    ['auto', 'choice', 'type'].includes(s.questionType) &&
    [s.sound, s.haptics, s.thousandsInput].every(bool) &&
    [0, 100, 500, 1000].includes(s.rounding) &&
    int(s.newPerDay) &&
    positive(s.dailyGoal) &&
    keys(s.workSchedule, 'days start end') &&
    days(s.workSchedule.days) &&
    time(s.workSchedule.start) &&
    time(s.workSchedule.end) &&
    records(
      s.reminders,
      (r) =>
        keys(r, 'id label time days enabled') &&
        label(r.label) &&
        days(r.days) &&
        time(r.time) &&
        bool(r.enabled),
    ) &&
    keys(s.shiftEndPrompt, 'enabled time') &&
    bool(s.shiftEndPrompt.enabled) &&
    time(s.shiftEndPrompt.time)
  )
}
export function validateState(s) {
  if (
    !keys(
      s,
      'version revision products reviews attempts activity promotions settings guideAttempts guideNotes guideStudy',
    ) ||
    s.version !== VERSION ||
    !validGuide(s) ||
    !int(s.revision) ||
    !settings(s.settings) ||
    !records(s.promotions, validPromotion)
  )
    return false
  if (
    !records(
      s.products,
      (p) =>
        keys(
          p,
          'id name category description code price minState minPrice uncertain archived createdAt updatedAt history',
        ) &&
        [p.name, p.category, p.description, p.code].every(str) &&
        validProduct(p) &&
        bool(p.archived) &&
        bool(p.uncertain) &&
        timestamp(p.createdAt) &&
        timestamp(p.updatedAt) &&
        list(
          p.history,
          (h) =>
            keys(h, 'at price minState minPrice') &&
            timestamp(h.at) &&
            validPrices(h),
          20,
        ),
    )
  )
    return false
  const products = new Map(s.products.map((p) => [p.id, p]))
  return (
    validStudy(s.guideStudy, products) &&
    obj(s.activity) &&
    Object.entries(s.activity).every(
      ([k, v]) =>
        date(k) &&
        keys(v, 'answered correct added') &&
        Object.values(v).every(int) &&
        v.correct <= v.answered,
    ) &&
    obj(s.reviews) &&
    Object.entries(s.reviews).every(([k, r]) => {
      const [pid, f] = k.split(':')
      return (
        k === pid + ':' + f &&
        products.has(pid) &&
        (f === 'price' ||
          (f === 'min' && products.get(pid).minState === 'set')) &&
        keys(r, 'ease interval due reps lapses last ms') &&
        Number.isFinite(r.ease) &&
        r.ease >= 1.3 &&
        int(r.interval) &&
        date(r.due) &&
        int(r.reps) &&
        int(r.lapses) &&
        timestamp(r.last) &&
        int(r.ms)
      )
    }) &&
    list(
      s.attempts,
      (a) =>
        keys(a, 'at productId facet mode correct ms given') &&
        timestamp(a.at) &&
        products.has(a.productId) &&
        ['min', 'price'].includes(a.facet) &&
        str(a.mode) &&
        Object.hasOwn(modes, a.mode) &&
        bool(a.correct) &&
        int(a.ms) &&
        (int(a.given) || str(a.given)),
      3000,
    )
  )
}

function validGuide({ guideAttempts, guideNotes }) {
  return (
    list(
      guideAttempts,
      (a) =>
        keys(a, 'at id choice') &&
        timestamp(a.at) &&
        byId.has(a.id) &&
        byId.has(a.choice) &&
        byId.get(a.id).section === byId.get(a.choice).section,
      3000,
    ) &&
    obj(guideNotes) &&
    Object.entries(guideNotes).every(
      ([id, notes]) =>
        byId.has(id) &&
        list(
          notes,
          (n) =>
            keys(n, 'phrase presentation sizes') &&
            Object.values(n).every(label),
        ),
    )
  )
}

function validStudy(study, products) {
  const cards = (ids) => list(ids, (id) => byId.has(id)) && unique(ids)
  return (
    keys(study, 'favorites difficult links words scores best') &&
    cards(study.favorites) &&
    cards(study.difficult) &&
    obj(study.links) &&
    Object.entries(study.links).every(
      ([key, ids]) =>
        byId.has(key) && list(ids, (pid) => products.has(pid)) && unique(ids),
    ) &&
    records(
      study.words,
      (w) => keys(w, 'id phrase meaning') && label(w.phrase) && str(w.meaning),
    ) &&
    obj(study.scores) &&
    Object.entries(study.scores).every(
      ([key, v]) =>
        Object.hasOwn(studyModes, key) &&
        keys(v, 'correct total') &&
        int(v.correct) &&
        positive(v.total) &&
        v.correct <= v.total,
    ) &&
    obj(study.best) &&
    Object.entries(study.best).every(
      ([key, n]) =>
        /^\d+$/.test(key) && Object.hasOwn(lessons, key) && int(n) && n <= 100,
    )
  )
}
