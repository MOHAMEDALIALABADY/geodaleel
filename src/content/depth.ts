import type { L } from '../lib/types'

/** What an experienced practitioner would add to each solution. Keyed by solution id. */
export interface Depth {
  avoid: L
  need: L
  insight: L
}
const d = (avoid: [string, string], need: [string, string], insight: [string, string]): Depth => ({
  avoid: { ar: avoid[0], en: avoid[1] },
  need: { ar: need[0], en: need[1] },
  insight: { ar: insight[0], en: insight[1] },
})

export const depth: Record<string, Depth> = {
  'paper-forms': d(
    ['النموذج الورقي نفسه غير متفق عليه. الرقمنة تثبّت الخلاف ولا تحله.', 'The paper form itself is still disputed. Going digital freezes the dispute.'],
    ['حساب لكل مراقب، جوال بموقع مفعّل، وقوائم اختيار معتمدة.', 'An account per inspector, phones with location on, and approved choice lists.'],
    ['سجّل دقة الموقع مع كل نقطة. نقطة بدقة 15 مترًا لا تحدد أي غطاء من غطاءين متجاورين.', 'Store location accuracy with every point. A 15 m fix cannot tell two neighbouring covers apart.'],
  ),
  'report-alerts': d(
    ['لا يوجد مسؤول محدد لكل نوع بلاغ. التنبيه سيصل ولن يتحرك أحد.', 'No one owns each report type. The alert will arrive and nothing will move.'],
    ['مالك للنموذج يملك صلاحية Webhook، وحساب Power Automate مناسب.', 'A form owner with webhook rights and a suitable Power Automate account.'],
    ['قس زمن الإغلاق لا زمن الإرسال. كثرة التنبيهات تجعل الناس تتجاهلها، فابدأ بالأولوية العالية فقط.', 'Measure time to close, not time to send. Too many alerts get ignored, so start with high priority only.'],
  ),
  'offline-crews': d(
    ['الانقطاع نادر وقصير. الحفظ المؤقت في التطبيق قد يكفيك.', 'Outages are rare and short. The app’s own outbox may be enough.'],
    ['طبقات مهيأة للمزامنة، مساحة على الأجهزة، وخطة تقسيم نطاقات.', 'Sync-ready layers, free space on devices and a zoning plan.'],
    ['المرفقات هي ما يُفشل المزامنة غالبًا. حدد عدد الصور وحجمها، وزامن يوميًا لا أسبوعيًا.', 'Attachments are what usually break sync. Cap photo count and size, and sync daily, not weekly.'],
  ),
  'repeat-geoprocessing': d(
    ['الخطوات تتغير كل مرة حسب حكمك. هذا عمل تحليلي لا روتين.', 'The steps change each time with your judgement. That is analysis, not routine.'],
    ['بيانات إدخال بالهيكل نفسه كل مرة، ومكان ثابت للمخرجات.', 'Inputs with the same schema every time and a fixed output location.'],
    ['أضف خطوة تتحقق من عدد السجلات قبل الكتابة فوق الناتج القديم. النموذج المجدول ينفذ الخطأ بالانتظام نفسه.', 'Add a record-count check before overwriting old output. A scheduled model repeats mistakes just as reliably.'],
  ),
  'data-errors': d(
    ['لا توجد مواصفة بيانات مكتوبة. لا تستطيع الفحص أمام معيار غير موجود.', 'There is no written data specification. You cannot check against a standard that does not exist.'],
    ['مواصفة معتمدة، قاعدة بيانات جغرافية، وGlobalID للطبقات.', 'An approved specification, a geodatabase and GlobalIDs.'],
    ['افصل بين قواعد تمنع الحفظ وقواعد تنبّه فقط. إذا منعت كل شيء فسيدخل المحرر قيمًا وهمية ليتجاوز القاعدة.', 'Separate rules that block from rules that warn. Block everything and editors will enter fake values to get through.'],
  ),
  'unique-ids': d(
    ['الكود الحالي مستخدم في عقود أو أنظمة أخرى. أنشئ حقلًا جديدًا ولا تستبدله.', 'The current code lives in contracts or other systems. Add a new field, do not replace it.'],
    ['صيغة معتمدة، وقاعدة بيانات تدعم Sequence.', 'An approved format and a geodatabase that supports sequences.'],
    ['لا تضع معنى قابلًا للتغير داخل المعرّف. إذا كان الكود يحمل اسم الحي ثم تغيرت حدوده، يصبح الكود كاذبًا.', 'Keep changeable meaning out of the identifier. If it carries a district and the boundary moves, the code becomes a lie.'],
  ),
  'map-book': d(
    ['كل لوحة تحتاج تصميمًا مختلفًا. السلسلة تناسب التخطيط المتكرر.', 'Every sheet needs its own design. A series suits a repeated layout.'],
    ['طبقة فهرس نظيفة، وقالب معتمد يحمل نظام الإحداثيات والتاريخ والمصدر.', 'A clean index layer and an approved template showing coordinate system, date and source.'],
    ['اطبع لوحة واحدة على الورق بالحجم الحقيقي. ما يبدو واضحًا على الشاشة قد لا يُقرأ عند 1:5000.', 'Print one sheet at true size. What reads well on screen may be illegible at 1:5000.'],
  ),
  'multi-editor': d(
    ['محرر واحد فقط يعدل، والباقون يشاهدون. طبقة مستضافة أو File Geodatabase أبسط.', 'Only one person edits and the rest view. A hosted layer or file geodatabase is simpler.'],
    ['ArcGIS Pro بترخيص Standard أو Advanced، وSQL Server، ومسؤول قاعدة بيانات. Branch يتطلب ArcGIS Enterprise أيضًا.', 'ArcGIS Pro Standard or Advanced, SQL Server and a database owner. Branch versioning also needs ArcGIS Enterprise.'],
    ['في Branch لا يوجد كشف تعارض عند التحرير مباشرة على Default، وآخر حفظ يطغى على ما قبله. احمِ Default واجعل التحرير في نسخ مسماة.', 'With branch versioning, editing Default directly has no conflict detection and the last save wins. Protect Default and edit in named versions.'],
  ),
  'layer-backup': d(
    ['الطبقة نسخة منشورة من قاعدة بيانات لديك. انسخ المصدر بدلًا منها.', 'The layer is a published copy of a database you hold. Back up the source instead.'],
    ['صلاحية إنشاء Notebooks وجدولتها، ومكان تخزين خارج المنظمة نفسها.', 'Rights to create and schedule notebooks, and storage outside the same organisation.'],
    ['نسخة داخل الحساب نفسه لا تحميك من حذف الحساب أو اختراقه. احتفظ بنسخة في مكان آخر.', 'A copy in the same account does not protect you if that account is deleted or breached. Keep one elsewhere.'],
  ),
  'manager-report': d(
    ['البيانات لا تُحدّث يوميًا. ستعرض اللوحة أرقامًا قديمة بمظهر حديث.', 'The data is not updated daily. The dashboard will show stale numbers in a fresh coat.'],
    ['حقل حالة موحد، وتعريف مكتوب لكلمة «منجز».', 'One status field and a written definition of “done”.'],
    ['اعرض تاريخ آخر تحديث في أعلى اللوحة. وعرّف كل مؤشر كتابيًا، فأغلب خلافات الاجتماعات على التعريف لا الرقم.', 'Show the last update date at the top. Define every indicator in writing; most meeting disputes are about definitions, not numbers.'],
  ),
  'mixed-formats': d(
    ['لديك ملفان في السنة. النقل اليدوي المنظم أرخص من بناء مسار.', 'You get two files a year. Careful manual loading is cheaper than a pipeline.'],
    ['هيكل مستهدف ثابت، ونص في العقد يلزم المقاول بالقالب.', 'A fixed target schema and a contract clause that binds contractors to the template.'],
    ['أقوى أداة هنا هي العقد لا البرنامج. اربط قبول المستخلص بقبول ملف البيانات.', 'The strongest tool here is the contract, not the software. Tie payment approval to data acceptance.'],
  ),
  'road-chainage': d(
    ['محاور الطرق نفسها غير معتمدة. أي قياس عليها سيتغير.', 'The road centrelines are not approved yet. Any measure on them will change.'],
    ['محاور نظيفة الاتجاه، ونقطة صفر معتمدة، ولوحات كيلومتر مرفوعة مساحيًا.', 'Centrelines with clean direction, an agreed zero point and surveyed kilometre posts.'],
    ['عند تعديل المسار لا تُعد ترقيم الكيلومترات القديمة. احفظ تاريخ سريان لكل نسخة مسار حتى تبقى تقارير السنوات الماضية صحيحة.', 'When alignment changes, do not renumber history. Keep effective dates per route version so past reports stay true.'],
  ),
  'extract-features': d(
    ['المساحة صغيرة. الرسم اليدوي قد ينتهي قبل تجهيز عينات التدريب.', 'The area is small. Hand digitising may finish before your training samples do.'],
    ['صور بدقة مناسبة لحجم المعلم، وامتداد Image Analyst، ووقت للمراجعة.', 'Imagery sharp enough for the feature, the Image Analyst extension and review time.'],
    ['أبلغ عن نوعي الخطأ منفصلين: ما فات النموذج وما أضافه خطأً. رقم «دقة 95%» وحده قد يخفي فشلًا في المعالم النادرة.', 'Report both error types: what the model missed and what it invented. “95% accuracy” alone can hide failure on rare features.'],
  ),
  'work-tracking': d(
    ['الفريق من ثلاثة أشخاص في غرفة واحدة. قائمة مهام بسيطة تكفي.', 'The team is three people in one room. A simple task list is enough.'],
    ['أنواع مهام محددة، ومسؤول واحد عن المسار.', 'Defined job types and one owner of the workflow.'],
    ['المهام تتوقف بين الخطوات لا داخلها. قس زمن الانتظار عند كل تسليم قبل أن تطلب سرعة أعلى من المحررين.', 'Jobs stall between steps, not inside them. Measure waiting time at each hand-over before asking editors to work faster.'],
  ),
  'no-licence': d(
    ['عملك يعتمد على Utility Network أو النسخ أو خدمات Esri. تكلفة الفصل أعلى من الرخصة.', 'Your work depends on the Utility Network, versioning or Esri services. Splitting costs more than the licence.'],
    ['شخص واحد يتولى الدعم الداخلي، وصيغة تبادل مثل GeoPackage.', 'One person for internal support and an exchange format such as GeoPackage.'],
    ['ابدأ بمراجعة الرخص الحالية. كثير من المؤسسات تدفع لرخص لم يفتحها أحد منذ أشهر.', 'Start by auditing current licences. Many organisations pay for seats nobody has opened in months.'],
  ),
  'crs-shift': d(
    ['الإزاحة أقل من دقة المصدر. أنت تطارد ضوضاء لا خطأ.', 'The shift is below source accuracy. You are chasing noise, not an error.'],
    ['معرفة مرجع كل مصدر كتابيًا، ونقاط تحقق مستقلة.', 'Each source’s datum in writing and independent check points.'],
    ['في السعودية حل KSA-GRF17 محل عين العبد 1970 وMTRF-2000 كمرجع وطني. المخططات القديمة غالبًا على عين العبد، فاسأل عن سنة المخطط قبل البرنامج.', 'In Saudi Arabia KSA-GRF17 replaced Ain el Abd 1970 and MTRF-2000. Old plans are often on Ain el Abd, so ask the plan’s year before opening software.'],
  ),
  'cad-bim': d(
    ['تحتاج صورة خلفية فقط. أضف الملف كما هو ولا تحوله.', 'You only need a backdrop. Add the file as is and skip conversion.'],
    ['ملف أصلي لا PDF، ونقاط ضبط، وجدول مطابقة طبقات.', 'The native file rather than a PDF, control points and a layer mapping table.'],
    ['ضع متطلبات تسليم GIS في عقد التصميم. طلبها بعد التنفيذ يكلف أضعافًا، ويأتي مخطط «كما نُفذ» نسخة من التصميم.', 'Write GIS delivery needs into the design contract. Asking after construction costs far more, and the as-built arrives as a copy of the design.'],
  ),
  'slow-services': d(
    ['مستخدم واحد يشتكي. افحص شبكته وجهازه أولًا.', 'One user is complaining. Check their network and device first.'],
    ['صلاحية على الخادم وقاعدة البيانات، وخط أساس مقاس.', 'Access to server and database, and a measured baseline.'],
    ['غيّر شيئًا واحدًا ثم قس. من يغير خمسة أشياء معًا لا يعرف أيها نفع، ولا أيها سيضره لاحقًا.', 'Change one thing, then measure. Change five and you will not know which helped, or which will hurt later.'],
  ),
  'disaster-recovery': d(
    ['تستخدم ArcGIS Online فقط. راجع حل النسخ الاحتياطي للطبقات بدلًا من هذا.', 'You only use ArcGIS Online. See the layer backup solution instead.'],
    ['مساحة تخزين مستقلة، وبيئة اختبار، وموافقة الإدارة على زمن التوقف.', 'Separate storage, a test environment and management’s agreed downtime.'],
    ['النسخة التي لم تُستعد ليست نسخة احتياطية، بل أمل. حدد تاريخ تجربة الاستعادة في التقويم قبل أن تكتب السكربت.', 'A backup never restored is a hope, not a backup. Put the restore test in the calendar before you write the script.'],
  ),
  'access-control': d(
    ['لا يوجد سبب للتأجيل. ابدأ بفحص الطبقات العامة القابلة للتحرير اليوم.', 'There is no good reason to wait. Check public editable layers today.'],
    ['حساب مسؤول، وتصنيف بيانات معتمد من جهتك.', 'An administrator account and your organisation’s approved data classification.'],
    ['راجع متطلبات جهتك وتصنيف البيانات الوطني قبل نشر طبقات البنية التحتية. طبقتان عاديتان قد تصبحان حساستين إذا جُمعتا.', 'Check your organisation’s rules and national data classification before publishing infrastructure layers. Two harmless layers can be sensitive once combined.'],
  ),
  'which-version': d(
    ['تنتظر شراء نظام كتالوج. جدول بسيط بعشر طبقات يحل معظم المشكلة الآن.', 'You are waiting to buy a catalogue system. A ten-row table solves most of it now.'],
    ['قرار إداري بالمالك لكل طبقة. هذا ليس قرارًا تقنيًا.', 'A management decision on who owns each layer. This is not a technical choice.'],
    ['كلمة «نهائي» في اسم ملف تعني أن القرار لم يُتخذ. الاعتماد حقل وتاريخ ومالك، وليس اسم ملف.', '“Final” in a file name means no decision was made. Approval is a field, a date and an owner, not a file name.'],
  ),
  'network-trace': d(
    ['تحتاج خريطة وجرد أطوال فقط. طبقات عادية نظيفة تكفي.', 'You only need a map and a length inventory. Clean ordinary layers will do.'],
    ['بيانات اتصال واتجاه، وفريق تشغيل يراجع. Utility Network يتطلب ArcGIS Enterprise.', 'Connectivity and flow direction, and operations staff to review. The Utility Network needs ArcGIS Enterprise.'],
    ['المنسوب أهم سمة في شبكات الجاذبية وأكثرها نقصًا. خط بلا منسوب رسم وليس شبكة.', 'Invert level matters most in gravity networks and is missing most often. A pipe without it is a drawing, not a network.'],
  ),
  'flood-spots': d(
    ['سبب التجمع معروف: مصيدة مسدودة. نظفها ثم راقب قبل أن تنمذج.', 'The cause is known: a blocked catch basin. Clean it and watch before modelling.'],
    ['نموذج ارتفاعات دقيق وحديث، وسجل بلاغات بتواريخ ومواقع.', 'A recent, detailed elevation model and dated, located reports.'],
    ['افصل بين نقطة تغرق لانخفاضها ونقطة تغرق لانسداد التصريف. الأولى تحتاج حلًا إنشائيًا والثانية تحتاج صيانة.', 'Separate spots that flood because they are low from spots that flood because drains block. One needs construction, the other maintenance.'],
  ),
  'site-selection': d(
    ['القرار متخذ ويُطلب منك تبريره. وضّح ذلك بدل أن تعدل الأوزان.', 'The decision is made and you are asked to justify it. Say so rather than adjusting weights.'],
    ['معايير وأوزان موقعة، وطبقات بجودة متقاربة.', 'Signed criteria and weights, and layers of similar quality.'],
    ['اعرض ثلاثة بدائل مع نقاط ضعف كل منها، لا موقعًا واحدًا بدرجة 8.7. الرقم العشري يوحي بدقة لا تملكها الأوزان.', 'Show three options with their weaknesses, not one site scoring 8.7. The decimal implies precision the weights do not have.'],
  ),
}
