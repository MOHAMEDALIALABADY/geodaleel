import type { L } from '../lib/types'

export type Stage = 'capture' | 'standard' | 'design' | 'join' | 'share' | 'govern'

export const stageNames: Record<Stage, L> = {
  standard: { ar: 'المعيار والهيكل', en: 'Standard and schema' },
  capture: { ar: 'جمع البيانات', en: 'Capture' },
  design: { ar: 'التصميم CAD وBIM', en: 'CAD and BIM design' },
  join: { ar: 'الدمج في GIS', en: 'Join in GIS' },
  share: { ar: 'العرض للعميل والفريق', en: 'Share with client and team' },
  govern: { ar: 'الحوكمة والتشغيل', en: 'Govern and run' },
}
export const stageOrder = Object.keys(stageNames) as Stage[]

export interface Source {
  kind: 'case' | 'talk' | 'article' | 'slides' | 'paper' | 'job'
  title: string
  by: string
  year?: string
  url: string
}
export interface Flow { name: L; steps: { stage: Stage; text: L }[]; result?: L; source: number[] }
export interface Firm {
  id: string
  name: string
  evidence: 'strong' | 'medium' | 'thin'
  summary: L
  flows: Flow[]
  learn: L
  exercise: L
  solutions: string[]
  videos: string[]
  sources: Source[]
}

const l = (ar: string, en: string): L => ({ ar, en })
const s = (stage: Stage, ar: string, en: string) => ({ stage, text: l(ar, en) })

