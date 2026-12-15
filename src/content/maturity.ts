import type { L } from '../lib/types'

export interface Question {
  id: string
  area: L
  text: L
  /** How much damage a gap here usually does, 1 to 3. */
  risk: 1 | 2 | 3
  solution: string
}
const q = (id: string, risk: 1 | 2 | 3, solution: string, area: [string, string], text: [string, string]): Question => ({
  id, risk, solution, area: { ar: area[0], en: area[1] }, text: { ar: text[0], en: text[1] },
})

export const scale: L[] = [
  { ar: 'لا يوجد', en: 'Not in place' },
  { ar: 'أحيانًا', en: 'Sometimes' },
  { ar: 'مطبّق دائمًا', en: 'Always' },
  { ar: 'مطبّق ومُقاس', en: 'Always, and measured' },
]

export const questions: Question[] = [
  q('restore', 3, 'disaster-recovery', ['الاستمرارية', 'Continuity'], ['جرّبنا استعادة بياناتنا من النسخة الاحتياطية خلال آخر ستة أشهر.', 'We have restored our data from backup within the last six months.']),
  q('access', 3, 'access-control', ['الأمن', 'Security'], ['نعرف من يملك حق تعديل كل طبقة مهمة، ونراجع القائمة دوريًا.', 'We know who can edit each important layer and review the list regularly.']),
  q('crs', 3, 'crs-shift', ['المرجع المكاني', 'Spatial reference'], ['لدينا نظام إحداثيات معتمد، والتحويلات المستخدمة مكتوبة.', 'We have an approved coordinate system and written transformations.']),
  q('source', 3, 'which-version', ['مصدر الحقيقة', 'Source of truth'], ['لكل طبقة أساسية مصدر معتمد واحد ومالك مسمّى.', 'Each core layer has one approved source and a named owner.']),
  q('qc', 3, 'data-errors', ['الجودة', 'Quality'], ['نفحص كل تسليم أمام مواصفة مكتوبة قبل قبوله.', 'Every delivery is checked against a written specification before acceptance.']),
  q('edit', 2, 'multi-editor', ['التحرير', 'Editing'], ['يستطيع عدة محررين العمل معًا دون ضياع تعديلات أو تبادل ملفات.', 'Several editors can work together without losing edits or passing files.']),
  q('ids', 2, 'unique-ids', ['الأصول', 'Assets'], ['لكل أصل معرّف فريد ثابت يُستخدم في كل الأنظمة.', 'Every asset has one stable identifier used in all systems.']),
  q('field', 2, 'paper-forms', ['الميدان', 'Field'], ['بيانات الميدان تصل رقميًا في اليوم نفسه دون إعادة إدخال.', 'Field data arrives digitally the same day with no retyping.']),
  q('auto', 1, 'repeat-geoprocessing', ['الأتمتة', 'Automation'], ['المهام الأسبوعية المتكررة تعمل بنموذج أو سكربت موثّق.', 'Repeat weekly tasks run from a documented model or script.']),
  q('exchange', 2, 'mixed-formats', ['التبادل', 'Exchange'], ['يلتزم المقاولون بقالب تسليم بيانات منصوص عليه في العقد.', 'Contractors follow a data delivery template written into the contract.']),
  q('speed', 1, 'slow-services', ['الأداء', 'Performance'], ['نعرف زمن فتح خرائطنا الرئيسية ونتابعه.', 'We know how long our main maps take to open and track it.']),
  q('decision', 2, 'manager-report', ['القرار', 'Decisions'], ['تستخدم الإدارة مؤشراتنا المكانية في اجتماعاتها الدورية.', 'Management uses our spatial indicators in its regular meetings.']),
]

export const stages: { from: number; name: L; text: L }[] = [
  { from: 0, name: { ar: 'يعتمد على الأفراد', en: 'Depends on individuals' }, text: { ar: 'العمل يسير لأن أشخاصًا محددين يعرفون كيف. غياب أحدهم خطر حقيقي.', en: 'Work gets done because certain people know how. Losing one is a real risk.' } },
  { from: 35, name: { ar: 'ممارسات متفرقة', en: 'Scattered practice' }, text: { ar: 'توجد ممارسات جيدة لكنها لا تُطبق دائمًا. ثبّت القليل منها قبل إضافة الجديد.', en: 'Good practice exists but not every time. Fix a few in place before adding more.' } },
  { from: 60, name: { ar: 'إدارة منظمة', en: 'Managed' }, text: { ar: 'الأساسيات ثابتة. الخطوة التالية هي القياس وإثبات القيمة.', en: 'The basics hold. Next comes measurement and proof of value.' } },
  { from: 85, name: { ar: 'إدارة تتحسن بالقياس', en: 'Improves by measurement' }, text: { ar: 'تدير GIS كخدمة مؤسسية. حافظ على المراجعة الدورية.', en: 'You run GIS as an institutional service. Keep the regular reviews going.' } },
]

export type Answers = Record<string, number>

export function assess(a: Answers) {
  const answered = questions.filter((x) => a[x.id] !== undefined)
  const max = answered.reduce((s, x) => s + x.risk * 3, 0)
  const score = max ? Math.round((answered.reduce((s, x) => s + x.risk * a[x.id], 0) / max) * 100) : 0
  const priorities = answered
    .filter((x) => a[x.id] < 2)
    .sort((x, y) => y.risk * (3 - a[y.id]) - x.risk * (3 - a[x.id]))
    .slice(0, 3)
  return { complete: answered.length === questions.length, answered: answered.length, score, stage: [...stages].reverse().find((s) => score >= s.from)!, priorities }
}
