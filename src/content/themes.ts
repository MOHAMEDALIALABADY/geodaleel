import type { L } from '../lib/types'

/** One page per subject. Gathers Esri videos by workflow and library videos by topic, whatever the country. */
export interface Theme { id: string; title: L; about: L; flows: string[]; topics: string[] }
const t = (id: string, ar: string, en: string, aboutAr: string, aboutEn: string, flows: string[], topics: string[] = []): Theme =>
  ({ id, title: { ar, en }, about: { ar: aboutAr, en: aboutEn }, flows, topics })

export const themes: Theme[] = [
  t('start', 'البداية مع ArcGIS Pro', 'Start with ArcGIS Pro', 'المشروع الأول، والتحرير، والانتقال من ArcMap.', 'First project, editing and moving from ArcMap.', ['pro-start', 'pro-tips', 'edit', 'migrate']),
  t('data', 'قواعد البيانات والجودة', 'Databases and quality', 'تصميم القاعدة، والقوائم، والقواعد، والإحداثيات، وربط الجداول.', 'Schema, domains, rules, coordinates and joins.', ['gdb', 'entgdb', 'rules', 'join', 'georef'], ['geodatabase', 'quality', 'geodesy']),
  t('field', 'العمل الميداني', 'Field work', 'Survey123 وField Maps وQuickCapture من المكتب إلى الشارع.', 'Survey123, Field Maps and QuickCapture, from office to street.', ['survey', 'field'], ['field']),
  t('dashboards', 'اللوحات', 'Dashboards', 'لوحات متابعة تجيب عن سؤال الإدارة.', 'Dashboards that answer the management question.', ['dashboard']),
  t('apps', 'تطبيقات الويب والقصص', 'Web apps and stories', 'Experience Builder وInstant Apps وHub وStoryMaps.', 'Experience Builder, Instant Apps, Hub and StoryMaps.', ['webapp', 'hub', 'story'], ['apps']),
  t('maps', 'رسم الخرائط وإخراجها', 'Map making', 'الرموز والتسميات والتخطيط وخرائط الويب وArcade.', 'Symbols, labels, layouts, web maps and Arcade.', ['symbology', 'labels', 'layout', 'webmap', 'arcade'], ['cartography']),
  t('analysis', 'التحليل المكاني', 'Spatial analysis', 'التراكب، والإحصاء، والمؤشرات، والرؤية، واختيار المواقع.', 'Overlay, statistics, indices, visibility and site choice.', ['overlay', 'stats', 'raster', 'visibility', 'business'], ['analysis']),
  t('roads', 'الطرق والمرافق والشبكات', 'Roads, utilities and networks', 'المسارات، وشبكات المياه والكهرباء والسيول، ومحاكاة الغمر.', 'Routing, water, power and storm networks, flood simulation.', ['network', 'utility', 'flood'], ['roads', 'networks']),
  t('geoai', 'الصور والتعلّم العميق', 'Imagery and deep learning', 'استخراج المعالم، والتصنيف، وإدارة الصور.', 'Feature extraction, classification and image libraries.', ['deep', 'classify', 'imagery'], ['imagery']),
  t('drones', 'الدرون وLiDAR', 'Drones and LiDAR', 'من الطيران إلى النموذج والكميات.', 'From flight to model and volumes.', ['drone', 'lidar']),
  t('three-d', 'ثلاثي الأبعاد والتوأم الرقمي', '3D and digital twins', 'المشاهد، وBIM، وUrban، وخرائط المباني من الداخل.', 'Scenes, BIM, Urban and indoor maps.', ['scene', 'urban', 'twin', 'bim', 'indoors']),
  t('ai', 'مساعدات الذكاء الاصطناعي', 'AI assistants', 'المساعدات والوكلاء وMCP والرسم المعرفي.', 'Assistants, agents, MCP and knowledge graphs.', ['ai', 'knowledge'], ['ai']),
  t('automation', 'الأتمتة والربط', 'Automation and integration', 'ModelBuilder وبايثون والربط مع إكسل وSAP وPower Automate.', 'ModelBuilder, Python and links to Excel, SAP and Power Automate.', ['model', 'python', 'integrate'], ['models', 'python', 'integration']),
  t('enterprise', 'إدارة Enterprise والنشر', 'Enterprise and publishing', 'التثبيت، والأمان، والأعضاء، والنشر، والبيانات اللحظية والضخمة.', 'Deployment, security, members, publishing, real-time and big data.', ['enterprise', 'ops', 'admin', 'publish', 'realtime', 'bigdata'], ['enterprise', 'realtime']),
  t('management', 'التخطيط والإدارة', 'Planning and management', 'خطة GIS، والعقار البلدي، ومتابعة الجديد، وعمل الشركات.', 'GIS plans, municipal parcels, updates and how firms work.', ['strategy', 'cadastre', 'news'], ['workflow', 'firms']),
  t('opensource', 'المصادر المفتوحة', 'Open source', 'QGIS وPostGIS وما حولهما.', 'QGIS, PostGIS and friends.', [], ['opensource']),
]
export const themeById = new Map(themes.map((x) => [x.id, x]))
