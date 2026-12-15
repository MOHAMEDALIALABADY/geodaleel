import type { L, Level } from '../lib/types'

export interface Path {
  id: string
  level: Level
  title: L
  goal: L
  videos: string[]
}

export const paths: Path[] = [
  { id: 'start-ar', level: 'beginner', title: { ar: 'البداية بالعربي', en: 'Start in Arabic' }, goal: { ar: 'تفتح QGIS، تبني مشروعًا، وتفهم قاعدة البيانات الجغرافية.', en: 'Open QGIS, build a project and understand a geodatabase.' }, videos: ['gPC9C9Ld9LE', '_sNw9a4eRp4', 'D7KY9eNIlRo', 'Hm82g-DUFlU'] },
  { id: 'models', level: 'beginner', title: { ar: 'نماذج المعالجة بلا كود', en: 'No-code geoprocessing models' }, goal: { ar: 'تحوّل مهمة متكررة إلى أداة يستخدمها غيرك.', en: 'Turn a repeat task into a tool others can run.' }, videos: ['fXW1sTzc-ng', 'w8mdhD3dxDo', 'VWP84nRvTvg', 'U8CBwO3nqN8', 'BOBWSPmcUms'] },
  { id: 'field', level: 'beginner', title: { ar: 'من الورق إلى الميدان الرقمي', en: 'From paper to digital field work' }, goal: { ar: 'تطلق نموذجًا ميدانيًا يعمل حتى دون شبكة.', en: 'Launch a field form that works even offline.' }, videos: ['mxwF0k39fG0', 'qoCbCRHHhHU', '1XkyO_mxU1k', 'dG8hPA4bKUw', '9XPlFgQFku4', 'KL1qfHojkwQ'] },
  { id: 'webhooks', level: 'advanced', title: { ar: 'ربط النماذج بالأنظمة', en: 'Connect forms to other systems' }, goal: { ar: 'يصل كل بلاغ إلى الشخص والنظام الصحيحين تلقائيًا.', en: 'Every report reaches the right person and system on its own.' }, videos: ['V2-JNOXTbpo', 'ehZWx5T2m2g', '4Gi6cEQtscc'] },
  { id: 'python', level: 'intermediate', title: { ar: 'بايثون لمستخدم ArcGIS', en: 'Python for ArcGIS users' }, goal: { ar: 'تكتب أداة ArcPy وتشغّل دفترًا مجدولًا.', en: 'Write an ArcPy tool and run a scheduled notebook.' }, videos: ['ntGIhsf-qrw', '_aHw_dIlIOY', 'nPUkTyDaIhg', 'VDp6jwxW5h4', 'OQ80JcPn1c4', 'QYRPH71TgV0', 'wOe-eL5YT3w'] },
  { id: 'quality', level: 'intermediate', title: { ar: 'بيانات بلا أخطاء متكررة', en: 'Data without repeat errors' }, goal: { ar: 'تمنع الخطأ عند المصدر وتفحص قبل التسليم.', en: 'Block errors at the source and check before delivery.' }, videos: ['0ZX0KbD4kQ8', '5D-_jF3dTQY', 'DHl_POjJ1LA', 'cLIPC_K76Y8', 'QPV_ydeoVY0', 'TFsaYAmuBXE'] },
  { id: 'dashboards', level: 'beginner', title: { ar: 'لوحات وتطبيقات للإدارة', en: 'Dashboards and apps for managers' }, goal: { ar: 'تبني لوحة واضحة ثم تطبيقًا حولها.', en: 'Build a clear dashboard, then an app around it.' }, videos: ['FhIIHsgC4CQ', 'rni0vTLodZE', 'P4x035teP78', 'zQMBhtQOwwY', '2aGG-Mbvr0w', 'CJQjBSxd9Ok'] },
  { id: 'geodatabase', level: 'advanced', title: { ar: 'قاعدة البيانات المؤسسية', en: 'The enterprise geodatabase' }, goal: { ar: 'تنشئها على SQL Server وتدير النسخ والصلاحيات.', en: 'Create it on SQL Server and manage versions and permissions.' }, videos: ['D7KY9eNIlRo', 'T_5B5KIK95A', 'o6Waacy8J6A', 'QX1tNECBJZs', 'vyBjuoVhoD8', 'p19PqDRwvv4', 'a_hOuawEQxY'] },
  { id: 'enterprise', level: 'advanced', title: { ar: 'إدارة ArcGIS Enterprise', en: 'ArcGIS Enterprise administration' }, goal: { ar: 'تثبّت النشر الأساسي وتفهم الخدمات وتخطط للترحيل.', en: 'Install a base deployment, understand services and plan a migration.' }, videos: ['eDk_q-TQtmo', 'A2dVFQQSw9A', 'c9710C10wXA', 'BXPelZ7pysg', '5gt-zRXiFQ4'] },
  { id: 'opensource', level: 'intermediate', title: { ar: 'المكدس مفتوح المصدر', en: 'The open source stack' }, goal: { ar: 'تعالج وتخزن وتحلل دون رخصة تجارية.', en: 'Process, store and analyse without a commercial licence.' }, videos: ['eZb5VLTc9-o', 'RlGluu9MkKE', 'X-LvGvNor4E', 'FKzw9HJ6XYA', 'PxI0w32AHKI', '0mWgVVH_dos'] },
  { id: 'geoai', level: 'advanced', title: { ar: 'الصور والتعلّم العميق', en: 'Imagery and deep learning' }, goal: { ar: 'تستخرج المعالم من الصور وتقيّم دقتها.', en: 'Extract features from imagery and judge their accuracy.' }, videos: ['DCVMqDqdq9c', 'Rg6k4TdwLE8', '20ZMPALFAE0', 'g0FDARaciiI', '6pqvhmSFllg'] },
  { id: 'roads', level: 'intermediate', title: { ar: 'GIS لمشاريع الطرق', en: 'GIS for road projects' }, goal: { ar: 'تربط عيوب الطريق بالكيلومتر وتخرجها في لوحات.', en: 'Tie road defects to chainage and publish them as map sheets.' }, videos: ['tgTxs35Xrds', 'iuk6q1USHKM', 'NGGK__Vvfh4', 'HcESlqEBebU', '38FOgejdSRU'] },
  { id: 'coordinates', level: 'intermediate', title: { ar: 'الإحداثيات بلا إزاحة', en: 'Coordinates without shifts' }, goal: { ar: 'تشخّص أي إزاحة وتختار التحويل الصحيح.', en: 'Diagnose any shift and choose the right transformation.' }, videos: ['OtSh8yZxD1g', 'HL3sBOsysk0', '8g2XOtj6DkE', 'BDEwgALrL68', 'xoUNfKtoz4k', 'Kwk5ndihFd0'] },
  { id: 'operations', level: 'advanced', title: { ar: 'تشغيل Enterprise بثقة', en: 'Running Enterprise with confidence' }, goal: { ar: 'تنسخ وتستعيد وتؤمّن وتسرّع النظام.', en: 'Back up, restore, secure and speed up the system.' }, videos: ['hXgWHoVxdJI', 'JIutVBlcOaA', 'pP0tbxFeYAE', 'YeCv1RP862g', 'sbcQVlA-U6U', 'jys3PD3tzmY', 'OMZD7XknYAE'] },
  { id: 'analysis', level: 'intermediate', title: { ar: 'تحليل مكاني يدعم القرار', en: 'Spatial analysis that supports decisions' }, goal: { ar: 'تحلل السيول والملاءمة والتغير، وتعرف حدود النتيجة.', en: 'Analyse floods, suitability and change, and know the limits.' }, videos: ['J7M7aFXTWpg', '0DVVihogMQ0', 'g20DwQ1hNY4', 'FX2u5GeWytw', 'jWjets9L3xI', 'VE8qESy_G14', '_j5yLjjGS9c'] },
]