/** Every step below comes from the numbered public source, reworded. Our own advice sits in `learn` and `exercise`. */
export const firms: Firm[] = [
  {
    id: 'aecom', name: 'AECOM', evidence: 'strong',
    summary: l('مساران منشوران بالتفصيل: إطار مشاريع مياه في اسكتلندا، ودراسة انهيارات على طريق A83.', 'Two workflows published in detail: a Scottish water programme and landslide work on the A83 road.'),
    flows: [
      {
        name: l('ربط BIM وGIS في برنامج مشاريع مياه (Caledonia Water Alliance)', 'Linking BIM and GIS across a water programme (Caledonia Water Alliance)'),
        steps: [
          s('capture', 'يجمع الفريق معاينات ما قبل التنفيذ والقيود والصور عبر Field Maps.', 'Site teams record pre-condition surveys, constraints and photos in Field Maps.'),
          s('design', 'يُنتج المصممون المسارات والشبكات في Civil 3D والنماذج في Revit.', 'Designers produce alignments and networks in Civil 3D and models in Revit.'),
          s('join', 'تُنشر بيانات Civil 3D إلى ArcGIS Online بالموصلات، وتُقرأ نماذج Revit من BIM 360 عبر ArcGIS Pro ثم تُنشر.', 'Civil 3D data goes to ArcGIS Online through connectors; Revit models are read from BIM 360 in ArcGIS Pro, then published.'),
          s('share', 'يرى العميل كل شيء في عارض ثلاثي الأبعاد واحد ويكتب ملاحظاته عليه.', 'The client sees everything in one 3D web viewer and comments there.'),
        ],
        source: [0, 1, 2],
      },
      {
        name: l('دراسة انهيارات أرضية قبل النزول للموقع (A83)', 'Landslide study before going to site (A83)'),
        steps: [
          s('join', 'يبدأ التحليل من المكتب: الميول ومصادر الانهيارات السابقة في ArcGIS Pro، ثم الأحواض ومسارات الجريان.', 'Analysis starts at the desk: slopes and past debris sources in ArcGIS Pro, then watersheds and flow paths.'),
          s('share', 'تُعرض نتائج برنامج محاكاة متخصص فوق مشهد ثلاثي الأبعاد مشترك.', 'Results from specialist simulation software are draped on a shared 3D scene.'),
          s('capture', 'يسجل الجيولوجيون الصخور والتربة والقنوات في Survey123 بقوائم موحدة.', 'Geologists record boulders, soils and channels in Survey123 with fixed lists.'),
        ],
        result: l('حسب الدراسة انخفضت زيارات الموقع بنسبة 50% على الأقل.', 'The case study reports at least 50% fewer site visits.'),
        source: [3],
      },
    ],
    learn: l('الفكرة القابلة للنقل: المكتب أولًا ثم الميدان. كل سؤال تجيب عنه الخريطة يوفر زيارة.', 'The transferable idea: desk first, then field. Every question the map answers saves a visit.'),
    exercise: l('خذ ملف Civil 3D أو DWG واحدًا من مشروع سابق، وانشره فوق نقاط معاينة ميدانية في خريطة ويب واحدة، ثم اطلب من زميل أن يعلّق عليها.', 'Take one Civil 3D or DWG file from a past project, publish it over field inspection points in a single web map, then ask a colleague to comment on it.'),
    solutions: ['cad-bim', 'paper-forms', 'flood-spots'],
    videos: ['IVo9R0ZiBj4', 'gq2Ntp9I4zA'],
    sources: [
      { kind: 'case', title: 'GIS Moves to the Core of Water Infrastructure Framework', by: 'Esri', url: 'https://www.esri.com/en-us/lg/industry/infrastructure/stories/cwa-case-study' },
      { kind: 'case', title: 'GIS moves to the core of water infrastructure', by: 'Digital AECOM', url: 'https://digital.aecom.com/project/GIS-CWA/' },
      { kind: 'article', title: 'GIS digital delivery transforms infrastructure framework', by: 'PBC Today', url: 'https://www.pbctoday.co.uk/news/digital-construction-news/gis-digital-delivery-transforms-infrastructure-framework/115656/' },
      { kind: 'case', title: 'AECOM: landslide assessment with ArcGIS', by: 'Esri UK', url: 'https://resource.esriuk.com/esri-resources/aecom/' },
    ],
  },
  {
    id: 'egis', name: 'Egis', evidence: 'medium',
    summary: l('أوضح ما نُشر عن مشروع مترو Grand Paris Express: نماذج IFC من عدة استشاريين مع GIS في منصة واحدة.', 'The clearest material covers Grand Paris Express: IFC models from several consultants joined with GIS on one platform.'),
    flows: [
      {
        name: l('مصدر واحد للحقيقة في مشروع مترو (Grand Paris Express)', 'One source of truth on a metro project (Grand Paris Express)'),
        steps: [
          s('design', 'تصل نماذج الاستشاريين بصيغة مفتوحة موحدة هي IFC 4.3.', 'Consultants’ models arrive in one open format, IFC 4.3.'),
          s('join', 'تُفتح النماذج في ArcGIS GeoBIM مع بيانات GIS، ومنها ما هو موثّق تحت شوارع باريس.', 'Models open in ArcGIS GeoBIM beside GIS data, including documented conditions under Paris streets.'),
          s('capture', 'يشارك نحو 70 متعاونًا الصور والبيانات يوميًا لمتابعة التقدم.', 'About 70 collaborators share photos and data daily to track progress.'),
          s('share', 'لوحة مركزية في ArcGIS Online تعرض المشروع كله للمقاولين وأصحاب العلاقة.', 'A central ArcGIS Online dashboard shows the whole project to contractors and stakeholders.'),
        ],
        source: [0],
      },
      {
        name: l('أدوات BIM وGIS في مشاريع النقل الحضري (عرض تقديمي)', 'BIM and GIS tools in urban transport (slides)'),
        steps: [
          s('standard', 'قاعدة بيانات منظمة للعناصر هي أساس النمذجة.', 'A structured object database is the core of modelling.'),
          s('design', 'تُبنى النمذجة على محور مُرجع جغرافيًا مع Civil 3D وRevit وNavisworks.', 'Modelling follows a georeferenced alignment with Civil 3D, Revit and Navisworks.'),
          s('share', 'WebGIS هو المساحة المشتركة بين الفرق.', 'A WebGIS is the shared space between teams.'),
        ],
        source: [1],
      },
    ],
    learn: l('الصيغة المفتوحة تُطلب في العقد، لا بعد وصول النماذج. هذا ما يسمح بجمع عدة استشاريين في منصة واحدة.', 'Ask for the open format in the contract, not after models arrive. That is what lets several consultants share one platform.'),
    exercise: l('اكتب صفحة واحدة تطلب فيها من مصمم تسليم IFC: الإصدار، ونظام الإحداثيات، ونقطة الأصل، والسمات الإلزامية. ثم اختبرها على ملف IFC تجريبي.', 'Write one page asking a designer for IFC delivery: version, coordinate system, origin point and required attributes. Then test it on a sample IFC file.'),
    solutions: ['cad-bim', 'mixed-formats', 'manager-report'],
    videos: ['P44JUN7bePk', '5Yxgiq6fIFo', 'RSjnx8BbwmE'],
    sources: [
      { kind: 'article', title: 'Mapping Giant Esri Moves Further Into Design-Construction Space', by: 'ENR', year: '2022', url: 'https://www.enr.com/articles/54458-mapping-giant-esri-moves-further-into-design-construction-space' },
      { kind: 'slides', title: 'BIM workflows for urban transport infrastructures & systems (PDF)', by: 'Egis, Autodesk University London', url: 'https://static.au-uw2-prd.autodesk.com/AULON70279-AutodeskUniversityLondon_EGIS_v4.pdf' },
    ],
  },
  {
    id: 'parsons', name: 'Parsons', evidence: 'strong',
    summary: l('حالة منشورة حديثة: بوابة خرائط تصل إلى ملفات مئات المشاريع دون نسخها.', 'A recent published case: a map portal that reaches the files of hundreds of projects without copying them.'),
    flows: [
      {
        name: l('الخريطة كمدخل لكل ملفات الشركة', 'The map as the way in to every company file'),
        steps: [
          s('standard', 'تُفهرس مئات المشاريع ومئات الآلاف من ملفات CAD وBIM ببيانات وصفية موحدة.', 'Hundreds of projects and hundreds of thousands of CAD and BIM files are indexed with common metadata.'),
          s('join', 'يُربط موقع كل مشروع بملفاته في Autodesk Construction Cloud عبر ArcGIS GeoBIM وAutodesk Platform Services.', 'Each project location is linked to its files in Autodesk Construction Cloud through ArcGIS GeoBIM and Autodesk Platform Services.'),
          s('share', 'يبحث المستخدم باسم المشروع أو رقمه، ويرى الميزانية والجدول ويفتح المستندات والنماذج.', 'Users search by project name or number, see budget and timeline, and open documents and models.'),
          s('govern', 'تبقى الملفات في مكانها الأصلي، فلا تتكرر البيانات.', 'Files stay where they are, so data is not duplicated.'),
        ],
        source: [0, 1],
      },
      {
        name: l('من نموذج التصميم إلى إدارة الأصول', 'From design model to asset management'),
        steps: [
          s('design', 'يُبنى النموذج ثلاثي الأبعاد ثم تُضاف إليه سمات إدارة الأصول.', 'The 3D model is built, then enriched with asset management attributes.'),
          s('join', 'تُستخرج هذه السمات إلى GIS.', 'Those attributes are extracted into GIS.'),
          s('share', 'يرى العميل المشروع في بيئة ثلاثية الأبعاد تخدم التشغيل والصيانة لاحقًا.', 'The client sees the project in a 3D environment that later supports operations and maintenance.'),
        ],
        source: [2],
      },
    ],
    learn: l('لا تبدأ بنقل الملفات. ابدأ بفهرس: رقم المشروع، وموقعه، ورابط مكان ملفاته.', 'Do not start by moving files. Start with an index: project number, location and a link to where its files live.'),
    exercise: l('أنشئ طبقة نقاط لعشرة مشاريع من عملك: الرقم، والاسم، والحالة، ورابط المجلد. ضعها في خريطة ويب مع بحث بالرقم.', 'Create a point layer for ten of your projects with number, name, status and folder link. Put it in a web map with search by number.'),
    solutions: ['which-version', 'cad-bim', 'manager-report'],
    videos: ['TO_7hgwYgnk', 'Xboi5UU5_vQ', 'SwxLPa7bnVU'],
    sources: [
      { kind: 'talk', title: 'Enterprise-Wide Access to Project Data: A Construction Cloud and ArcGIS GeoBIM Success Story', by: 'Autodesk University', year: '2025', url: 'https://www.autodesk.com/autodesk-university/class/Enterprise-Wide-Access-to-Project-Data-An-Construction-Cloud-and-Esri-ArcGIS-GeoBIM-Success-Story-2025' },
      { kind: 'article', title: 'Esri at Autodesk University 2025: Advancing AEC Workflows with GIS and BIM', by: 'Esri', year: '2025', url: 'https://www.esri.com/arcgis-blog/products/arcgis/aec/esri-at-autodesk-university-2025-recap-advancing-aec-workflows-with-gis-and-bim' },
      { kind: 'case', title: 'Parsons Corporation discovers benefits of interoperability innovations', by: 'Autodesk', url: 'https://www.autodesk.com/customer-stories/parsons-corporation-interoperability-story' },
    ],
  },
  {
    id: 'bechtel', name: 'Bechtel', evidence: 'thin',
    summary: l('المنشور قليل: بحث قديم عن إدارة البيانات المكانية، وإعلانات وظائف في الرياض تكشف ما يُطلب من فريق GIS.', 'Little is published: an older paper on managing spatial data, and Riyadh job ads that show what the GIS team is asked to do.'),
    flows: [
      {
        name: l('حوكمة البيانات المكانية على مستوى الشركة (بحث قديم)', 'Company-wide spatial data governance (older paper)'),
        steps: [
          s('standard', 'اعتماد نموذج بيانات موحد لكل المشاريع، هو Spatial Data Standard for Facilities.', 'One standard data model across projects, the Spatial Data Standard for Facilities.'),
          s('govern', 'تُسجّل بيانات وصفية للطبقات ولأشكال الخرائط المنتجة أيضًا، لا للطبقات وحدها.', 'Metadata is kept for layers and also for the map figures produced.'),
          s('govern', 'يُتتبع تاريخ مراجعات كل منهما في قاعدة بيانات مكانية مؤسسية.', 'The revision history of both is tracked in an enterprise spatial database.'),
        ],
        source: [0],
      },
      {
        name: l('ما تطلبه الشركة من فريق GIS في الرياض (إعلانات وظائف)', 'What the company asks of its GIS team in Riyadh (job ads)'),
        steps: [
          s('standard', 'تحديد معايير البيانات وأنظمة الإحداثيات والبيانات الوصفية مع العميل.', 'Define data standards, coordinate systems and metadata with the customer.'),
          s('capture', 'دعم الجمع الميداني بـ Survey123 والدرون وLiDAR لحالات استخدام معتمدة.', 'Support field capture with Survey123, drones and LiDAR for approved use cases.'),
          s('join', 'دمج بيانات GIS مع نماذج BIM، وضمان التوافق مع أدوات CAD.', 'Integrate GIS data with BIM models and keep it compatible with CAD tools.'),
          s('share', 'لوحات متابعة لحالات استخدام BIM وGIS.', 'Dashboards that track BIM and GIS use cases.'),
          s('govern', 'مواءمة التسليم مع GIS العميل وأنظمة أصوله، وتدريب فرق المشروع.', 'Align delivery with the customer’s GIS and asset systems, and train project teams.'),
        ],
        source: [1, 2],
      },
    ],
    learn: l('الخريطة المطبوعة وثيقة لها رقم مراجعة، مثل المخطط الهندسي. كثير من الفرق تتتبع الطبقات وتنسى الخرائط.', 'A printed map is a document with a revision number, just like a drawing. Many teams track layers and forget the maps.'),
    exercise: l('أنشئ سجل خرائط من ستة حقول: رقم الخريطة، المراجعة، التاريخ، مصدر كل طبقة، المُعد، المعتمد. طبّقه على آخر خمس خرائط سلّمتها.', 'Build a map register with six fields: map number, revision, date, source of each layer, prepared by, approved by. Apply it to your last five delivered maps.'),
    solutions: ['which-version', 'crs-shift', 'map-book'],
    videos: ['nlhktF5zj6c', 'N018PaL94h8'],
    sources: [
      { kind: 'paper', title: 'Enterprise spatial data deployment strategies in a global engineering environment', by: 'ResearchGate', url: 'https://www.researchgate.net/publication/251902380_Enterprise_spatial_data_deployment_strategies_in_a_global_engineering_environment' },
      { kind: 'job', title: 'BIM/GIS Manager, Riyadh', by: 'Bayt', url: 'https://www.bayt.com/en/saudi-arabia/jobs/bim-gis-manager-74087189/' },
      { kind: 'job', title: 'GIS Coordinator, Riyadh', by: 'Bechtel Careers', url: 'https://jobs.bechtel.com/job/Riyadh-GIS-Coordinator-11543/1338153900/' },
    ],
  },
  {
    id: 'jacobs', name: 'Jacobs', evidence: 'medium',
    summary: l('مسار لتحويل آلاف ملفات CAD وRevit إلى عارض ويب ثلاثي الأبعاد لمن لا يستخدم CAD.', 'A workflow that turns thousands of CAD and Revit files into a 3D web viewer for people who do not use CAD.'),
    flows: [{
      name: l('عارض تصميم على الويب لمشاريع الطرق', 'A web design viewer for road projects'),
      steps: [
        s('design', 'تبقى ملفات CAD وRevit في بيئة BIM كما هي.', 'CAD and Revit files stay in the BIM environment.'),
        s('join', 'خطوات تحويل موحدة تنقلها إلى صيغة قابلة للنشر في GIS ثلاثي الأبعاد، وتُدمج مع البيانات المكانية في ArcGIS Pro وEnterprise.', 'A standard conversion turns them into a format for 3D GIS, joined with spatial data in ArcGIS Pro and Enterprise.'),
        s('share', 'ينقر المستخدم على جسر لوحات أو أنبوب تحت الأرض فيرى سماته ويقيس عليه.', 'Users click a gantry or buried pipe to see attributes and take measurements.'),
      ],
      source: [0],
    }],
    learn: l('القيمة في التحويل الموحد المتكرر، لا في العارض نفسه.', 'The value is in the standard, repeatable conversion, not the viewer itself.'),
    exercise: l('اكتب جدول مطابقة لعشر طبقات CAD، وابنِ نموذجًا يحولها إلى Geodatabase، ثم شغّله على ملف ثانٍ دون تعديل.', 'Write a mapping table for ten CAD layers, build a model that loads them into a geodatabase, then run it on a second file unchanged.'),
    solutions: ['cad-bim', 'repeat-geoprocessing'],
    videos: ['gq2Ntp9I4zA', 'cGi7CVhiQhE'],
    sources: [{ kind: 'case', title: 'Jacobs: Improving efficiency in complex infrastructure projects', by: 'Esri UK', url: 'https://resource.esriuk.com/esri-resources/jacobs/' }],
  },
  {
    id: 'wsp', name: 'WSP', evidence: 'strong',
    summary: l('أفضل مثال منشور على توحيد المسار قبل أتمتته، مع أرقام قبل وبعد.', 'The best published example of standardising a workflow before automating it, with before and after figures.'),
    flows: [{
      name: l('من خبير واحد إلى فريق كامل (بيانات رادار طرق جليدية)', 'From one expert to a whole team (ice road radar data)'),
      steps: [
        s('standard', 'توضيح السمات أولًا: الكيلومتر، واتجاه المسح، وعلامات المعالجة، والجديد والمحدّث.', 'Clarify attributes first: kilometre posting, survey direction, processing flags, new or updated.'),
        s('govern', 'كتابة قواعد من خبرة الميدان: الإحداثيات، وتسمية الملفات، وتغير المسارات.', 'Write rules from field experience: coordinates, file names, shifting routes.'),
        s('join', 'تحويل المعرفة إلى ArcGIS Pro Tasks بتعليمات وفحوص داخلها.', 'Turn the knowledge into ArcGIS Pro tasks with instructions and checks built in.'),
        s('share', 'منصة ArcGIS Online للمراجعة والاستخدام الميداني.', 'ArcGIS Online as the platform for review and field use.'),
      ],
      result: l('حسب المقال انخفضت خطوات المهمة من 19 إلى 7، والزمن من 9:41 إلى 5:21 دقيقة.', 'The article reports steps falling from 19 to 7 and time from 9:41 to 5:21 minutes.'),
      source: [0],
    }],
    learn: l('وحّد المسار قبل أن تؤتمته. أتمتة عمل غير موحد تثبّت الفوضى.', 'Standardise before you automate. Automating an unsettled process locks in the mess.'),
    exercise: l('صوّر شاشتك وأنت تنفذ مهمة متكررة، وعدّ الخطوات، ثم حولها إلى ArcGIS Pro Task وقس الزمن من جديد مع زميل لم ينفذها من قبل.', 'Record your screen doing a repeat task and count the steps. Turn it into an ArcGIS Pro task, then time a colleague who has never done it.'),
    solutions: ['work-tracking', 'repeat-geoprocessing'],
    videos: ['Z9-zAYTL9B0', 'CPklQfc20Vo', '_iI6wlA0_JA'],
    sources: [
      { kind: 'article', title: 'WSP Automates Arctic GPR Workflow with ArcGIS', by: 'Esri', year: '2026', url: 'https://www.esri.com/en-us/industries/blog/articles/wsp-automates-arctic-gpr-workflow-with-arcgis' },
      { kind: 'article', title: 'Prevent errors, reduce rework: GIS as a tool for AEC project collaboration', by: 'Esri Canada', url: 'https://resources.esri.ca/news-and-updates/prevent-errors-reduce-rework-gis-as-a-tool-for-aec-project-collaboration' },
    ],
  },
  {
    id: 'mott', name: 'Mott MacDonald', evidence: 'medium',
    summary: l('نموذج تشغيل: منصة واحدة للشركة كلها، وبوابة مقيدة لكل مشروع.', 'An operating model: one platform for the whole company and a restricted portal per project.'),
    flows: [{
      name: l('منصة مؤسسية مع بوابات مشاريع', 'Enterprise platform with project portals'),
      steps: [
        s('govern', 'منصة ArcGIS واحدة لكل الموظفين تضم البيانات المرجعية والحكومية المفتوحة.', 'One ArcGIS platform for all staff holds reference and open government data.'),
        s('capture', 'جمع ميداني بتطبيقات الجوال مثل Survey123.', 'Field capture with mobile apps such as Survey123.'),
        s('join', 'بوابة لكل مشروع مرتبطة بـ SharePoint، فتجتمع الخرائط والتقارير والنماذج في مكان واحد.', 'A portal per project tied to SharePoint, so maps, reports and models sit together.'),
        s('share', 'يقتصر الدخول على فريق المشروع، وتُستخدم Story Maps للاستشارات العامة.', 'Access is limited to the project team, with Story Maps for public consultation.'),
      ],
      source: [0],
    }],
    learn: l('افصل البيانات المرجعية المشتركة عن بيانات المشروع المقيدة من اليوم الأول.', 'Separate shared reference data from restricted project data from day one.'),
    exercise: l('ارسم لإدارتك قائمتين: طبقات يراها الجميع، وطبقات لكل مشروع. ثم أنشئ مجموعة مشاركة لكل قائمة.', 'Draw up two lists for your department: layers everyone sees and layers per project. Then create a sharing group for each.'),
    solutions: ['access-control', 'which-version'],
    videos: ['ZnrEuazSS9M', 'GhpJxa3veAw'],
    sources: [{ kind: 'case', title: 'Mott MacDonald case study (PDF)', by: 'Esri UK', year: '2019', url: 'https://resource.esriuk.com/wp-content/uploads/Esri-UK-Mott-MacDonald-11.6.19.pdf' }],
  },
]

