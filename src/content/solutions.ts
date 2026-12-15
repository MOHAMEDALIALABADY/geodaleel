import type { L } from '../lib/types'
import { moreSolutions } from './solutions-more'

export type Team = 'field' | 'data' | 'analysis' | 'admin' | 'management'

export const teams: Record<Team, L> = {
  field: { ar: 'الفريق الميداني', en: 'Field crew' },
  data: { ar: 'تحرير البيانات', en: 'Data editing' },
  analysis: { ar: 'التحليل والخرائط', en: 'Analysis & maps' },
  admin: { ar: 'إدارة النظام', en: 'System admin' },
  management: { ar: 'الإدارة', en: 'Management' },
}

export interface Solution {
  id: string
  team: Team
  level: 'beginner' | 'intermediate' | 'advanced'
  title: L
  summary: L
  /** Words people use for this problem, in both languages. The matcher weighs these highest. */
  keywords: string
  tools: string[]
  steps: L[]
  check: L
  caution: L
  videos: string[]
}

const coreSolutions: Solution[] = [
  {
    id: 'paper-forms',
    team: 'field',
    level: 'beginner',
    title: { ar: 'نماذج المعاينة ورقية وتُدخل مرتين', en: 'Inspection forms are on paper and typed in twice' },
    summary: {
      ar: 'نموذج رقمي يسجل الموقع والصورة والبيانات مرة واحدة، ويصل مباشرة إلى طبقة على الخريطة.',
      en: 'One digital form captures location, photo and data once and writes straight to a map layer.',
    },
    keywords: 'ورق ورقي ورقية نموذج نماذج استمارة معاينة تفتيش جمع بيانات ميداني ميدان ادخال زيارة موقع صور paper form inspection survey field collect entry photo site visit',
    tools: ['Survey123 Connect', 'ArcGIS Online', 'ArcGIS Dashboards'],
    steps: [
      { ar: 'اجمع حقول النموذج الورقي واحذف ما لا يستخدمه أحد.', en: 'List the paper form fields and drop the ones nobody uses.' },
      { ar: 'ابنِ النموذج في Survey123 Connect مع قوائم اختيار بدل النص الحر.', en: 'Build the form in Survey123 Connect with choice lists instead of free text.' },
      { ar: 'اجعل الموقع والصورة حقولًا إلزامية، وأضف شروط الظهور.', en: 'Make location and photo required, and add visibility conditions.' },
      { ar: 'جرّبه مع مراقبين اثنين ليوم كامل قبل التعميم.', en: 'Pilot it with two inspectors for a full day before rollout.' },
      { ar: 'اربط الطبقة الناتجة بلوحة متابعة يومية.', en: 'Connect the resulting layer to a daily dashboard.' },
    ],
    check: { ar: 'كل معاينة تظهر على الخريطة في اليوم نفسه دون إعادة إدخال.', en: 'Every inspection is on the map the same day with no retyping.' },
    caution: { ar: 'تغيير نوع حقل بعد النشر قد يتطلب إعادة نشر النموذج. ثبّت الحقول أولًا.', en: 'Changing a field type after publishing can force a republish. Settle the schema first.' },
    videos: ['1XkyO_mxU1k', '8Ix_Zn2Qkto', 'qoCbCRHHhHU', 'mxwF0k39fG0'],
  },
  {
    id: 'report-alerts',
    team: 'field',
    level: 'intermediate',
    title: { ar: 'البلاغات تصل ولا ينتبه لها أحد', en: 'Field reports arrive and nobody notices' },
    summary: {
      ar: 'تنبيه تلقائي للمسؤول المناسب فور إرسال النموذج، مع رابط الموقع.',
      en: 'The right person is alerted as soon as a form is submitted, with a link to the location.',
    },
    keywords: 'بلاغ بلاغات تنبيه اشعار ايميل بريد رسالة تاخير متابعة شكوى استجابة alert notification email report delay complaint response teams',
    tools: ['Survey123', 'Webhook', 'Power Automate', 'Outlook / Teams'],
    steps: [
      { ar: 'حدد من يستلم كل نوع بلاغ، ومن يستلم إذا غاب.', en: 'Decide who receives each report type, and who covers for them.' },
      { ar: 'أنشئ Webhook للنموذج من موقع Survey123.', en: 'Create a webhook for the form on the Survey123 website.' },
      { ar: 'ابنِ مسارًا في Power Automate يتفرع حسب نوع البلاغ وأولويته.', en: 'Build a Power Automate flow that branches by type and priority.' },
      { ar: 'ضمّن رابط الموقع ورقم البلاغ في الرسالة.', en: 'Include the location link and report number in the message.' },
      { ar: 'أرسل بلاغات تجريبية لكل فرع، وراجع سجل التشغيل.', en: 'Send a test report down every branch and review the run history.' },
    ],
    check: { ar: 'كل بلاغ تجريبي وصل للشخص الصحيح خلال دقائق.', en: 'Every test report reached the right person within minutes.' },
    caution: { ar: 'تحقق من فئة ترخيص موصل Survey123 في Power Automate قبل الاعتماد عليه.', en: 'Check the licence tier of the Survey123 connector in Power Automate before relying on it.' },
    videos: ['V2-JNOXTbpo', 'ehZWx5T2m2g', '4Gi6cEQtscc'],
  },
  {
    id: 'offline-crews',
    team: 'field',
    level: 'intermediate',
    title: { ar: 'فرق الميدان تعمل بلا شبكة', en: 'Field crews work without a signal' },
    summary: {
      ar: 'مناطق خرائط تُحمّل مسبقًا على الجهاز، ثم تُزامن التعديلات عند عودة الاتصال.',
      en: 'Map areas are downloaded ahead of time and edits sync when the connection returns.',
    },
    keywords: 'اوفلاين شبكة انترنت اتصال بدون ضعيفة صحراء جوال تزامن مزامنة تحميل خرائط offline signal internet network mobile sync download remote',
    tools: ['ArcGIS Online', 'Field Maps Designer', 'Field Maps'],
    steps: [
      { ar: 'فعّل المزامنة والتحرير على الطبقات المطلوبة فقط.', en: 'Enable sync and editing only on the layers you need.' },
      { ar: 'استخدم خريطة أساس تدعم العمل دون اتصال.', en: 'Use a basemap that supports offline use.' },
      { ar: 'أنشئ منطقة خريطة لكل نطاق عمل بدل منطقة واحدة كبيرة.', en: 'Create one map area per work zone rather than a single large one.' },
      { ar: 'حمّل المناطق على الأجهزة من شبكة المكتب.', en: 'Download the areas to devices on the office network.' },
      { ar: 'اختبر بوضع الطيران: أضف، عدّل، ثم زامن.', en: 'Test in airplane mode: add, edit, then sync.' },
    ],
    check: { ar: 'تعديل أُجري بوضع الطيران ظهر في الطبقة بعد المزامنة.', en: 'An edit made in airplane mode shows in the layer after syncing.' },
    caution: { ar: 'إذا عدّل شخصان العنصر نفسه دون اتصال فقد يطغى آخر تعديل. قسّم النطاقات بين الفرق.', en: 'If two people edit the same feature offline, the last sync can win. Split zones between crews.' },
    videos: ['KL1qfHojkwQ', '9XPlFgQFku4', 'YQZSo34mVeA', 'dG8hPA4bKUw'],
  },
  {
    id: 'repeat-geoprocessing',
    team: 'analysis',
    level: 'beginner',
    title: { ar: 'أكرر خطوات المعالجة نفسها كل أسبوع', en: 'I repeat the same geoprocessing steps every week' },
    summary: {
      ar: 'حوّل السلسلة إلى نموذج واحد بمدخلات واضحة، ثم جدوله ليعمل وحده.',
      en: 'Turn the chain into one model with clear inputs, then schedule it to run on its own.',
    },
    keywords: 'تكرار اكرر متكررة روتين خطوات معالجة نموذج كل اسبوع يوم قص دمج تقاطع repeat weekly daily routine geoprocessing clip buffer merge model batch',
    tools: ['ArcGIS Pro', 'ModelBuilder', 'Schedule'],
    steps: [
      { ar: 'نفّذ المهمة يدويًا مرة واحدة، واكتب كل أداة بترتيبها.', en: 'Do the task by hand once and write down each tool in order.' },
      { ar: 'ابنِ السلسلة في ModelBuilder وسمِّ كل مخرج.', en: 'Build the chain in ModelBuilder and name every output.' },
      { ar: 'حوّل المسارات المتغيرة إلى معاملات Parameters.', en: 'Expose the paths that change as parameters.' },
      { ar: 'قارن نتيجة النموذج بالنتيجة اليدوية.', en: 'Compare the model result with the manual result.' },
      { ar: 'جدول التشغيل من أداة المعالجة في ArcGIS Pro.', en: 'Schedule the run from the tool in ArcGIS Pro.' },
    ],
    check: { ar: 'عدد العناصر ومجموع الأطوال أو المساحات يطابق النتيجة اليدوية.', en: 'Feature counts and total length or area match the manual result.' },
    caution: { ar: 'التشغيل المجدول يحتاج جهازًا يعمل وترخيصًا متاحًا في وقت التشغيل.', en: 'A scheduled run needs the machine on and a licence available at that time.' },
    videos: ['w8mdhD3dxDo', 'VWP84nRvTvg', 'fXW1sTzc-ng', 'BOBWSPmcUms'],
  },
  {
    id: 'data-errors',
    team: 'data',
    level: 'intermediate',
    title: { ar: 'أخطاء البيانات تُكتشف بعد التسليم', en: 'Data errors surface after delivery' },
    summary: {
      ar: 'قواعد تمنع الخطأ لحظة التحرير، وفحص طوبولوجي قبل كل تسليم.',
      en: 'Rules that block errors while editing, and a topology check before every delivery.',
    },
    keywords: 'خطا اخطاء جودة تدقيق مراجعة تداخل فجوات فجوة ناقصة تسليم طوبولوجي صحة error quality qa qc review overlap gap missing delivery validate topology',
    tools: ['Attribute Rules', 'Topology', 'Data Reviewer'],
    steps: [
      { ar: 'اجمع آخر 20 ملاحظة مراجعة وصنّفها: هندسية أم وصفية.', en: 'Collect the last 20 review comments and sort them: geometry or attributes.' },
      { ar: 'حوّل الأخطاء الوصفية إلى نطاقات Domains وقواعد تقييد.', en: 'Turn attribute errors into domains and constraint rules.' },
      { ar: 'أضف قواعد طوبولوجية للتداخل والفجوات والأطراف السائبة.', en: 'Add topology rules for overlaps, gaps and dangles.' },
      { ar: 'شغّل التحقق من Error Inspector قبل كل تسليم.', en: 'Run validation from the Error Inspector before each delivery.' },
      { ar: 'سجّل عدد الأخطاء في كل دفعة لتقيس التحسن.', en: 'Log the error count per batch to measure improvement.' },
    ],
    check: { ar: 'إدخال قيمة خاطئة عمدًا يُرفض مع رسالة مفهومة.', en: 'A deliberately wrong value is rejected with a clear message.' },
    caution: { ar: 'قواعد السمات تتطلب GlobalID، وقد تمنع برامج أقدم من تحرير الطبقة.', en: 'Attribute rules require GlobalIDs and can stop older clients from editing the layer.' },
    videos: ['cLIPC_K76Y8', 'DHl_POjJ1LA', '5D-_jF3dTQY', 'TFsaYAmuBXE', 'VX-VCAgYleg'],
  },
  {
    id: 'unique-ids',
    team: 'data',
    level: 'intermediate',
    title: { ar: 'أرقام الأصول مكررة أو ناقصة', en: 'Asset numbers are duplicated or missing' },
    summary: {
      ar: 'ترقيم تلقائي عند إنشاء العنصر، وحقول تُملأ من الموقع نفسه.',
      en: 'Numbers are generated on creation and fields fill from the location itself.',
    },
    keywords: 'رقم ارقام ترقيم كود تكويد اصول اصل مكرر مكررة معرف حي بلدية تلقائي id number code asset duplicate unique identifier auto fill sequence',
    tools: ['Arcade', 'Attribute Rules', 'Database Sequence'],
    steps: [
      { ar: 'اعتمد صيغة الكود كتابيًا، مثل: نوع الأصل ثم الحي ثم الرقم.', en: 'Agree the code format in writing, such as asset type, district, number.' },
      { ar: 'أصلح التكرارات الحالية قبل تفعيل أي قاعدة.', en: 'Fix existing duplicates before switching on any rule.' },
      { ar: 'أنشئ Sequence في قاعدة البيانات يبدأ بعد أعلى رقم مستخدم.', en: 'Create a database sequence that starts after the highest used number.' },
      { ar: 'اكتب قاعدة حساب بلغة Arcade تعمل عند الإضافة فقط.', en: 'Write an Arcade calculation rule that fires on insert only.' },
      { ar: 'اجلب اسم الحي بتقاطع مكاني بدل الكتابة اليدوية.', en: 'Pull the district name by spatial intersection instead of typing it.' },
    ],
    check: { ar: 'أداة Find Identical على حقل الكود لا تُرجع تكرارًا.', en: 'Find Identical on the code field returns no duplicates.' },
    caution: { ar: 'تشغيل القاعدة عند التحديث أيضًا قد يغيّر أرقامًا معتمدة.', en: 'Firing the rule on update too can change approved numbers.' },
    videos: ['QPV_ydeoVY0', 'zsuAicP8Muw', 'sJvfUugrBjg', 'DHl_POjJ1LA'],
  },
  {
    id: 'map-book',
    team: 'analysis',
    level: 'beginner',
    title: { ar: 'أُخرج عشرات الخرائط واحدة واحدة', en: 'I export dozens of maps one at a time' },
    summary: {
      ar: 'تخطيط واحد يتحرك على فهرس مناطق، ويصدّر كل اللوحات دفعة واحدة.',
      en: 'One layout moves across an index layer and exports every sheet in one run.',
    },
    keywords: 'خريطة خرائط اخراج طباعة لوحة لوحات اطلس تصدير تخطيط map maps print sheet layout export pdf atlas book',
    tools: ['ArcGIS Pro', 'Map Series', 'ArcPy (arcpy.mp)'],
    steps: [
      { ar: 'جهّز طبقة فهرس فيها اسم كل لوحة ورقمها.', en: 'Prepare an index layer with a name and number for each sheet.' },
      { ar: 'صمّم تخطيطًا واحدًا بنص ديناميكي للعنوان والرقم.', en: 'Design one layout with dynamic text for title and number.' },
      { ar: 'فعّل Spatial Map Series واربطها بالفهرس.', en: 'Turn on a spatial map series and bind it to the index.' },
      { ar: 'صدّر ثلاث لوحات متباينة وراجعها قبل الكل.', en: 'Export three contrasting sheets and review them first.' },
      { ar: 'استخدم arcpy.mp إذا احتجت تسمية ملفات خاصة أو تكرارًا مجدولًا.', en: 'Use arcpy.mp if you need custom file names or a scheduled repeat.' },
    ],
    check: { ar: 'عدد ملفات PDF يساوي عدد عناصر الفهرس.', en: 'The number of PDFs equals the number of index features.' },
    caution: { ar: 'مقياس ثابت قد يقص المناطق الكبيرة. راجع أكبر لوحة وأصغرها.', en: 'A fixed scale can crop large zones. Check the largest and smallest sheets.' },
    videos: ['HcESlqEBebU', '38FOgejdSRU', 'FioJmySzc_s', 'VDp6jwxW5h4'],
  },
  {
    id: 'multi-editor',
    team: 'admin',
    level: 'advanced',
    title: { ar: 'عدة محررين يعدلون الملف نفسه', en: 'Several editors work on the same file' },
    summary: {
      ar: 'قاعدة بيانات مؤسسية بصلاحيات ونسخ عمل، بدل تبادل ملفات File Geodatabase.',
      en: 'An enterprise geodatabase with permissions and versions instead of passing files around.',
    },
    keywords: 'محررين محرر تعارض نسخ نسخة مشترك متزامن قاعدة بيانات صلاحيات ملف editors conflict version versions shared multiuser sql server sde geodatabase permissions lock',
    tools: ['SQL Server', 'Enterprise Geodatabase', 'Branch Versioning', 'ArcGIS Enterprise'],
    steps: [
      { ar: 'احصر المحررين، وما الذي يعدله كل منهم فعليًا.', en: 'List the editors and what each one actually edits.' },
      { ar: 'أنشئ قاعدة البيانات المؤسسية على SQL Server بملف الترخيص.', en: 'Create the enterprise geodatabase on SQL Server with the authorization file.' },
      { ar: 'افصل مالك البيانات عن حسابات المحررين والمشاهدين.', en: 'Separate the data owner from editor and viewer accounts.' },
      { ar: 'اختر بين النسخ التقليدي وBranch حسب أسلوب النشر لديك.', en: 'Choose traditional or branch versioning based on how you publish.' },
      { ar: 'اكتب إجراء المراجعة والنشر إلى Default، ومن المسؤول عنه.', en: 'Write the reconcile and post procedure to Default, and who owns it.' },
    ],
    check: { ar: 'محرران عدّلا طبقة واحدة في الوقت نفسه ووصل التعديلان إلى Default.', en: 'Two editors changed one layer at the same time and both edits reached Default.' },
    caution: { ar: 'خذ نسخة احتياطية واختبر استعادتها قبل نقل بيانات الإنتاج.', en: 'Take a backup and test restoring it before moving production data.' },
    videos: ['T_5B5KIK95A', 'o6Waacy8J6A', 'QX1tNECBJZs', 'vyBjuoVhoD8', 'a_hOuawEQxY'],
  },
  {
    id: 'layer-backup',
    team: 'admin',
    level: 'intermediate',
    title: { ar: 'لا توجد نسخة احتياطية لطبقات ArcGIS Online', en: 'ArcGIS Online layers have no backup' },
    summary: {
      ar: 'دفتر Notebook مجدول يصدّر الطبقات المهمة ويحتفظ بآخر النسخ.',
      en: 'A scheduled notebook exports key layers and keeps the latest copies.',
    },
    keywords: 'نسخ احتياطي احتياطية حذف ضياع استعادة اونلاين طبقات طبقة backup restore delete lost online layer hosted schedule notebook',
    tools: ['ArcGIS API for Python', 'ArcGIS Notebooks', 'Scheduled Task'],
    steps: [
      { ar: 'حدد الطبقات التي لا يمكن تعويضها، وابدأ بها.', en: 'Identify the layers you cannot recreate and start with those.' },
      { ar: 'اكتب دفترًا يصدّر كل طبقة إلى File Geodatabase باسم وتاريخ.', en: 'Write a notebook that exports each layer to a dated file geodatabase.' },
      { ar: 'احتفظ بعدد محدد من النسخ واحذف الأقدم.', en: 'Keep a fixed number of copies and remove the oldest.' },
      { ar: 'جدول المهمة في وقت قليل الاستخدام.', en: 'Schedule the task for a quiet hour.' },
      { ar: 'جرّب الاستعادة من نسخة حقيقية كل ثلاثة أشهر.', en: 'Practise a restore from a real copy every quarter.' },
    ],
    check: { ar: 'استعدت طبقة من النسخة، وعدد عناصرها ومرفقاتها صحيح.', en: 'You restored a layer and its features and attachments all match.' },
    caution: { ar: 'التخزين والتشغيل قد يستهلكان Credits. راقب الاستهلاك في أول شهر.', en: 'Storage and runs can consume credits. Watch usage in the first month.' },
    videos: ['noaE3NqHtEQ', 'wOe-eL5YT3w', 'Y42EKSvfUaQ', 'OQ80JcPn1c4'],
  },
  {
    id: 'manager-report',
    team: 'management',
    level: 'beginner',
    title: { ar: 'أجهّز تقرير المتابعة يدويًا كل أسبوع', en: 'I build the progress report by hand every week' },
    summary: {
      ar: 'لوحة تقرأ من الطبقة مباشرة وتجيب عن أسئلة الإدارة المتكررة.',
      en: 'A dashboard reads the live layer and answers the questions managers keep asking.',
    },
    keywords: 'تقرير تقارير اسبوعي متابعة انجاز مدير ادارة لوحة مؤشرات احصائيات نسبة report weekly progress manager dashboard kpi statistics indicator',
    tools: ['ArcGIS Online', 'ArcGIS Dashboards', 'Arcade'],
    steps: [
      { ar: 'اكتب ثلاثة أسئلة فقط تريد الإدارة إجابتها.', en: 'Write down only three questions management needs answered.' },
      { ar: 'تأكد أن الطبقة فيها تاريخ وحالة ومسؤول لكل سجل.', en: 'Make sure the layer has a date, status and owner on every record.' },
      { ar: 'ابنِ مؤشرًا واحدًا لكل سؤال، ثم الخريطة.', en: 'Build one indicator per question, then the map.' },
      { ar: 'أضف فلتر المنطقة والفترة.', en: 'Add filters for area and period.' },
      { ar: 'قارن الأرقام بآخر تقرير يدوي قبل إيقافه.', en: 'Compare the figures with the last manual report before retiring it.' },
    ],
    check: { ar: 'أرقام اللوحة تطابق آخر تقرير يدوي لنفس الفترة.', en: 'Dashboard figures match the last manual report for the same period.' },
    caution: { ar: 'مشاركة اللوحة لا تشارك طبقاتها. راجع صلاحيات الطبقات أيضًا.', en: 'Sharing the dashboard does not share its layers. Check layer permissions too.' },
    videos: ['rni0vTLodZE', 'FhIIHsgC4CQ', 'P4x035teP78', '50zlRRvygYA'],
  },
  {
    id: 'mixed-formats',
    team: 'data',
    level: 'advanced',
    title: { ar: 'البيانات تصل بصيغ مختلفة من كل مقاول', en: 'Every contractor sends a different format' },
    summary: {
      ar: 'مسار تحويل واحد يقرأ CAD وExcel وWFS، ويكتب إلى هيكل موحد.',
      en: 'One pipeline reads CAD, Excel and WFS and writes to a single schema.',
    },
    keywords: 'صيغ صيغة مقاول مقاولين اكسل كاد اوتوكاد تحويل استيراد دمج توحيد هيكل format contractor excel cad dwg import convert merge schema wfs etl integration',
    tools: ['FME Form', 'WFS / CAD / Excel', 'Enterprise Geodatabase'],
    steps: [
      { ar: 'ثبّت الهيكل المستهدف: الحقول وأنواعها ونظام الإحداثيات.', en: 'Fix the target schema: fields, types and coordinate system.' },
      { ar: 'أرسل للمقاولين قالبًا جاهزًا ومثالًا مكتملًا.', en: 'Send contractors a ready template and one completed example.' },
      { ar: 'ابنِ قارئًا لكل صيغة وخريطة حقول واحدة.', en: 'Build one reader per format and a single field mapping.' },
      { ar: 'افصل السجلات المرفوضة في ملف مع سبب الرفض.', en: 'Send rejected records to a file with the reason.' },
      { ar: 'اكتب إلى طبقة تجهيز أولًا، ثم انقل المعتمد.', en: 'Write to a staging layer first, then promote what is approved.' },
    ],
    check: { ar: 'عدد السجلات الواردة يساوي المقبولة زائد المرفوضة.', en: 'Records in equals accepted plus rejected.' },
    caution: { ar: 'ملفات CAD كثيرًا ما تصل بلا نظام إحداثيات. لا تخمّنه، اسأل المصدر.', en: 'CAD files often arrive with no coordinate system. Ask the source instead of guessing.' },
    videos: ['_jfTe3X3nQc', '_uqKX2xjeiQ', '4Gi6cEQtscc'],
  },
  {
    id: 'road-chainage',
    team: 'analysis',
    level: 'intermediate',
    title: { ar: 'عيوب الطرق مسجلة بالكيلومتر لا بالإحداثيات', en: 'Road defects are logged by chainage, not coordinates' },
    summary: {
      ar: 'إسناد خطي يحوّل جداول «من كم إلى كم» إلى مقاطع على الخريطة.',
      en: 'Linear referencing turns from-to chainage tables into segments on the map.',
    },
    keywords: 'طريق طرق كيلومتر محطة محطات عيوب رصف صيانة مسار من الى حفر road highway chainage station kilometre km pavement defect maintenance route linear',
    tools: ['ArcGIS Pro', 'Create Routes', 'Route Events'],
    steps: [
      { ar: 'وحّد اتجاه الرقمنة ورقم الطريق لكل محور.', en: 'Make digitising direction and road number consistent per centreline.' },
      { ar: 'أنشئ المسارات بقياس يبدأ من نقطة الصفر المعتمدة.', en: 'Create routes measured from the agreed zero point.' },
      { ar: 'عاير القياس بلوحات الكيلومتر المعروفة.', en: 'Calibrate measures against known kilometre posts.' },
      { ar: 'حوّل جدول العيوب إلى طبقة أحداث خطية.', en: 'Turn the defects table into a line event layer.' },
      { ar: 'راجع عشرة مواقع في الميدان أو على الصورة الجوية.', en: 'Check ten locations on site or against imagery.' },
    ],
    check: { ar: 'فرق الموقع عند لوحات الكيلومتر ضمن الحد المقبول في مشروعك.', en: 'Offset at the kilometre posts is within your project tolerance.' },
    caution: { ar: 'تعديل هندسة المحور يغيّر القياسات. احفظ نسخة قبل أي تعديل.', en: 'Editing the centreline shifts measures. Keep a copy before any edit.' },
    videos: ['iuk6q1USHKM', 'tgTxs35Xrds', 'NGGK__Vvfh4'],
  },
  {
    id: 'extract-features',
    team: 'analysis',
    level: 'advanced',
    title: { ar: 'نرسم المعالم من الصور الجوية يدويًا', en: 'We digitise features from imagery by hand' },
    summary: {
      ar: 'نموذج تعلّم عميق يستخرج المسودة، والمحرر يراجعها بدل أن يرسمها.',
      en: 'A deep learning model drafts the features and the editor reviews instead of drawing.',
    },
    keywords: 'صور صورة جوية فضائية درون رسم رقمنة استخراج مباني اشجار ذكاء اصطناعي كشف image imagery aerial satellite drone digitise digitize extract buildings trees ai deep learning detect',
    tools: ['ArcGIS Pro', 'Image Analyst', 'Deep Learning'],
    steps: [
      { ar: 'جرّب نموذجًا جاهزًا على مساحة صغيرة قبل تدريب نموذجك.', en: 'Try a pretrained model on a small area before training your own.' },
      { ar: 'ارسم عينات تمثل الحالات الصعبة لا السهلة فقط.', en: 'Label samples that include hard cases, not just easy ones.' },
      { ar: 'درّب النموذج، واحتفظ بمنطقة اختبار لم يرها.', en: 'Train the model and hold back a test area it has not seen.' },
      { ar: 'اضبط عتبة الثقة حسب كلفة الخطأ لديك.', en: 'Set the confidence threshold by what a mistake costs you.' },
      { ar: 'مرّر النتائج على مراجع بشري قبل الاعتماد.', en: 'Pass the results through a human reviewer before approval.' },
    ],
    check: { ar: 'نسبة المعالم الصحيحة في منطقة الاختبار مقبولة لدى من سيستخدمها.', en: 'Accuracy in the test area is acceptable to the people who will use it.' },
    caution: { ar: 'يتطلب رخصة Image Analyst، والتدريب بطيء جدًا دون بطاقة رسوميات مناسبة.', en: 'It needs an Image Analyst licence, and training is very slow without a suitable GPU.' },
    videos: ['g0FDARaciiI', '6pqvhmSFllg', '20ZMPALFAE0', 'Rg6k4TdwLE8'],
  },
  {
    id: 'work-tracking',
    team: 'management',
    level: 'intermediate',
    title: { ar: 'لا أعرف أين وصلت كل مهمة GIS', en: 'I cannot tell where each GIS job stands' },
    summary: {
      ar: 'مسار موحد لكل نوع مهمة: خطوات ومسؤول وحالة واضحة.',
      en: 'One path per job type, with steps, an owner and a visible status.',
    },
    keywords: 'مهمة مهام حالة توزيع مسؤول اعتماد سير عمل اجراء خطوات تاخير job task status assign approval workflow procedure tracking owner',
    tools: ['Workflow Manager', 'ArcGIS Pro Tasks'],
    steps: [
      { ar: 'ارسم مسار نوع واحد من المهام كما يحدث فعلًا.', en: 'Draw the path of one job type as it really happens.' },
      { ar: 'احذف خطوات الاعتماد التي لا ترفض شيئًا أبدًا.', en: 'Remove approval steps that never reject anything.' },
      { ar: 'وثّق خطوات المحرر بـ ArcGIS Pro Tasks أولًا.', en: 'Document the editor steps with ArcGIS Pro Tasks first.' },
      { ar: 'انقل المسار إلى Workflow Manager إذا كان متاحًا في رخصتك.', en: 'Move the path to Workflow Manager if your licence includes it.' },
      { ar: 'راجع المهام المتوقفة أسبوعيًا حسب الخطوة.', en: 'Review stalled jobs weekly by step.' },
    ],
    check: { ar: 'تعرف حالة أي مهمة ومسؤولها في أقل من دقيقة.', en: 'You can find any job’s status and owner in under a minute.' },
    caution: { ar: 'Workflow Manager يُرخّص بشكل منفصل. تبدأ Pro Tasks دون رخصة إضافية.', en: 'Workflow Manager is licensed separately. Pro Tasks needs no extra licence.' },
    videos: ['CPklQfc20Vo', 'rFEpURtrHhk', 'KSDhsmV1AmE', 'TF0RtIRZPHg'],
  },
  {
    id: 'no-licence',
    team: 'analysis',
    level: 'beginner',
    title: { ar: 'الرخص لا تكفي كل الفريق', en: 'There are not enough licences for the team' },
    summary: {
      ar: 'انقل المعالجة المتكررة إلى QGIS وPostGIS، واترك الرخص لمن يحتاجها.',
      en: 'Move repeat processing to QGIS and PostGIS and keep licences for those who need them.',
    },
    keywords: 'رخصة رخص ترخيص تكلفة مجاني مفتوح المصدر بديل ميزانية license licence cost free open source alternative budget qgis postgis',
    tools: ['QGIS', 'Model Designer', 'PostGIS'],
    steps: [
      { ar: 'احصر المهام التي لا تستخدم ميزة حصرية في ArcGIS.', en: 'List tasks that use no ArcGIS-only feature.' },
      { ar: 'اختر مهمة واحدة وأعد بناءها في Model Designer.', en: 'Pick one task and rebuild it in Model Designer.' },
      { ar: 'شغّلها كدفعة Batch على كل الملفات.', en: 'Run it as a batch across all files.' },
      { ar: 'انقل الطبقات الكبيرة إلى PostGIS مع فهرس مكاني.', en: 'Move large layers to PostGIS with a spatial index.' },
      { ar: 'قارن النتيجة بمخرجات ArcGIS قبل الاعتماد.', en: 'Compare the result with the ArcGIS output before adopting it.' },
    ],
    check: { ar: 'المخرجان متطابقان في العدد والمساحة ونظام الإحداثيات.', en: 'Both outputs agree on count, area and coordinate system.' },
    caution: { ar: 'تكلفة التدريب حقيقية حتى لو كان البرنامج مجانيًا. أضفها للحاسبة.', en: 'Training costs are real even when the software is free. Add them to the calculator.' },
    videos: ['gPC9C9Ld9LE', 'bK9Je14BXbI', 'RlGluu9MkKE', 'FKzw9HJ6XYA'],
  },
]

export const solutions = [...coreSolutions, ...moreSolutions]
