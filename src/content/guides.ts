import type { L } from '../lib/types'

export interface Outcome { pick: L; why: L; solution: string }
export interface Choice { text: L; to: string | Outcome }
export interface Guide { id: string; title: L; start: string; asks: Record<string, { text: L; choices: Choice[] }> }

const l = (ar: string, en: string): L => ({ ar, en })
const c = (ar: string, en: string, to: string | Outcome): Choice => ({ text: l(ar, en), to })
const o = (pick: L, why: L, solution: string): Outcome => ({ pick, why, solution })

export const guides: Guide[] = [
  {
    id: 'store', title: l('أين أخزّن البيانات؟', 'Where should the data live?'), start: 'editors',
    asks: {
      editors: { text: l('كم شخصًا يعدل الطبقة نفسها في اليوم نفسه؟', 'How many people edit the same layer on the same day?'), choices: [
        c('شخص واحد', 'One', 'share'), c('أكثر من شخص', 'More than one', 'review'),
      ] },
      share: { text: l('من يحتاج رؤيتها؟', 'Who needs to see it?'), choices: [
        c('أنا أو فريقي على الشبكة', 'Me or my team on the network', 'esri'),
        c('مستخدمون عبر الويب أو الجوال', 'Web or mobile users', o(l('طبقة مستضافة Hosted Feature Layer', 'Hosted feature layer'), l('تحرير ومشاركة عبر الويب دون إدارة قاعدة بيانات. خطط للنسخ الاحتياطي بنفسك.', 'Web editing and sharing with no database to run. Plan your own backups.'), 'layer-backup')),
      ] },
      esri: { text: l('هل يستخدم كل من يفتحها برامج Esri؟', 'Does everyone who opens it use Esri software?'), choices: [
        c('نعم', 'Yes', o(l('File Geodatabase', 'File geodatabase'), l('تدعم النطاقات والطوبولوجيا وقواعد السمات، وهي أفضل من Shapefile في كل شيء تقريبًا.', 'Supports domains, topology and attribute rules, and beats shapefiles at almost everything.'), 'which-version')),
        c('لا', 'No', o(l('GeoPackage', 'GeoPackage'), l('ملف واحد بمعيار مفتوح من OGC يقرؤه QGIS وArcGIS.', 'One file in an open OGC standard that QGIS and ArcGIS both read.'), 'no-licence')),
      ] },
      review: { text: l('هل يجب مراجعة التعديل قبل أن يراه الآخرون؟', 'Must edits be reviewed before others see them?'), choices: [
        c('لا، يظهر فورًا', 'No, show at once', o(l('طبقة ويب مع تتبع المحررين', 'Web layer with editor tracking'), l('أبسط حل متعدد المحررين. آخر حفظ يطغى، فوزّع المناطق بين المحررين.', 'The simplest multi-editor setup. The last save wins, so split areas between editors.'), 'access-control')),
        c('نعم', 'Yes', 'how'),
      ] },
      how: { text: l('كيف يتصل المحررون بالبيانات؟', 'How do editors connect?'), choices: [
        c('خدمات ويب عبر ArcGIS Enterprise', 'Web services through ArcGIS Enterprise', o(l('قاعدة مؤسسية مع Branch Versioning', 'Enterprise geodatabase with branch versioning'), l('مصمم للتحرير عبر الخدمات، ولازم لسير عمل Utility Network وParcel Fabric متعدد المستخدمين. احمِ Default.', 'Designed for editing through services, and used for multi-user Utility Network and Parcel Fabric work. Protect Default.'), 'multi-editor')),
        c('اتصال مباشر بقاعدة البيانات', 'Direct database connection', o(l('قاعدة مؤسسية مع النسخ التقليدي', 'Enterprise geodatabase with traditional versioning'), l('يناسب فرق المكتب على شبكة سريعة. التزم بالمصالحة وCompress دوريًا.', 'Suits office teams on a fast network. Reconcile and compress on a schedule.'), 'multi-editor')),
      ] },
    },
  },
  {
    id: 'field', title: l('أي تطبيق للعمل الميداني؟', 'Which field app?'), start: 'accuracy',
    asks: {
      accuracy: { text: l('ما الدقة الأفقية المطلوبة؟', 'What horizontal accuracy do you need?'), choices: [
        c('أمتار قليلة تكفي', 'A few metres is fine', 'centre'),
        c('أقل من متر', 'Under a metre', o(l('Field Maps مع مستقبل GNSS خارجي', 'Field Maps with an external GNSS receiver'), l('دقة الجوال وحده لا تكفي. سجّل نوع التصحيح وحقول الدقة مع كل نقطة.', 'A phone alone cannot do it. Record the correction type and accuracy fields with every point.'), 'crs-shift')),
        c('سنتيمترات لأغراض تعاقدية', 'Centimetres, for contract use', o(l('رفع مساحي معتمد ثم استيراد', 'Certified survey, then import'), l('هذا عمل مساحي لا جمع بيانات GIS. اربطه بالمرجع الوطني ونقاط الضبط.', 'This is surveying, not GIS data collection. Tie it to the national frame and control points.'), 'cad-bim')),
      ] },
      centre: { text: l('ما الذي يبدأ به المراقب؟', 'What does the inspector start from?'), choices: [
        c('أسئلة يجيب عنها', 'Questions to answer', o(l('Survey123', 'Survey123'), l('الأفضل للنماذج الطويلة والشروط والحسابات والتقارير.', 'Best for long forms, conditions, calculations and reports.'), 'paper-forms')),
        c('أصل موجود على الخريطة', 'An existing asset on the map', 'signal'),
      ] },
      signal: { text: l('هل توجد شبكة في الموقع؟', 'Is there a signal on site?'), choices: [
        c('غالبًا نعم', 'Mostly yes', o(l('Field Maps', 'Field Maps'), l('يبدأ من الخريطة ويعدل الأصل نفسه بدل إنشاء سجل منفصل.', 'Starts from the map and edits the asset itself rather than creating a separate record.'), 'paper-forms')),
        c('ضعيفة أو معدومة', 'Weak or none', o(l('Field Maps بمناطق دون اتصال', 'Field Maps with offline areas'), l('جهّز مناطق صغيرة مسبقًا، وزامن يوميًا.', 'Prepare small areas in advance and sync daily.'), 'offline-crews')),
      ] },
    },
  },
  {
    id: 'automate', title: l('كيف أؤتمت هذه المهمة؟', 'How should I automate this?'), start: 'when',
    asks: {
      when: { text: l('متى يجب أن تعمل؟', 'When should it run?'), choices: [
        c('لحظة تعديل العنصر', 'The moment a feature is edited', o(l('قواعد السمات Attribute Rules', 'Attribute rules'), l('تعمل داخل قاعدة البيانات مهما كان التطبيق. أبقها قصيرة حتى لا يبطؤ التحرير.', 'They run in the geodatabase whatever the app. Keep them short so editing stays fast.'), 'unique-ids')),
        c('عند وصول نموذج أو بلاغ', 'When a form or report arrives', o(l('Webhook مع Power Automate', 'Webhook with Power Automate'), l('يربط الحدث بالبريد أو Teams أو نظام آخر خلال دقائق.', 'Links the event to email, Teams or another system within minutes.'), 'report-alerts')),
        c('حسب جدول أو عند الطلب', 'On a schedule or on demand', 'where'),
      ] },
      where: { text: l('أين البيانات؟', 'Where is the data?'), choices: [
        c('ArcGIS Online أو البوابة', 'ArcGIS Online or the portal', o(l('ArcGIS Notebooks مجدولة', 'Scheduled ArcGIS Notebooks'), l('يعمل في السحابة دون جهاز مفتوح. راقب استهلاك Credits.', 'Runs in the cloud with no machine left on. Watch credit use.'), 'layer-backup')),
        c('ملفات أو قاعدة بيانات محلية', 'Local files or database', 'who'),
        c('أنظمة وصيغ متعددة', 'Several systems and formats', o(l('FME', 'FME'), l('مصمم لتحويل الصيغ والهياكل. يحتاج رخصة، فاحسب العائد أولًا.', 'Built for format and schema translation. It needs a licence, so run the numbers first.'), 'mixed-formats')),
      ] },
      who: { text: l('من سيصون الحل بعدك؟', 'Who will maintain it after you?'), choices: [
        c('شخص لا يكتب كودًا', 'Someone who does not code', o(l('ModelBuilder', 'ModelBuilder'), l('مرئي وسهل التسليم. مناسب حتى تكثر الشروط والتفرعات.', 'Visual and easy to hand over. Good until conditions and branches pile up.'), 'repeat-geoprocessing')),
        c('شخص يعرف بايثون', 'Someone who knows Python', o(l('سكربت ArcPy مع سجل أخطاء', 'ArcPy script with an error log'), l('أفضل للتكرار والشروط. احفظه في Git واكتب ملف تشغيل واضح.', 'Better for loops and conditions. Keep it in Git with a clear run guide.'), 'map-book')),
      ] },
    },
  },
  {
    id: 'shift', title: l('لماذا لا تنطبق الطبقات؟', 'Why do my layers not line up?'), start: 'size',
    asks: {
      size: { text: l('كم مقدار الإزاحة تقريبًا؟', 'Roughly how big is the shift?'), choices: [
        c('الطبقة قرب خليج غينيا (0,0) أو خارج العالم', 'The layer sits near 0,0 or off the world', o(l('تعريف نظام الإحداثيات خاطئ أو مفقود', 'Coordinate system label missing or wrong'), l('أرقام مترية معرّفة كدرجات أو العكس. استخدم Define Projection بعد التأكد من المصدر.', 'Metres labelled as degrees, or the reverse. Use Define Projection after confirming with the source.'), 'crs-shift')),
        c('مئات الكيلومترات شرقًا أو غربًا', 'Hundreds of kilometres east or west', o(l('منطقة UTM خاطئة', 'Wrong UTM zone'), l('الأرقام نفسها صالحة في كل منطقة UTM. جرّب المنطقة المجاورة في أداة الإحداثيات.', 'The same numbers are valid in every UTM zone. Try the neighbouring zone in the coordinate tool.'), 'crs-shift')),
        c('عشرات إلى مئات الأمتار', 'Tens to hundreds of metres', 'steady'),
        c('أقل من عشرة أمتار', 'Under ten metres', 'steady2'),
      ] },
      steady: { text: l('هل المقدار والاتجاه ثابتان في كل المنطقة؟', 'Are size and direction the same everywhere?'), choices: [
        c('نعم', 'Yes', o(l('تحويل جيوديسي مفقود بين مرجعين', 'Missing datum transformation'), l('مثل خلط عين العبد مع WGS 84. أعد الإسقاط مع تحويل جيوديسي صريح.', 'Such as mixing Ain el Abd with WGS 84. Reproject with an explicit transformation.'), 'crs-shift')),
        c('لا، تتغير من مكان لآخر', 'No, it varies', o(l('إرجاع جغرافي ضعيف أو صورة غير مصححة', 'Weak georeferencing or unrectified imagery'), l('أعد الإرجاع بنقاط موزعة على الأطراف والوسط، وراجع البواقي.', 'Georeference again with points across the edges and centre, and check residuals.'), 'cad-bim')),
      ] },
      steady2: { text: l('هل الإزاحة في اتجاه واحد ثابت؟', 'Is the shift in one steady direction?'), choices: [
        c('نعم', 'Yes', o(l('تحويل تقريبي أو اختلاف إطار مرجعي', 'Approximate transformation or frame difference'), l('استخدم تحويلًا أدق، وتحقق من حقبة الإطار المرجعي لمصادر GNSS.', 'Use a more accurate transformation and check the reference frame epoch of GNSS sources.'), 'crs-shift')),
        c('لا، عشوائية', 'No, it is random', o(l('هذه دقة المصدر نفسه', 'That is the accuracy of the source'), l('ليست خطأ إحداثيات. احسب RMSE في أداة الدقة، ووثّقها في الوصف.', 'Not a coordinate fault. Work out RMSE in the accuracy tool and record it in the metadata.'), 'which-version')),
      ] },
    },
  },
]