export const firmTopics: (L & { q: string })[] = [
  { ar: 'مسار العمل عمومًا', en: 'Workflow in general', q: 'GIS workflow' },
  { ar: 'ربط BIM وGIS', en: 'BIM and GIS', q: 'BIM GIS integration' },
  { ar: 'بيئة البيانات المشتركة', en: 'Common data environment', q: 'common data environment GIS' },
  { ar: 'العمل الميداني', en: 'Field work', q: 'Survey123 Field Maps' },
  { ar: 'جودة البيانات', en: 'Data quality', q: 'GIS data QA QC standards' },
  { ar: 'الدرون والمسح', en: 'Drones and scanning', q: 'drone LiDAR GIS' },
  { ar: 'الأتمتة بايثون', en: 'Python automation', q: 'ArcPy Python GIS automation' },
]

const g = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q)}`

/** Places where firms and their engineers publish how they work, with a ready search for each. */
export const places: { id: string; name: L; find: L; tip: L; link: (firm: string, topic: string) => string }[] = [
  { id: 'esri', name: l('دراسات الحالة لدى Esri', 'Esri case studies'), find: l('مشكلة وأدوات ونتيجة، وغالبًا باسم المشروع.', 'A problem, tools and a result, usually with the project named.'), tip: l('هي مادة تسويقية. خذ منها تسلسل الخطوات، وتعامل مع نسب التوفير بحذر.', 'It is marketing. Take the order of steps and treat savings figures with care.'), link: (f, t) => g(`(site:esri.com OR site:resource.esriuk.com OR site:resources.esri.ca) "${f}" ${t}`) },
  { id: 'au', name: l('Autodesk University', 'Autodesk University'), find: l('محاضرات لمهندسي الشركات مع ملفات PDF للتحميل.', 'Talks by company engineers with PDF handouts.'), tip: l('حمّل Handout قبل الفيديو، ففيه التفاصيل التي لا تُقال.', 'Open the handout before the video; it holds details the talk skips.'), link: (f, t) => g(`site:autodesk.com/autodesk-university "${f}" ${t}`) },
  { id: 'youtube', name: l('يوتيوب: تسجيلات المؤتمرات', 'YouTube conference recordings'), find: l('عروض حية تظهر فيها الشاشات وهيكل البيانات.', 'Live talks that show real screens and data structures.'), tip: l('أوقف الفيديو عند جدول السمات ومخطط النظام. هما أهم لقطتين.', 'Pause on the attribute table and the system diagram. Those are the two key frames.'), link: (f, t) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${f} ${t}`)}` },
  { id: 'linkedin', name: l('منشورات المهندسين في LinkedIn', 'Engineers’ posts on LinkedIn'), find: l('دروس قصيرة ولقطات ومخططات ينشرها العاملون بأنفسهم.', 'Short lessons, screenshots and diagrams shared by staff themselves.'), tip: l('يتطلب تسجيل الدخول. اسأل الكاتب عن المنهجية، ولا تطلب ملفات مشروع.', 'Sign-in needed. Ask the author about method, never for project files.'), link: (f, t) => `https://www.linkedin.com/search/results/content/?keywords=${encodeURIComponent(`${f} ${t}`)}` },
  { id: 'jobs', name: l('إعلانات الوظائف', 'Job adverts'), find: l('المهام والأدوات والمعايير التي تستخدمها الشركة فعلًا الآن.', 'The tasks, tools and standards the company uses right now.'), tip: l('اقرأ قسم المسؤوليات كأنه مخطط عملية. احفظ النص، فالإعلان يُحذف بعد إغلاقه.', 'Read the responsibilities as a process chart. Save the text; adverts vanish once closed.'), link: (f) => g(`"${f}" GIS job responsibilities ArcGIS data standards`) },
  { id: 'pdf', name: l('عروض وأبحاث PDF', 'PDF slides and papers'), find: l('مخططات نظام وهياكل بيانات لا تظهر في المقالات.', 'System diagrams and schemas that articles leave out.'), tip: l('ابحث عن سنة النشر أولًا. الأدوات تتغير، أما منطق الحوكمة فيبقى.', 'Check the year first. Tools change; governance logic lasts.'), link: (f, t) => g(`filetype:pdf "${f}" ${t}`) },
  { id: 'github', name: l('GitHub', 'GitHub'), find: l('أدوات وسكربتات ينشرها مهندسون أو فرق، بكمية محدودة.', 'Tools and scripts from engineers or teams, in modest numbers.'), tip: l('راجع الترخيص قبل إعادة الاستخدام، ولا تفترض أن الكود رسمي.', 'Check the licence before reuse and do not assume the code is official.'), link: (f, t) => `https://github.com/search?type=repositories&q=${encodeURIComponent(`${f} ${t}`)}` },
  { id: 'tender', name: l('وثائق العملاء العامة', 'Public client documents'), find: l('متطلبات تبادل المعلومات ومواصفات GIS التي تلتزم بها الشركات.', 'Information exchange requirements and GIS specifications firms must follow.'), tip: l('غالبًا أدق من أي مقال، لأنها شرط تعاقدي.', 'Often more precise than any article, because they are contractual.'), link: (_, t) => g(`filetype:pdf "exchange information requirements" OR "GIS specification" infrastructure ${t}`) },
]
