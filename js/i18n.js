// ============================================================
// I18N.JS - Mesin Multi-Bahasa Client Lengkap (10 Bahasa + RTL Arab)
// Mendukung kamus penuh seluruh modul ERP, pola string dinamis,
// tanggal Indonesia, atribut (placeholder/title/aria-label),
// Chart.js live translation, dan isolasi per akun tanpa Audit Log.
// ============================================================

const ERP_LANGUAGES = [
  { code: 'id', native: 'Bahasa Indonesia', labelId: 'Bahasa Indonesia (Bawaan)', dir: 'ltr', locale: 'id-ID' },
  { code: 'en', native: 'English',          labelId: 'Bahasa Inggris',            dir: 'ltr', locale: 'en-US' },
  { code: 'zh', native: '简体中文',           labelId: 'Mandarin (Simplified)',     dir: 'ltr', locale: 'zh-CN' },
  { code: 'es', native: 'Español',          labelId: 'Spanyol',                   dir: 'ltr', locale: 'es-ES' },
  { code: 'ar', native: 'العربية',           labelId: 'Arab (RTL)',                dir: 'rtl', locale: 'ar-SA' },
  { code: 'fr', native: 'Français',         labelId: 'Perancis',                  dir: 'ltr', locale: 'fr-FR' },
  { code: 'pt', native: 'Português',        labelId: 'Portugis',                  dir: 'ltr', locale: 'pt-BR' },
  { code: 'ru', native: 'Русский',          labelId: 'Rusia',                     dir: 'ltr', locale: 'ru-RU' },
  { code: 'de', native: 'Deutsch',          labelId: 'Jerman',                    dir: 'ltr', locale: 'de-DE' },
  { code: 'ko', native: '한국어',            labelId: 'Korea',                     dir: 'ltr', locale: 'ko-KR' },
];

const ERP_I18N_INDEX = { en: 0, zh: 1, es: 2, ar: 3, fr: 4, pt: 5, ru: 6, de: 7, ko: 8 };

// Tabel Nama Bulan & Hari (index 0..8 = en, zh, es, ar, fr, pt, ru, de, ko)
const ERP_MONTHS_LONG = {
  'Januari':   ['January', '1月', 'enero', 'يناير', 'janvier', 'janeiro', 'январь', 'Januar', '1월'],
  'Februari':  ['February', '2月', 'febrero', 'فبراير', 'février', 'fevereiro', 'февраль', 'Februar', '2월'],
  'Maret':     ['March', '3月', 'marzo', 'مارس', 'mars', 'março', 'март', 'März', '3월'],
  'April':     ['April', '4月', 'abril', 'أبريل', 'avril', 'abril', 'апрель', 'April', '4월'],
  'Mei':       ['May', '5月', 'mayo', 'مايو', 'mai', 'maio', 'май', 'Mai', '5월'],
  'Juni':      ['June', '6月', 'junio', 'يونيو', 'juin', 'junho', 'июнь', 'Juni', '6월'],
  'Juli':      ['July', '7月', 'julio', 'يوليو', 'juillet', 'julho', 'июль', 'Juli', '7월'],
  'Agustus':   ['August', '8月', 'agosto', 'أغسطس', 'août', 'agosto', 'август', 'August', '8월'],
  'September': ['September', '9月', 'septiembre', 'سبتمبر', 'septembre', 'setembro', 'сентябрь', 'September', '9월'],
  'Oktober':   ['October', '10月', 'octubre', 'أكتوبر', 'octobre', 'outubro', 'октябрь', 'Oktober', '10월'],
  'November':  ['November', '11月', 'noviembre', 'نوفمبر', 'novembre', 'novembro', 'ноябрь', 'November', '11월'],
  'Desember':  ['December', '12月', 'diciembre', 'ديسمبر', 'décembre', 'dezembro', 'декабрь', 'Dezember', '12월'],
};

const ERP_MONTHS_SHORT = {
  'Jan': ['Jan', '1月', 'ene', 'ينا', 'janv.', 'jan', 'янв', 'Jan', '1월'],
  'Feb': ['Feb', '2月', 'feb', 'فبر', 'févr.', 'fev', 'фев', 'Feb', '2월'],
  'Mar': ['Mar', '3月', 'mar', 'مار', 'mars', 'mar', 'мар', 'Mär', '3월'],
  'Apr': ['Apr', '4月', 'abr', 'أبر', 'avr.', 'abr', 'апр', 'Apr', '4월'],
  'Mei': ['May', '5月', 'may', 'ماي', 'mai', 'mai', 'май', 'Mai', '5월'],
  'Jun': ['Jun', '6月', 'jun', 'يون', 'juin', 'jun', 'июн', 'Jun', '6월'],
  'Jul': ['Jul', '7月', 'jul', 'يول', 'juil.', 'jul', 'июл', 'Jul', '7월'],
  'Agu': ['Aug', '8月', 'ago', 'أغس', 'août', 'ago', 'авг', 'Aug', '8월'],
  'Ags': ['Aug', '8月', 'ago', 'أغس', 'août', 'ago', 'авг', 'Aug', '8월'],
  'Sep': ['Sep', '9月', 'sep', 'سبت', 'sept.', 'set', 'сен', 'Sep', '9월'],
  'Okt': ['Oct', '10月', 'oct', 'أكت', 'oct.', 'out', 'окт', 'Okt', '10월'],
  'Nov': ['Nov', '11月', 'nov', 'نوف', 'nov.', 'nov', 'ноя', 'Nov', '11월'],
  'Des': ['Dec', '12月', 'dic', 'ديس', 'déc.', 'dez', 'дек', 'Dez', '12월'],
};

const ERP_DAYS_LONG = {
  'Senin':  ['Monday', '星期一', 'lunes', 'الاثنين', 'lundi', 'segunda-feira', 'понедельник', 'Montag', '월요일'],
  'Selasa': ['Tuesday', '星期二', 'martes', 'الثلاثاء', 'mardi', 'terça-feira', 'вторник', 'Dienstag', '화요일'],
  'Rabu':   ['Wednesday', '星期三', 'miércoles', 'الأربعاء', 'mercredi', 'quarta-feira', 'среда', 'Mittwoch', '수요일'],
  'Kamis':  ['Thursday', '星期四', 'jueves', 'الخميس', 'jeudi', 'quinta-feira', 'четверг', 'Donnerstag', '목요일'],
  'Jumat':  ['Friday', '星期五', 'viernes', 'الجمعة', 'vendredi', 'sexta-feira', 'пятница', 'Freitag', '금요일'],
  'Sabtu':  ['Saturday', '星期六', 'sábado', 'السبت', 'samedi', 'sábado', 'суббота', 'Samstag', '토요일'],
  'Minggu': ['Sunday', '星期日', 'domingo', 'الأحد', 'dimanche', 'domingo', 'воскресенье', 'Sonntag', '일요일'],
};

const ERP_DAYS_SHORT = {
  'Sen': ['Mon', '一', 'lun', 'إثن', 'lun', 'seg', 'пн', 'Mo', '월'],
  'Sel': ['Tue', '二', 'mar', 'ثلا', 'mar', 'ter', 'вт', 'Di', '화'],
  'Rab': ['Wed', '三', 'mié', 'أرب', 'mer', 'qua', 'ср', 'Mi', '수'],
  'Kam': ['Thu', '四', 'jue', 'خمي', 'jeu', 'qui', 'чт', 'Do', '목'],
  'Jum': ['Fri', '五', 'vie', 'جمع', 'ven', 'sex', 'пт', 'Fr', '금'],
  'Sab': ['Sat', '六', 'sáb', 'سبت', 'sam', 'sáb', 'сб', 'Sa', '토'],
  'Min': ['Sun', '日', 'dom', 'أحد', 'dim', 'dom', 'вс', 'So', '일'],
};

// Pola string dinamis (angka, tanggal, pagination, counter, nama akun, dll.)
const ERP_I18N_PATTERNS = [
  [/^Daftar Peran \(([\d.,]+)\)$/i, [
    'Role List ($1)', '角色列表 ($1)', 'Lista de Roles ($1)', 'قائمة الأدوار ($1)',
    'Liste des Rôles ($1)', 'Lista de Perfis ($1)', 'Список ролей ($1)', 'Rollenliste ($1)', '역할 목록 ($1)',
  ]],
  [/^([\d.,]+) sumber data ERP langsung$/i, [
    '$1 live ERP data sources', '$1 个实时 ERP 数据源', '$1 fuentes de datos ERP en vivo', '$1 مصدر بيانات ERP مباشر',
    '$1 sources de données ERP en direct', '$1 fontes de dados ERP ao vivo', '$1 живых источников данных ERP', '$1 Live-ERP-Datenquellen', '실시간 ERP 데이터 소스 $1개',
  ]],
  [/^([\d.,]+) grafik$/i, [
    '$1 charts', '$1 个图表', '$1 gráficos', '$1 مخططات',
    '$1 graphiques', '$1 gráficos', '$1 графиков', '$1 Diagramme', '차트 $1개',
  ]],
  // Dashboard KPI subtexts
  [/^Aktif dari ([\d.,]+) terdaftar$/i, [
    'Active of $1 registered', '在册 $1 人中活跃', 'Activos de $1 registrados', 'نشط من أصل $1 مسجل',
    'Actifs sur $1 inscrits', 'Ativos de $1 cadastrados', 'Активны из $1 в штате', 'Aktiv von $1 registriert', '등록 $1명 중 활성',
  ]],
  [/^([\d.,]+) kandidat aktif diproses$/i, [
    '$1 active candidates in process', '$1 位活跃候选人处理中', '$1 candidatos activos en proceso', '$1 مرشح نشط قيد المعالجة',
    '$1 candidats actifs en cours', '$1 candidatos ativos em processo', '$1 активных кандидатов в работе', '$1 aktive Bewerber im Prozess', '활성 후보자 $1명 진행 중',
  ]],
  [/^([\d.,]+) risiko Kritis\/Tinggi$/i, [
    '$1 Critical/High risks', '$1 项严重/高风险', '$1 riesgos críticos/altos', '$1 مخاطر حرجة/عالية',
    '$1 risques critiques/élevés', '$1 riscos críticos/altos', '$1 крит./высоких рисков', '$1 kritische/hohe Risiken', '치명/높음 리스크 $1건',
  ]],
  [/^([\d.,]+) selesai • ([\d.,]+) terlambat$/i, [
    '$1 completed • $2 overdue', '$1 项已完成 • $2 项逾期', '$1 completadas • $2 vencidas', '$1 مكتمل • $2 متأخر',
    '$1 terminées • $2 en retard', '$1 concluídas • $2 atrasadas', '$1 завершено • $2 просрочено', '$1 erledigt • $2 überfällig', '$1건 완료 • $2건 지연',
  ]],
  [/^([\d.,]+) audit • ([\d.,]+) KRI Merah$/i, [
    '$1 audits • $2 Red KRI', '$1 项审计 • $2 项红色 KRI', '$1 auditorías • $2 KRI rojos', '$1 تدقيقات • $2 مؤشر KRI أحمر',
    '$1 audits • $2 KRI rouges', '$1 auditorias • $2 KRI vermelhos', '$1 аудитов • $2 красных KRI', '$1 Audits • $2 rote KRI', '감사 $1건 • 위험 KRI $2건',
  ]],
  [/^Rasio Menang ([\d.,]+)% • Menang (.+)$/i, [
    'Win Rate $1% • Won $2', '赢单率 $1% • 成交 $2', 'Tasa de éxito $1% • Ganado $2', 'نسبة الفوز $1% • فاز بـ $2',
    'Taux de gain $1% • Gagné $2', 'Taxa de ganho $1% • Ganho $2', 'Конверсия $1% • Выиграно $2', 'Gewinnrate $1% • Gewonnen $2', '성사율 $1% • 수주 $2',
  ]],
  [/^SLA ([\d.,]+)% • ([\d.,]+) eskalasi$/i, [
    'SLA $1% • $2 escalated', 'SLA $1% • $2 项升级', 'SLA $1% • $2 escalados', 'SLA $1% • $2 تصعيد',
    'SLA $1% • $2 escalades', 'SLA $1% • $2 escalonados', 'SLA $1% • $2 эскалаций', 'SLA $1% • $2 Eskalationen', 'SLA $1% • 에스컬레이션 $2건',
  ]],
  [/^Dari ([\d.,]+) ulasan pelanggan$/i, [
    'From $1 customer reviews', '来自 $1 条客户评价', 'De $1 reseñas de clientes', 'من $1 تقييمات للعملاء',
    'Basé sur $1 avis clients', 'De $1 avaliações de clientes', 'На основе $1 отзывов клиентов', 'Aus $1 Kundenbewertungen', '고객 리뷰 $1건 기준',
  ]],
  [/^Tagihan H2 (.+)$/i, [
    'H2 Billing $1', '下半年账单 $1', 'Facturación H2 $1', 'فواتير النصف الثاني $1',
    'Facturation S2 $1', 'Faturamento S2 $1', 'Счета за 2-е полугодие $1', 'H2-Abrechnung $1', '하반기 청구액 $1',
  ]],
  [/^Kerugian Bersih (.+)$/i, [
    'Net Loss $1', '净损失 $1', 'Pérdida neta $1', 'صافي الخسارة $1',
    'Perte nette $1', 'Perda líquida $1', 'Чистый убыток $1', 'Nettoverlust $1', '순손실 $1',
  ]],
  [/^([\d.,]+) slip$/i, [
    '$1 slips', '$1 张工资单', '$1 recibos', '$1 قسائم راتب',
    '$1 fiches', '$1 holerites', '$1 расчётных листков', '$1 Abrechnungen', '명세서 $1건',
  ]],
  [/^([+-]?[\d.,]+%) dari bulan lalu$/i, [
    '$1 from last month', '较上月 $1', '$1 respecto al mes pasado', '$1 عن الشهر الماضي',
    '$1 par rapport au mois dernier', '$1 em relação ao mês passado', '$1 к прошлому месяцу', '$1 zum Vormonat', '전월 대비 $1',
  ]],
  [/^([\d.,]+%) margin$/i, [
    '$1 margin', '利润率 $1', 'margen $1', 'هامش $1',
    'marge $1', 'margem $1', 'маржа $1', '$1 Marge', '마진 $1',
  ]],

  // Pagination & counters
  [/^Menampilkan ([\d.,]+[–\-][\d.,]+) dari ([\d.,]+) (data|tugas|thread|baris|proyek|karyawan|pelamar)$/i, [
    'Showing $1 of $2 records', '显示 $1 / 共 $2 条', 'Mostrando $1 de $2 registros', 'عرض $1 من أصل $2 سجل',
    'Affichage de $1 sur $2 éléments', 'Exibindo $1 de $2 registros', 'Показано $1 из $2 записей', 'Zeige $1 von $2 Einträgen', '총 $2건 중 $1 표시',
  ]],
  [/^Menampilkan ([\d.,]+) dari ([\d.,]+) (thread|data|tugas|baris)$/i, [
    'Showing $1 of $2 items', '显示 $1 / 共 $2 项', 'Mostrando $1 de $2 elementos', 'عرض $1 من أصل $2',
    'Affichage de $1 sur $2', 'Exibindo $1 de $2', 'Показано $1 из $2', 'Zeige $1 von $2', '총 $2건 중 $1건 표시',
  ]],
  [/^([\d.,]+[–\-][\d.,]+) dari ([\d.,]+)$/i, [
    '$1 of $2', '$1 / 共 $2', '$1 de $2', '$1 من $2',
    '$1 sur $2', '$1 de $2', '$1 из $2', '$1 von $2', '$2 중 $1',
  ]],
  [/^([\d.,]+) dari ([\d.,]+) PO$/i, [
    '$1 of $2 POs', '$1 / $2 份采购单', '$1 de $2 OC', '$1 من $2 أوامر شراء',
    '$1 sur $2 BC', '$1 de $2 PCs', '$1 из $2 заказов', '$1 von $2 Bestellungen', 'PO $2건 중 $1건',
  ]],
  [/^Halaman ([\d.,]+) dari ([\d.,]+)$/i, [
    'Page $1 of $2', '第 $1 / $2 页', 'Página $1 de $2', 'صفحة $1 من $2',
    'Page $1 sur $2', 'Página $1 de $2', 'Стр. $1 из $2', 'Seite $1 von $2', '$1 / $2 페이지',
  ]],
  [/^Halaman ([\d.,]+)$/i, [
    'Page $1', '第 $1 页', 'Página $1', 'صفحة $1',
    'Page $1', 'Página $1', 'Страница $1', 'Seite $1', '$1 페이지',
  ]],
  [/^([\d.,]+) ditampilkan$/i, [
    '$1 shown', '已显示 $1 项', '$1 mostrados', 'عرض $1',
    '$1 affichés', '$1 exibidos', 'Показано $1', '$1 angezeigt', '$1건 표시됨',
  ]],
  [/^([\d.,]+) dipilih$/i, [
    '$1 selected', '已选择 $1 项', '$1 seleccionados', 'تم تحديد $1',
    '$1 sélectionnés', '$1 selecionados', 'Выбрано: $1', '$1 ausgewählt', '$1개 선택됨',
  ]],
  [/^([\d.,]+) belum dibaca$/i, [
    '$1 unread', '$1 条未读', '$1 no leídos', '$1 غير مقروء',
    '$1 non lus', '$1 não lidas', '$1 непрочитанных', '$1 ungelesen', '읽지 않음 $1건',
  ]],
  [/^([\d.,]+) agenda$/i, [
    '$1 events', '$1 个日程', '$1 eventos', '$1 فعاليات',
    '$1 événements', '$1 eventos', '$1 событий', '$1 Termine', '일정 $1건',
  ]],
  [/^([\d.,]+) baris$/i, [
    '$1 rows', '$1 行', '$1 filas', '$1 صفوف',
    '$1 lignes', '$1 linhas', '$1 строк', '$1 Zeilen', '$1행',
  ]],
  [/^([\d.,]+) baris sumber$/i, [
    '$1 source rows', '$1 条源数据', '$1 filas fuente', '$1 صفوف مصدر',
    '$1 lignes sources', '$1 linhas fonte', '$1 исходных строк', '$1 Quellzeilen', '원본 $1행',
  ]],
  [/^([\d.,]+) kelompok$/i, [
    '$1 groups', '$1 个分组', '$1 grupos', '$1 مجموعات',
    '$1 groupes', '$1 grupos', '$1 групп', '$1 Gruppen', '$1개 그룹',
  ]],
  [/^([\d.,]+) kategori • ([\d.,]+) baris sumber$/i, [
    '$1 categories • $2 source rows', '$1 个分类 • $2 条源数据', '$1 categorías • $2 filas fuente', '$1 فئات • $2 صفوف مصدر',
    '$1 catégories • $2 lignes sources', '$1 categorias • $2 linhas fonte', '$1 категорий • $2 исходных строк', '$1 Kategorien • $2 Quellzeilen', '$1개 범주 • 원본 $2행',
  ]],
  [/^Data Langsung · ([\d.,]+) baris$/i, [
    'Live Data · $1 rows', '实时数据 · $1 行', 'Datos en Vivo · $1 filas', 'بيانات مباشرة · $1 صفوف',
    'Données en Direct · $1 lignes', 'Dados ao Vivo · $1 linhas', 'Живые данные · $1 строк', 'Live-Daten · $1 Zeilen', '실시간 데이터 · $1행',
  ]],
  [/^Seluruh cabang • ([\d.,]+) kelompok dari ([\d.,]+) baris Supabase$/i, [
    'All branches • $1 groups from $2 Supabase rows', '全部分支 • 来自 $2 条 Supabase 数据的 $1 个分组', 'Todas las sucursales • $1 grupos de $2 filas', 'جميع الفروع • $1 مجموعات من $2 صفوف',
    'Toutes les agences • $1 groupes sur $2 lignes', 'Todas as filiais • $1 grupos de $2 linhas', 'Все филиалы • $1 групп из $2 строк', 'Alle Filialen • $1 Gruppen aus $2 Zeilen', '전체 지점 • Supabase $2행 중 $1개 그룹',
  ]],
  [/^Filter cabang: (.+?) • ([\d.,]+) kelompok • Agregasi: (.+)$/i, [
    'Branch filter: $1 • $2 groups • Aggregation: $3', '分支筛选：$1 • $2 个分组 • 聚合：$3', 'Filtro sucursal: $1 • $2 grupos • Agregación: $3', 'تصفية الفرع: $1 • $2 مجموعات • التجميع: $3',
    'Filtre agence : $1 • $2 groupes • Agrégation : $3', 'Filtro filial: $1 • $2 grupos • Agregação: $3', 'Фильтр филиала: $1 • $2 групп • Агрегация: $3', 'Filialfilter: $1 • $2 Gruppen • Aggregation: $3', '지점 필터: $1 • $2개 그룹 • 집계: $3',
  ]],
  [/^([\d.,]+) item \(([\d.,]+) SKU\)$/i, [
    '$1 items ($2 SKUs)', '$1 项 ($2 个 SKU)', '$1 artículos ($2 SKU)', '$1 عناصر ($2 SKU)',
    '$1 articles ($2 SKU)', '$1 itens ($2 SKUs)', '$1 позиций ($2 SKU)', '$1 Artikel ($2 SKUs)', '$1개 품목 ($2개 SKU)',
  ]],
  [/^Lainnya \(([\d.,]+)\)$/i, [
    'Others ($1)', '其他 ($1)', 'Otros ($1)', 'أخرى ($1)',
    'Autres ($1)', 'Outros ($1)', 'Прочие ($1)', 'Sonstige ($1)', '기타 ($1)',
  ]],
  [/^Reset \(([\d.,]+)\)$/i, [
    'Reset ($1)', '重置 ($1)', 'Restablecer ($1)', 'إعادة ضبط ($1)',
    'Réinitialiser ($1)', 'Redefinir ($1)', 'Сброс ($1)', 'Zurücksetzen ($1)', '초기화 ($1)',
  ]],
  [/^([\d.,]+) negara tersedia$/i, [
    '$1 countries available', '共 $1 个国家可选', '$1 países disponibles', '$1 دولة متاحة',
    '$1 pays disponibles', '$1 países disponíveis', 'Доступно стран: $1', '$1 Länder verfügbar', '$1개 국가 선택 가능',
  ]],
  [/^Ditemukan ([\d.,]+) dari ([\d.,]+) negara$/i, [
    'Found $1 of $2 countries', '找到 $1 / $2 个国家', '$1 de $2 países encontrados', 'تم العثور على $1 من $2 دولة',
    '$1 sur $2 pays trouvés', 'Encontrados $1 de $2 países', 'Найдено $1 из $2 стран', '$1 von $2 Ländern gefunden', '$2개 중 $1개 국가 찾음',
  ]],
  [/^Harus berbeda dari email kerja \((.+)\)\.$/i, [
    'Must differ from work email ($1).', '必须与工作邮箱 ($1) 不同。', 'Debe ser distinto al correo laboral ($1).', 'يجب أن يختلف عن البريد الوظيفي ($1).',
    'Doit différer de l\'e-mail pro ($1).', 'Deve ser diferente do e-mail corporativo ($1).', 'Должен отличаться от рабочего email ($1).', 'Muss sich von der Dienst-E-Mail ($1) unterscheiden.', '업무 이메일($1)과 달라야 합니다.',
  ]],
  [/^([\d.,]+) Teratas \(\+ Lainnya\)$/i, [
    'Top $1 (+ Others)', '前 $1 项（+ 其他）', 'Top $1 (+ Otros)', 'أعلى $1 (+ أخرى)',
    'Top $1 (+ Autres)', 'Top $1 (+ Outros)', 'Топ $1 (+ прочие)', 'Top $1 (+ Sonstige)', '상위 $1개 (+ 기타)',
  ]],
  [/^([\d.,]+) Bagian$/i, [
    '$1 Sections', '$1 个部分', '$1 Secciones', '$1 أقسام',
    '$1 Sections', '$1 Seções', '$1 разделов', '$1 Bereiche', '$1개 섹션',
  ]],
  [/^Manajemen Akun Pengguna \(([\d.,]+)\)$/i, [
    'User Account Management ($1)', '用户账户管理 ($1)', 'Gestión de Cuentas ($1)', 'إدارة حسابات المستخدمين ($1)',
    'Gestion des Comptes ($1)', 'Gestão de Contas ($1)', 'Управление аккаунтами ($1)', 'Benutzerverwaltung ($1)', '사용자 계정 관리 ($1)',
  ]],
  [/^([\d.,]+)\/([\d.,]+) hak akses aktif$/i, [
    '$1/$2 permissions active', '$1/$2 项权限已启用', '$1/$2 permisos activos', '$1/$2 صلاحيات نشطة',
    '$1/$2 autorisations actives', '$1/$2 permissões ativas', '$1/$2 разрешений активно', '$1/$2 Berechtigungen aktiv', '$1/$2개 권한 활성',
  ]],
  [/^([\d.,]+) stok rendah$/i, [
    '$1 low stock', '$1 项低库存', '$1 stock bajo', '$1 مخزون منخفض',
    '$1 stock faible', '$1 estoque baixo', '$1 мало на складе', '$1 niedriger Bestand', '재고 부족 $1건',
  ]],
  [/^([\d.,]+) produk$/i, [
    '$1 products', '$1 个产品', '$1 productos', '$1 منتجات',
    '$1 produits', '$1 produtos', '$1 товаров', '$1 Produkte', '제품 $1개',
  ]],
  [/^([\d.,]+) pesan$/i, [
    '$1 messages', '$1 条消息', '$1 mensajes', '$1 رسائل',
    '$1 messages', '$1 mensagens', '$1 сообщений', '$1 Nachrichten', '메시지 $1건',
  ]],
  [/^Muat Lebih Banyak \(([\d.,]+) tersisa\)$/i, [
    'Load More ($1 remaining)', '加载更多（剩余 $1 条）', 'Cargar más ($1 restantes)', 'تحميل المزيد ($1 متبقي)',
    'Charger plus ($1 restants)', 'Carregar mais ($1 restantes)', 'Загрузить ещё (осталось $1)', 'Mehr laden ($1 übrig)', '더 보기 ($1건 남음)',
  ]],
  [/^Tersinkron: ([\d.,]+) Tasks \+ ([\d.,]+) Agenda$/i, [
    'Synced: $1 Tasks + $2 Events', '已同步：$1 项任务 + $2 个日程', 'Sincronizado: $1 Tareas + $2 Eventos', 'متزامن: $1 مهام + $2 فعاليات',
    'Synchronisé : $1 Tâches + $2 Événements', 'Sincronizado: $1 Tarefas + $2 Eventos', 'Синхронизировано: $1 задач + $2 событий', 'Synchronisiert: $1 Aufgaben + $2 Termine', '동기화됨: 작업 $1건 + 일정 $2건',
  ]],
  [/^([\d.,]+) Fase$/i, [
    '$1 Phases', '$1 个阶段', '$1 Fases', '$1 مراحل',
    '$1 Phases', '$1 Fases', '$1 этапов', '$1 Phasen', '$1개 단계',
  ]],
  [/^([\d.,]+) record$/i, [
    '$1 records', '$1 条记录', '$1 registros', '$1 سجلات',
    '$1 enregistrements', '$1 registros', '$1 записей', '$1 Einträge', '$1건',
  ]],
  [/^Inflow (.+?) · Outflow (.+)$/i, [
    'Inflow $1 · Outflow $2', '流入 $1 · 流出 $2', 'Entradas $1 · Salidas $2', 'الوارد $1 · الصادر $2',
    'Entrées $1 · Sorties $2', 'Entradas $1 · Saídas $2', 'Приток $1 · Отток $2', 'Zufluss $1 · Abfluss $2', '유입 $1 · 유출 $2',
  ]],
  [/^([\d.,]+) Bahasa$/i, [
    '$1 Languages', '$1 种语言', '$1 Idiomas', '$1 لغات',
    '$1 Langues', '$1 Idiomas', '$1 языков', '$1 Sprachen', '$1개 언어',
  ]],
  [/^([\d.,]+) Sumber Data Langsung$/i, [
    '$1 Live Data Sources', '$1 个实时数据源', '$1 Fuentes en Vivo', '$1 مصدر بيانات مباشر',
    '$1 Sources en Direct', '$1 Fontes ao Vivo', '$1 живых источников', '$1 Live-Datenquellen', '$1개 실시간 데이터 소스',
  ]],
  [/^([\d.,]+) \/ ([\d.,]+) jam$/i, [
    '$1 / $2 hrs', '$1 / $2 小时', '$1 / $2 h', '$1 / $2 ساعة',
    '$1 / $2 h', '$1 / $2 h', '$1 / $2 ч', '$1 / $2 Std.', '$1 / $2시간',
  ]],

  // Inbox & Notifications dynamic
  [/^Notifikasi \(([\d.,]+) pesan belum dibaca\)$/i, [
    'Notifications ($1 unread messages)', '通知（$1 条未读消息）', 'Notificaciones ($1 sin leer)', 'الإشعارات ($1 رسائل غير مقروءة)',
    'Notifications ($1 messages non lus)', 'Notificações ($1 não lidas)', 'Уведомления ($1 непрочитанных)', 'Benachrichtigungen ($1 ungelesen)', '알림 (읽지 않은 메시지 $1건)',
  ]],
  [/^Belum Dibaca: ([\d.,]+) pesan \(([\d.,]+) thread aktif\)$/i, [
    'Unread: $1 messages ($2 active threads)', '未读：$1 条消息（$2 个活跃会话）', 'No leídos: $1 mensajes ($2 hilos activos)', 'غير مقروء: $1 رسائل ($2 محادثات نشطة)',
    'Non lus : $1 messages ($2 fils actifs)', 'Não lidas: $1 mensagens ($2 tópicos ativos)', 'Непрочитано: $1 сообщ. ($2 активных веток)', 'Ungelesen: $1 Nachr. ($2 aktive Threads)', '읽지 않음: $1건 (활성 스레드 $2개)',
  ]],
  [/^Menunggu Persetujuan: ([\d.,]+) • Total nilai (.+)$/i, [
    'Pending Approvals: $1 • Total value $2', '待审批：$1 项 • 总金额 $2', 'Aprobaciones pendientes: $1 • Total $2', 'بانتظار الموافقة: $1 • الإجمالي $2',
    'Approbations en attente : $1 • Total $2', 'Aprovações pendentes: $1 • Total $2', 'Ожидают согласования: $1 • Сумма $2', 'Offene Genehmigungen: $1 • Summe $2', '승인 대기: $1건 • 총액 $2',
  ]],
  [/^Menunggu Persetujuan: ([\d.,]+) dari ([\d.,]+) thread$/i, [
    'Pending Approvals: $1 of $2 threads', '待审批：$1 / $2 个会话', 'Aprobaciones pendientes: $1 de $2 hilos', 'بانتظار الموافقة: $1 من $2 محادثات',
    'Approbations en attente : $1 sur $2 fils', 'Aprovações pendentes: $1 de $2 tópicos', 'Ожидают согласования: $1 из $2 веток', 'Offene Genehmigungen: $1 von $2 Threads', '승인 대기: $2개 중 $1개 스레드',
  ]],
  [/^Prioritas Mendesak: ([\d.,]+) dari ([\d.,]+) thread aktif$/i, [
    'Urgent Priority: $1 of $2 active threads', '紧急优先：$1 / $2 个活跃会话', 'Prioridad urgente: $1 de $2 hilos activos', 'أولوية عاجلة: $1 من $2 محادثات نشطة',
    'Priorité urgente : $1 sur $2 fils actifs', 'Prioridade urgente: $1 de $2 tópicos ativos', 'Срочные: $1 из $2 активных веток', 'Dringend: $1 von $2 aktiven Threads', '긴급 우선순위: 활성 $2개 중 $1개',
  ]],
  [/^Total ([\d.,]+) pesan • ([\d.,]+) thread • ([\d.,]+) arsip$/i, [
    'Total $1 messages • $2 threads • $3 archived', '共 $1 条消息 • $2 个会话 • $3 条归档', 'Total $1 mensajes • $2 hilos • $3 archivados', 'الإجمالي $1 رسالة • $2 محادثة • $3 أرشيف',
    'Total $1 messages • $2 fils • $3 archivés', 'Total $1 mensagens • $2 tópicos • $3 arquivados', 'Всего $1 сообщ. • $2 веток • $3 в архиве', 'Gesamt $1 Nachr. • $2 Threads • $3 Archiv', '총 메시지 $1건 • 스레드 $2개 • 보관 $3건',
  ]],
  [/^Ditugaskan ke (.+)$/i, [
    'Assigned to $1', '已分配给 $1', 'Asignado a $1', 'تم التعيين إلى $1',
    'Assigné à $1', 'Atribuído a $1', 'Назначено: $1', 'Zugewiesen an $1', '$1에게 배정됨',
  ]],
  [/^Draf tersimpan \((.+)\)$/i, [
    'Draft saved ($1)', '草稿已保存 ($1)', 'Borrador guardado ($1)', 'تم حفظ المسودة ($1)',
    'Brouillon enregistré ($1)', 'Rascunho salvo ($1)', 'Черновик сохранён ($1)', 'Entwurf gespeichert ($1)', '임시 저장됨 ($1)',
  ]],
  [/^Dibaca (.+)$/i, [
    'Read $1', '已读 $1', 'Leído $1', 'مقروء $1',
    'Lu $1', 'Lido $1', 'Прочитано $1', 'Gelesen $1', '읽음 $1',
  ]],

  // Relative times
  [/^(\d+) detik lalu$/i, [
    '$1 sec ago', '$1 秒前', 'hace $1 s', 'منذ $1 ثانية',
    'il y a $1 s', 'há $1 s', '$1 сек. назад', 'vor $1 Sek.', '$1초 전',
  ]],
  [/^(\d+) menit lalu$/i, [
    '$1 min ago', '$1 分钟前', 'hace $1 min', 'منذ $1 دقيقة',
    'il y a $1 min', 'há $1 min', '$1 мин. назад', 'vor $1 Min.', '$1분 전',
  ]],
  [/^(\d+) jam lalu$/i, [
    '$1 hr ago', '$1 小时前', 'hace $1 h', 'منذ $1 ساعة',
    'il y a $1 h', 'há $1 h', '$1 ч. назад', 'vor $1 Std.', '$1시간 전',
  ]],
  [/^(\d+) hari lalu$/i, [
    '$1 days ago', '$1 天前', 'hace $1 días', 'منذ $1 أيام',
    'il y a $1 jours', 'há $1 dias', '$1 дн. назад', 'vor $1 Tagen', '$1일 전',
  ]],

  // Calendar dynamic
  [/^Tahun (\d{4})$/i, [
    'Year $1', '$1 年', 'Año $1', 'سنة $1',
    'Année $1', 'Ano $1', '$1 год', 'Jahr $1', '$1년',
  ]],
  [/^Agenda Tahun (\d{4})$/i, [
    'Year $1 Events', '$1 年日程', 'Eventos del Año $1', 'فعاليات سنة $1',
    'Événements de l\'Année $1', 'Eventos do Ano $1', 'События за $1 год', 'Termine Jahr $1', '$1년 일정',
  ]],
  [/^Jadwal pukul (.+)$/i, [
    'Scheduled at $1', '计划时间 $1', 'Programado a las $1', 'مجدول في $1',
    'Prévu à $1', 'Agendado às $1', 'Запланировано на $1', 'Geplant um $1', '$1 예정',
  ]],

  // Settings & Profile dynamic
  [/^Tersimpan lokal khusus akun (.+?) • Tidak masuk Log Aktivitas\.$/i, [
    'Saved locally for account $1 only • Not recorded in Activity Log.',
    '仅保存在本地账户 $1 中 • 不记录到活动日志。',
    'Guardado localmente solo para $1 • No se registra en el historial.',
    'محفوظ محلياً لحساب $1 فقط • لا يُسجّل في سجل النشاط.',
    'Enregistré localement pour $1 uniquement • Non journalisé.',
    'Salvo localmente apenas para $1 • Não registrado no Log.',
    'Сохранено локально для $1 • Не попадает в журнал аудита.',
    'Lokal nur für Konto $1 gespeichert • Kein Audit-Log-Eintrag.',
    '$1 계정에만 로컬 저장됨 • 활동 로그에 기록되지 않습니다.',
  ]],
  [/^Peran Anda saat ini: (.+)$/i, [
    'Your current role: $1', '您当前的角色：$1', 'Tu rol actual: $1', 'دورك الحالي: $1',
    'Votre rôle actuel : $1', 'Seu cargo atual: $1', 'Ваша текущая роль: $1', 'Ihre aktuelle Rolle: $1', '현재 역할: $1',
  ]],
  [/^Kurs ke ([A-Z]{3})$/i, [
    'Rate to $1', '兑换 $1 汇率', 'Tasa a $1', 'سعر الصرف إلى $1',
    'Taux vers $1', 'Taxa para $1', 'Курс к $1', 'Kurs zu $1', '$1 환율',
  ]],
  [/^Terakhir diubah pada (.+?)\.?$/i, [
    'Last changed on $1.', '上次修改于 $1。', 'Último cambio el $1.', 'آخر تعديل في $1.',
    'Dernière modification le $1.', 'Última alteração em $1.', 'Последнее изменение: $1.', 'Zuletzt geändert am $1.', '마지막 변경: $1.',
  ]],
  [/^Usulan: (.+?) \(Menunggu HR\/Admin\)$/i, [
    'Proposed: $1 (Pending HR/Admin)', '建议：$1（等待 HR/管理员）', 'Propuesto: $1 (Pendiente RR. HH./Admin)', 'المقترح: $1 (بانتظار الموارد البشرية)',
    'Proposé : $1 (En attente RH/Admin)', 'Proposto: $1 (Aguardando RH/Admin)', 'Предложено: $1 (Ожидает HR/Админа)', 'Vorschlag: $1 (Wartet auf HR/Admin)', '제안: $1 (HR/관리자 대기 중)',
  ]],
  [/^Tidak ada pengaturan cocok untuk "(.+)"$/i, [
    'No settings matching "$1"', '没有匹配“$1”的设置', 'No hay ajustes que coincidan con "$1"', 'لا توجد إعدادات تطابق "$1"',
    'Aucun paramètre correspondant à « $1 »', 'Nenhuma configuração para "$1"', 'Нет настроек для «$1»', 'Keine Einstellungen für „$1“', '"$1"과(와) 일치하는 설정이 없습니다',
  ]],
  [/^Mengambil data live tabel "(.+)" dari Supabase\.\.\.$/i, [
    'Fetching live data for table "$1" from Supabase...', '正在从 Supabase 获取表“$1”的实时数据...', 'Cargando datos en vivo de "$1"...', 'جارٍ جلب البيانات المباشرة للجدول "$1"...',
    'Chargement des données en direct de « $1 »...', 'Carregando dados ao vivo da tabela "$1"...', 'Загрузка данных таблицы «$1» из Supabase...', 'Lade Live-Daten für Tabelle „$1“...', 'Supabase에서 "$1" 테이블 실시간 데이터 불러오는 중...',
  ]],
  [/^Tunggu (\d+) detik sebelum mengirim ulang kode verifikasi\.$/i, [
    'Wait $1 seconds before resending verification code.', '请等待 $1 秒后再重新发送验证码。', 'Espera $1 segundos antes de reenviar el código.', 'انتظر $1 ثانية قبل إعادة إرسال رمز التحقق.',
    'Attendez $1 secondes avant de renvoyer le code.', 'Aguarde $1 segundos para reenviar o código.', 'Подождите $1 сек. перед повторной отправкой кода.', 'Warten Sie $1 Sek. vor dem erneuten Senden.', '인증 코드를 다시 보내려면 $1초 기다리세요.',
  ]],
  [/^Terlalu banyak percobaan gagal\. Coba lagi dalam (\d+) detik\.$/i, [
    'Too many failed attempts. Try again in $1 seconds.', '失败次数过多，请在 $1 秒后重试。', 'Demasiados intentos fallidos. Intenta en $1 s.', 'محاولات فاشلة كثيرة. حاول بعد $1 ثانية.',
    'Trop de tentatives échouées. Réessayez dans $1 s.', 'Muitas tentativas falhas. Tente em $1 s.', 'Слишком много попыток. Повторите через $1 сек.', 'Zu viele Fehlversuche. Erneut in $1 Sek.', '실패 횟수 초과. $1초 후 다시 시도하세요.',
  ]],

  // CRM / Risk / Tasks card dynamic headers
  [/^Closed Won \(Win Rate ([\d.,]+)%\)$/i, [
    'Closed Won (Win Rate $1%)', '赢单（赢单率 $1%）', 'Ganados (Tasa $1%)', 'صفقات ناجحة (نسبة $1%)',
    'Gagnés (Taux $1%)', 'Ganhos (Taxa $1%)', 'Выиграно (Конверсия $1%)', 'Gewonnen (Rate $1%)', '수주 완료 (성사율 $1%)',
  ]],
  [/^Pipeline Aktif \(([\d.,]+)\)$/i, [
    'Active Pipeline ($1)', '活跃商机 ($1)', 'Embudo Activo ($1)', 'مسار المبيعات النشط ($1)',
    'Pipeline Actif ($1)', 'Funil Ativo ($1)', 'Активная воронка ($1)', 'Aktive Pipeline ($1)', '활성 파이프라인 ($1)',
  ]],
  [/^Rata-rata CSAT \(([\d.,]+)\)$/i, [
    'Average CSAT ($1)', '平均 CSAT ($1)', 'CSAT Promedio ($1)', 'متوسط CSAT ($1)',
    'CSAT Moyen ($1)', 'CSAT Médio ($1)', 'Средний CSAT ($1)', 'Durchschnittl. CSAT ($1)', '평균 CSAT ($1)',
  ]],
  [/^Selesai \(([\d.,]+)%\)$/i, [
    'Completed ($1%)', '已完成 ($1%)', 'Completado ($1%)', 'مكتمل ($1%)',
    'Terminé ($1%)', 'Concluído ($1%)', 'Завершено ($1%)', 'Abgeschlossen ($1%)', '완료 ($1%)',
  ]],
  [/^Status Red \/ Breach \(([\d.,]+)\)$/i, [
    'Red / Breach Status ($1)', '红色 / 违规状态 ($1)', 'Estado Rojo / Incumplimiento ($1)', 'حالة أحمر / خرق ($1)',
    'Statut Rouge / Violation ($1)', 'Status Vermelho / Violação ($1)', 'Статус Красный / Нарушение ($1)', 'Status Rot / Verstoß ($1)', '위험 / 위반 상태 ($1)',
  ]],
  [/^Total Temuan \(([\d.,]+) Overdue\)$/i, [
    'Total Findings ($1 Overdue)', '总发现数（$1 项逾期）', 'Total Hallazgos ($1 vencidos)', 'إجمالي الملاحظات ($1 متأخر)',
    'Total Constats ($1 en retard)', 'Total de Achados ($1 atrasados)', 'Всего нарушений ($1 просрочено)', 'Gesamtfunde ($1 überfällig)', '총 발견 사항 ($1건 지연)',
  ]],
  [/^Halo, (.+)$/i, [
    'Hello, $1', '你好，$1', 'Hola, $1', 'مرحباً، $1',
    'Bonjour, $1', 'Olá, $1', 'Привет, $1', 'Hallo, $1', '안녕하세요, $1',
  ]],
];

// Kamus utama (diisi bertahap per modul di bawah ini)
// Format: 'Teks Bahasa Indonesia': [en, zh, es, ar, fr, pt, ru, de, ko]
const ERP_I18N_ROWS = {
  // === BRAND, SIDEBAR & NAVIGASI ===
  'Sistem ERP': ['ERP System', 'ERP 系统', 'Sistema ERP', 'نظام ERP', 'Système ERP', 'Sistema ERP', 'ERP-система', 'ERP-System', 'ERP 시스템'],
  'Ruang Kerja Perusahaan': ['Enterprise Workspace', '企业工作区', 'Espacio Empresarial', 'مساحة عمل المؤسسة', 'Espace Entreprise', 'Espaço Corporativo', 'Корпоративное пространство', 'Unternehmensbereich', '기업 워크스페이스'],
  'Menu Utama': ['Main Menu', '主菜单', 'Menú Principal', 'القائمة الرئيسية', 'Menu Principal', 'Menu Principal', 'Главное меню', 'Hauptmenü', '메인 메뉴'],
  'Manajemen SDM': ['HR Management', '人力资源管理', 'Gestión de RR. HH.', 'إدارة الموارد البشرية', 'Gestion RH', 'Gestão de RH', 'Управление персоналом', 'Personalwesen', '인사 관리'],
  'Operasional Bisnis': ['Business Operations', '业务运营', 'Operaciones Comerciales', 'العمليات التجارية', 'Opérations Commerciales', 'Operações Comerciais', 'Бизнес-операции', 'Geschäftsbetrieb', '비즈니스 운영'],
  'CRM & Pelanggan': ['CRM & Customers', '客户关系管理', 'CRM y Clientes', 'إدارة علاقات العملاء', 'CRM et Clients', 'CRM e Clientes', 'CRM и клиенты', 'CRM & Kunden', 'CRM 및 고객'],
  'CRM & Bantuan': ['CRM & Support', '客户与支持', 'CRM y Soporte', 'العملاء والدعم', 'CRM et Support', 'CRM e Suporte', 'CRM и поддержка', 'CRM & Support', 'CRM 및 지원'],
  'CRM & Support': ['CRM & Support', '客户与支持', 'CRM y Soporte', 'العملاء والدعم', 'CRM et Support', 'CRM e Suporte', 'CRM и поддержка', 'CRM & Support', 'CRM 및 지원'],
  'Manajemen Risiko': ['Risk Management', '风险管理', 'Gestión de Riesgos', 'إدارة المخاطر', 'Gestion des Risques', 'Gestão de Riscos', 'Управление рисками', 'Risikomanagement', '리스크 관리'],
  'Analitik & Laporan': ['Analytics & Reports', '分析与报表', 'Analítica e Informes', 'التحليلات والتقارير', 'Analytique et Rapports', 'Análises e Relatórios', 'Аналитика и отчёты', 'Analytik & Berichte', '분석 및 보고서'],
  'Administrasi Sistem': ['System Administration', '系统管理', 'Administración del Sistema', 'إدارة النظام', 'Administration Système', 'Administração do Sistema', 'Администрирование', 'Systemverwaltung', '시스템 관리'],

  // Sidebar items & module names (Indonesian & English aliases)
  'Dasbor': ['Dashboard', '仪表板', 'Panel', 'لوحة التحكم', 'Tableau de bord', 'Painel', 'Панель управления', 'Dashboard', '대시보드'],
  'Dashboard': ['Dashboard', '仪表板', 'Panel', 'لوحة التحكم', 'Tableau de bord', 'Painel', 'Панель управления', 'Dashboard', '대시보드'],
  'Tugas': ['Tasks', '任务', 'Tareas', 'المهام', 'Tâches', 'Tarefas', 'Задачи', 'Aufgaben', '작업'],
  'Tasks': ['Tasks', '任务', 'Tareas', 'المهام', 'Tâches', 'Tarefas', 'Задачи', 'Aufgaben', '작업'],
  'Kotak Masuk': ['Inbox', '收件箱', 'Bandeja de Entrada', 'صندوق الوارد', 'Boîte de réception', 'Caixa de Entrada', 'Входящие', 'Posteingang', '받은편지함'],
  'Inbox': ['Inbox', '收件箱', 'Bandeja de Entrada', 'صندوق الوارد', 'Boîte de réception', 'Caixa de Entrada', 'Входящие', 'Posteingang', '받은편지함'],
  'Kalender': ['Calendar', '日历', 'Calendario', 'التقويم', 'Calendrier', 'Calendário', 'Календарь', 'Kalender', '캘린더'],
  'Calendar': ['Calendar', '日历', 'Calendario', 'التقويم', 'Calendrier', 'Calendário', 'Календарь', 'Kalender', '캘린더'],
  'Proyek': ['Projects', '项目', 'Proyectos', 'المشاريع', 'Projets', 'Projetos', 'Проекты', 'Projekte', '프로젝트'],
  'Projects': ['Projects', '项目', 'Proyectos', 'المشاريع', 'Projets', 'Projetos', 'Проекты', 'Projekte', '프로젝트'],
  'Karyawan': ['Employees', '员工', 'Empleados', 'الموظفون', 'Employés', 'Funcionários', 'Сотрудники', 'Mitarbeiter', '직원'],
  'Employees': ['Employees', '员工', 'Empleados', 'الموظفون', 'Employés', 'Funcionários', 'Сотрудники', 'Mitarbeiter', '직원'],
  'Absensi': ['Attendance', '考勤', 'Asistencia', 'الحضور', 'Présence', 'Frequência', 'Посещаемость', 'Anwesenheit', '근태'],
  'Attendance': ['Attendance', '考勤', 'Asistencia', 'الحضور', 'Présence', 'Frequência', 'Посещаемость', 'Anwesenheit', '근태'],
  'Penggajian': ['Payroll', '薪资', 'Nómina', 'الرواتب', 'Paie', 'Folha de Pagamento', 'Зарплата', 'Gehaltsabrechnung', '급여'],
  'Payroll': ['Payroll', '薪资', 'Nómina', 'الرواتب', 'Paie', 'Folha de Pagamento', 'Зарплата', 'Gehaltsabrechnung', '급여'],
  'Rekrutmen': ['Hiring', '招聘', 'Reclutamiento', 'التوظيف', 'Recrutement', 'Recrutamento', 'Найм', 'Rekrutierung', '채용'],
  'Hiring': ['Hiring', '招聘', 'Reclutamiento', 'التوظيف', 'Recrutement', 'Recrutamento', 'Найм', 'Rekrutierung', '채용'],
  'Keuangan': ['Finance', '财务', 'Finanzas', 'المالية', 'Finances', 'Finanças', 'Финансы', 'Finanzen', '재무'],
  'Finance': ['Finance', '财务', 'Finanzas', 'المالية', 'Finances', 'Finanças', 'Финансы', 'Finanzen', '재무'],
  'Penjualan': ['Sales', '销售', 'Ventas', 'المبيعات', 'Ventes', 'Vendas', 'Продажи', 'Vertrieb', '영업'],
  'Sales': ['Sales', '销售', 'Ventas', 'المبيعات', 'Ventes', 'Vendas', 'Продажи', 'Vertrieb', '영업'],
  'Pembelian': ['Purchasing', '采购', 'Compras', 'المشتريات', 'Achats', 'Compras', 'Закупки', 'Einkauf', '구매'],
  'Purchasing': ['Purchasing', '采购', 'Compras', 'المشتريات', 'Achats', 'Compras', 'Закупки', 'Einkauf', '구매'],
  'Inventori': ['Inventory', '库存', 'Inventario', 'المخزون', 'Inventaire', 'Estoque', 'Склад', 'Inventar', '재고'],
  'Inventory': ['Inventory', '库存', 'Inventario', 'المخزون', 'Inventaire', 'Estoque', 'Склад', 'Inventar', '재고'],
  'Pelanggan': ['Customers', '客户', 'Clientes', 'العملاء', 'Clients', 'Clientes', 'Клиенты', 'Kunden', '고객'],
  'Customers': ['Customers', '客户', 'Clientes', 'العملاء', 'Clients', 'Clientes', 'Клиенты', 'Kunden', '고객'],
  'Peluang Penjualan': ['Lead Opportunities', '销售机会', 'Oportunidades', 'الفرص البيعية', 'Opportunités', 'Oportunidades', 'Сделки и лиды', 'Verkaufschancen', '영업 기회'],
  'Lead Opportunities': ['Lead Opportunities', '销售机会', 'Oportunidades', 'الفرص البيعية', 'Opportunités', 'Oportunidades', 'Сделки и лиды', 'Verkaufschancen', '영업 기회'],
  'Tiket Bantuan': ['Support Tickets', '支持工单', 'Tickets de Soporte', 'تذاكر الدعم', 'Tickets de Support', 'Chamados de Suporte', 'Заявки поддержки', 'Support-Tickets', '지원 티켓'],
  'Support Tickets': ['Support Tickets', '支持工单', 'Tickets de Soporte', 'تذاكر الدعم', 'Tickets de Support', 'Chamados de Suporte', 'Заявки поддержки', 'Support-Tickets', '지원 티켓'],
  'Daftar Risiko': ['Risk Register', '风险登记册', 'Registro de Riesgos', 'سجل المخاطر', 'Registre des Risques', 'Registro de Riscos', 'Реестр рисков', 'Risikoregister', '리스크 목록'],
  'Risk Register': ['Risk Register', '风险登记册', 'Registro de Riesgos', 'سجل المخاطر', 'Registre des Risques', 'Registro de Riscos', 'Реестр рисков', 'Risikoregister', '리스크 목록'],
  'Insiden Risiko': ['Risk Incidents', '风险事件', 'Incidentes de Riesgo', 'حوادث المخاطر', 'Incidents de Risque', 'Incidentes de Risco', 'Инциденты рисков', 'Risikovorfälle', '리스크 사건'],
  'Risk Incidents': ['Risk Incidents', '风险事件', 'Incidentes de Riesgo', 'حوادث المخاطر', 'Incidents de Risque', 'Incidentes de Risco', 'Инциденты рисков', 'Risikovorfälle', '리스크 사건'],
  'Tindakan Mitigasi': ['Mitigation Actions', '缓解措施', 'Acciones de Mitigación', 'إجراءات التخفيف', 'Actions d\'Atténuation', 'Ações de Mitigação', 'Меры снижения', 'Minderungsmaßnahmen', '완화 조치'],
  'Mitigation Actions': ['Mitigation Actions', '缓解措施', 'Acciones de Mitigación', 'إجراءات التخفيف', 'Actions d\'Atténuation', 'Ações de Mitigação', 'Меры снижения', 'Minderungsmaßnahmen', '완화 조치'],
  'Risk Mitigation Actions': ['Risk Mitigation Actions', '风险缓解措施', 'Acciones de Mitigación', 'إجراءات تخفيف المخاطر', 'Actions d\'Atténuation', 'Ações de Mitigação', 'Меры снижения рисков', 'Risikominderungsmaßnahmen', '리스크 완화 조치'],
  'Pemantauan KRI': ['KRI Monitoring', 'KRI 监控', 'Monitoreo KRI', 'مراقبة مؤشرات KRI', 'Suivi KRI', 'Monitoramento KRI', 'Мониторинг KRI', 'KRI-Überwachung', 'KRI 모니터링'],
  'Risk KRI Monitoring': ['Risk KRI Monitoring', 'KRI 风险监控', 'Monitoreo KRI', 'مراقبة مؤشرات المخاطر', 'Suivi KRI', 'Monitoramento KRI', 'Мониторинг KRI', 'KRI-Überwachung', '리스크 KRI 모니터링'],
  'Audit Kepatuhan': ['Compliance Audits', '合规审计', 'Auditorías de Cumplimiento', 'تدقيق الامتثال', 'Audits de Conformité', 'Auditorias de Conformidade', 'Аудит соответствия', 'Compliance-Audits', '규정 준수 감사'],
  'Risk Compliance Audits': ['Risk Compliance Audits', '风险合规审计', 'Auditorías de Cumplimiento', 'تدقيق الامتثال للمخاطر', 'Audits de Conformité', 'Auditorias de Conformidade', 'Аудит соответствия', 'Compliance-Audits', '리스크 규정 준수 감사'],
  'Analitik': ['Analytics', '分析', 'Analítica', 'التحليلات', 'Analytique', 'Análises', 'Аналитика', 'Analytik', '분석'],
  'Reports – Analytics': ['Reports – Analytics', '报表与分析', 'Informes y Analítica', 'التقارير والتحليلات', 'Rapports – Analytique', 'Relatórios – Análises', 'Отчёты и аналитика', 'Berichte – Analytik', '보고서 – 분석'],
  'Pengaturan': ['Settings', '设置', 'Configuración', 'الإعدادات', 'Paramètres', 'Configurações', 'Настройки', 'Einstellungen', '설정'],
  'Pengaturan Sistem': ['System Settings', '系统设置', 'Configuración del Sistema', 'إعدادات النظام', 'Paramètres du Système', 'Configurações do Sistema', 'Настройки системы', 'Systemeinstellungen', '시스템 설정'],
  'Keluar': ['Log Out', '退出登录', 'Cerrar Sesión', 'تسجيل الخروج', 'Déconnexion', 'Sair', 'Выйти', 'Abmelden', '로그아웃'],
  'Menu & Halaman': ['Menus & Pages', '菜单与页面', 'Menús y Páginas', 'القوائم والصفحات', 'Menus et Pages', 'Menus e Páginas', 'Меню и страницы', 'Menüs & Seiten', '메뉴 및 페이지'],
};

// === KAMUS BATCH A: UMUM, HEADER, STATUS, FILTER, DASBOR, SDM & PROYEK ===
Object.assign(ERP_I18N_ROWS, {
  // Header Breadcrumbs & Pills
  'Ringkasan': ['Overview', '概览', 'Resumen', 'نظرة عامة', 'Aperçu', 'Visão Geral', 'Обзор', 'Übersicht', '개요'],
  'Ruang Kerja': ['Workspace', '工作区', 'Espacio', 'مساحة العمل', 'Espace', 'Espaço', 'Рабочая область', 'Arbeitsbereich', '워크스페이스'],
  'Operasional': ['Operations', '运营', 'Operaciones', 'العمليات', 'Opérations', 'Operações', 'Операции', 'Betrieb', '운영'],
  'Pesan': ['Messages', '消息', 'Mensajes', 'الرسائل', 'Messages', 'Mensagens', 'Сообщения', 'Nachrichten', '메시지'],
  'Jadwal': ['Schedule', '日程', 'Agenda', 'الجدول', 'Planning', 'Agenda', 'Расписание', 'Zeitplan', '일정'],
  'Tim': ['Team', '团队', 'Equipo', 'الفريق', 'Équipe', 'Equipe', 'Команда', 'Team', '팀'],
  'Log Harian': ['Daily Log', '每日记录', 'Registro Diario', 'السجل اليومي', 'Journal Quotidien', 'Registro Diário', 'Ежедневный журнал', 'Tagesprotokoll', '일일 기록'],
  'Keuangan SDM': ['HR Finance', '人事财务', 'Finanzas RR. HH.', 'مالية الموارد البشرية', 'Finances RH', 'Finanças RH', 'Финансы персонала', 'Personal-Finanzen', '인사 재무'],
  'Buku Besar': ['Ledger', '总账', 'Libro Mayor', 'دفتر الأستاذ', 'Grand Livre', 'Livro Razão', 'Главная книга', 'Hauptbuch', '원장'],
  'Pengadaan': ['Procurement', '采购', 'Adquisiciones', 'المشتريات', 'Approvisionnement', 'Suprimentos', 'Снабжение', 'Beschaffung', '조달'],
  'Gudang': ['Warehouse', '仓库', 'Almacén', 'المستودع', 'Entrepôt', 'Armazém', 'Склад', 'Lager', '창고'],
  'Akun': ['Accounts', '账户', 'Cuentas', 'الحسابات', 'Comptes', 'Contas', 'Аккаунты', 'Konten', '계정'],
  'Prospek': ['Pipeline', '商机管道', 'Embudo', 'مسار المبيعات', 'Pipeline', 'Funil', 'Воронка', 'Pipeline', '파이프라인'],
  'Layanan Bantuan': ['Helpdesk', '服务台', 'Mesa de Ayuda', 'مكتب المساعدة', 'Assistance', 'Atendimento', 'Поддержка', 'Helpdesk', '고객지원'],
  'Insiden': ['Incidents', '事件', 'Incidentes', 'الحوادث', 'Incidents', 'Incidentes', 'Инциденты', 'Vorfälle', '사건'],
  'Mitigasi': ['Mitigation', '缓解', 'Mitigación', 'التخفيف', 'Atténuation', 'Mitigação', 'Снижение', 'Minderung', '완화'],
  'Indikator KRI': ['KRI Indicators', 'KRI 指标', 'Indicadores KRI', 'مؤشرات KRI', 'Indicateurs KRI', 'Indicadores KRI', 'Индикаторы KRI', 'KRI-Indikatoren', 'KRI 지표'],
  'Kepatuhan': ['Compliance', '合规', 'Cumplimiento', 'الامتثال', 'Conformité', 'Conformidade', 'Соответствие', 'Compliance', '규정 준수'],
  'Studio Analitik': ['BI Studio', '分析工作室', 'Estudio BI', 'استوديو التحليلات', 'Studio BI', 'Estúdio BI', 'BI-студия', 'BI-Studio', 'BI 스튜디오'],
  'Khusus Admin': ['Admin Only', '仅限管理员', 'Solo Admin', 'للمسؤولين فقط', 'Admin Seulement', 'Apenas Admin', 'Только админ', 'Nur Admin', '관리자 전용'],

  // Top-bar Notifications, Search & Account Popover
  'Notifikasi': ['Notifications', '通知', 'Notificaciones', 'الإشعارات', 'Notifications', 'Notificações', 'Уведомления', 'Benachrichtigungen', '알림'],
  'Semua': ['All', '全部', 'Todos', 'الكل', 'Tous', 'Todos', 'Все', 'Alle', '전체'],
  'Belum Dibaca': ['Unread', '未读', 'No leídos', 'غير مقروء', 'Non lus', 'Não lidas', 'Непрочитанные', 'Ungelesen', '읽지 않음'],
  'Sudah Dibaca': ['Read', '已读', 'Leídos', 'مقروء', 'Lus', 'Lidas', 'Прочитанные', 'Gelesen', '읽음'],
  'Persetujuan': ['Approvals', '审批', 'Aprobaciones', 'الموافقات', 'Approbations', 'Aprovações', 'Согласования', 'Genehmigungen', '승인'],
  'Sinkron dengan Kotak Masuk': ['Synced with Inbox', '与收件箱同步', 'Sincronizado con Bandeja', 'متزامن مع الوارد', 'Synchronisé avec la boîte', 'Sincronizado com Entrada', 'Синхр. со входящими', 'Mit Posteingang synchronisiert', '받은편지함과 동기화됨'],
  'Buka Semua di Kotak Masuk': ['Open All in Inbox', '在收件箱中查看全部', 'Abrir todo en Bandeja', 'فتح الكل في الوارد', 'Tout ouvrir dans la boîte', 'Abrir tudo na Entrada', 'Открыть все входящие', 'Alle im Posteingang öffnen', '받은편지함에서 모두 열기'],
  'Akun ERP': ['ERP Account', 'ERP 账户', 'Cuenta ERP', 'حساب ERP', 'Compte ERP', 'Conta ERP', 'Аккаунт ERP', 'ERP-Konto', 'ERP 계정'],
  'Kelola Akun Pribadi': ['Manage Personal Account', '管理个人账户', 'Administrar Cuenta Personal', 'إدارة الحساب الشخصي', 'Gérer le Compte Personnel', 'Gerenciar Conta Pessoal', 'Управление личным аккаунтом', 'Persönliches Konto verwalten', '개인 계정 관리'],
  'Muat Ulang Notifikasi': ['Refresh Notifications', '刷新通知', 'Actualizar notificaciones', 'تحديث الإشعارات', 'Actualiser les notifications', 'Atualizar notificações', 'Обновить уведомления', 'Benachrichtigungen aktualisieren', '알림 새로고침'],
  'Tandai Semua Dibaca': ['Mark All as Read', '全部标为已读', 'Marcar todo como leído', 'تحديد الكل كمقروء', 'Tout marquer comme lu', 'Marcar tudo como lido', 'Отметить все прочитанными', 'Alle als gelesen markieren', '모두 읽음으로 표시'],
  'Memuat notifikasi dari Inbox...': ['Loading notifications from Inbox...', '正在从收件箱加载通知...', 'Cargando notificaciones...', 'جارٍ تحميل الإشعارات...', 'Chargement des notifications...', 'Carregando notificações...', 'Загрузка уведомлений...', 'Lade Benachrichtigungen...', '알림을 불러오는 중...'],
  'Gagal memuat notifikasi.': ['Failed to load notifications.', '加载通知失败。', 'Error al cargar notificaciones.', 'فشل تحميل الإشعارات.', 'Échec du chargement des notifications.', 'Falha ao carregar notificações.', 'Не удалось загрузить уведомления.', 'Benachrichtigungen konnten nicht geladen werden.', '알림을 불러오지 못했습니다.'],
  'Supabase belum terhubung.': ['Supabase is not connected.', 'Supabase 尚未连接。', 'Supabase no está conectado.', 'Supabase غير متصل.', 'Supabase non connecté.', 'Supabase não conectado.', 'Supabase не подключён.', 'Supabase nicht verbunden.', 'Supabase에 연결되지 않았습니다.'],
  '↑↓ Pilih • Enter Buka • Esc Tutup': ['↑↓ Select • Enter Open • Esc Close', '↑↓ 选择 • Enter 打开 • Esc 关闭', '↑↓ Elegir • Enter Abrir • Esc Cerrar', '↑↓ اختيار • Enter فتح • Esc إغلاق', '↑↓ Choisir • Entrée Ouvrir • Échap Fermer', '↑↓ Selecionar • Enter Abrir • Esc Fechar', '↑↓ Выбор • Enter Открыть • Esc Закрыть', '↑↓ Wählen • Enter Öffnen • Esc Schließen', '↑↓ 선택 • Enter 열기 • Esc 닫기'],
  'Tidak ditemukan data atau halaman untuk': ['No data or page found for', '未找到相关数据或页面：', 'No se encontraron datos o páginas para', 'لم يتم العثور على بيانات أو صفحات لـ', 'Aucune donnée ou page trouvée pour', 'Nenhum dado ou página encontrada para', 'Не найдено данных или страниц для', 'Keine Daten oder Seiten gefunden für', '일치하는 데이터나 페이지를 찾을 수 없습니다:'],

  // Common Actions & Controls
  'Aksi': ['Actions', '操作', 'Acciones', 'إجراءات', 'Actions', 'Ações', 'Действия', 'Aktionen', '작업'],
  'Simpan': ['Save', '保存', 'Guardar', 'حفظ', 'Enregistrer', 'Salvar', 'Сохранить', 'Speichern', '저장'],
  'Simpan Perubahan': ['Save Changes', '保存更改', 'Guardar Cambios', 'حفظ التغييرات', 'Enregistrer', 'Salvar Alterações', 'Сохранить изменения', 'Änderungen speichern', '변경사항 저장'],
  'Atur Ulang Bawaan': ['Reset Defaults', '恢复默认', 'Restablecer Valores', 'استعادة الافتراضي', 'Réinitialiser par Défaut', 'Restaurar Padrão', 'Сбросить по умолчанию', 'Standard wiederherstellen', '기본값 복원'],
  'Batal': ['Cancel', '取消', 'Cancelar', 'إلغاء', 'Annuler', 'Cancelar', 'Отмена', 'Abbrechen', '취소'],
  'Batalkan': ['Cancel', '取消', 'Cancelar', 'إلغاء', 'Annuler', 'Cancelar', 'Отмена', 'Abbrechen', '취소'],
  'Batalkan Pilihan': ['Clear Selection', '取消选择', 'Limpiar selección', 'إلغاء التحديد', 'Effacer la sélection', 'Limpar seleção', 'Снять выделение', 'Auswahl aufheben', '선택 해제'],
  'Tutup': ['Close', '关闭', 'Cerrar', 'إغلاق', 'Fermer', 'Fechar', 'Закрыть', 'Schließen', '닫기'],
  'Edit': ['Edit', '编辑', 'Editar', 'تعديل', 'Modifier', 'Editar', 'Изменить', 'Bearbeiten', '편집'],
  'Ubah': ['Edit', '修改', 'Editar', 'تعديل', 'Modifier', 'Alterar', 'Изменить', 'Ändern', '수정'],
  'Hapus': ['Delete', '删除', 'Eliminar', 'حذف', 'Supprimer', 'Excluir', 'Удалить', 'Löschen', '삭제'],
  'Lihat': ['View', '查看', 'Ver', 'عرض', 'Voir', 'Ver', 'Просмотр', 'Ansehen', '보기'],
  'Buat': ['Create', '创建', 'Crear', 'إنشاء', 'Créer', 'Criar', 'Создать', 'Erstellen', '생성'],
  'Detail': ['Details', '详情', 'Detalles', 'تفاصيل', 'Détails', 'Detalhes', 'Подробности', 'Details', '상세'],
  'Lihat Detail': ['View Details', '查看详情', 'Ver Detalles', 'عرض التفاصيل', 'Voir les Détails', 'Ver Detalhes', 'Подробнее', 'Details ansehen', '상세 보기'],
  'Lihat Semua': ['View All', '查看全部', 'Ver Todo', 'عرض الكل', 'Voir Tout', 'Ver Tudo', 'Показать все', 'Alle anzeigen', '모두 보기'],
  'Tampilkan Semua': ['Show All', '显示全部', 'Mostrar Todo', 'عرض الكل', 'Tout Afficher', 'Mostrar Tudo', 'Показать все', 'Alle anzeigen', '모두 표시'],
  'Ekspor': ['Export', '导出', 'Exportar', 'تصدير', 'Exporter', 'Exportar', 'Экспорт', 'Exportieren', '내보내기'],
  'Export': ['Export', '导出', 'Exportar', 'تصدير', 'Exporter', 'Exportar', 'Экспорт', 'Exportieren', '내보내기'],
  'Ekspor CSV': ['Export CSV', '导出 CSV', 'Exportar CSV', 'تصدير CSV', 'Exporter CSV', 'Exportar CSV', 'Экспорт CSV', 'CSV exportieren', 'CSV 내보내기'],
  'Muat Ulang': ['Refresh', '刷新', 'Actualizar', 'تحديث', 'Actualiser', 'Atualizar', 'Обновить', 'Aktualisieren', '새로고침'],
  'Refresh': ['Refresh', '刷新', 'Actualizar', 'تحديث', 'Actualiser', 'Atualizar', 'Обновить', 'Aktualisieren', '새로고침'],
  'Muat Ulang Data': ['Refresh Data', '刷新数据', 'Actualizar Datos', 'تحديث البيانات', 'Actualiser les Données', 'Atualizar Dados', 'Обновить данные', 'Daten aktualisieren', '데이터 새로고침'],
  'Reset': ['Reset', '重置', 'Restablecer', 'إعادة ضبط', 'Réinitialiser', 'Redefinir', 'Сбросить', 'Zurücksetzen', '초기화'],
  'Reset Filter': ['Reset Filters', '重置筛选', 'Restablecer Filtros', 'إعادة تعيين الفلاتر', 'Réinitialiser les Filtres', 'Limpar Filtros', 'Сбросить фильтры', 'Filter zurücksetzen', '필터 초기화'],
  'Terapkan': ['Apply', '应用', 'Aplicar', 'تطبيق', 'Appliquer', 'Aplicar', 'Применить', 'Anwenden', '적용'],
  'Konfirmasi': ['Confirm', '确认', 'Confirmar', 'تأكيد', 'Confirmer', 'Confirmar', 'Подтвердить', 'Bestätigen', '확인'],
  'Konfirmasi Hapus': ['Confirm Delete', '确认删除', 'Confirmar Eliminación', 'تأكيد الحذف', 'Confirmer la Suppression', 'Confirmar Exclusão', 'Подтверждение удаления', 'Löschen bestätigen', '삭제 확인'],
  'Tambah Data': ['Add Record', '新增数据', 'Agregar Dato', 'إضافة سجل', 'Ajouter une Donnée', 'Adicionar Registro', 'Добавить запись', 'Datensatz hinzufügen', '데이터 추가'],
  'Detail Data': ['Record Details', '数据详情', 'Detalles del Registro', 'تفاصيل السجل', 'Détails de la Donnée', 'Detalhes do Registro', 'Детали записи', 'Datensatzdetails', '데이터 상세'],
  'Kembali ke Dasbor': ['Back to Dashboard', '返回仪表板', 'Volver al Panel', 'العودة إلى لوحة التحكم', 'Retour au Tableau de bord', 'Voltar ao Painel', 'Назад на панель', 'Zurück zum Dashboard', '대시보드로 돌아가기'],
  'Hapus pencarian': ['Clear search', '清除搜索', 'Limpiar búsqueda', 'مسح البحث', 'Effacer la recherche', 'Limpar pesquisa', 'Очистить поиск', 'Suche leeren', '검색 지우기'],
  'Memuat...': ['Loading...', '加载中...', 'Cargando...', 'جارٍ التحميل...', 'Chargement...', 'Carregando...', 'Загрузка...', 'Wird geladen...', '불러오는 중...'],
  'Memuat data...': ['Loading data...', '正在加载数据...', 'Cargando datos...', 'جارٍ تحميل البيانات...', 'Chargement des données...', 'Carregando dados...', 'Загрузка данных...', 'Lade Daten...', '데이터를 불러오는 중...'],
  'Memuat ringkasan...': ['Loading summary...', '正在加载概览...', 'Cargando resumen...', 'جارٍ تحميل الملخص...', 'Chargement du résumé...', 'Carregando resumo...', 'Загрузка сводки...', 'Lade Übersicht...', '요약을 불러오는 중...'],
  'Tidak ada data ditemukan.': ['No data found.', '未找到数据。', 'No se encontraron datos.', 'لم يتم العثور على بيانات.', 'Aucune donnée trouvée.', 'Nenhum dado encontrado.', 'Данные не найдены.', 'Keine Daten gefunden.', '데이터를 찾을 수 없습니다.'],
  '-- Pilih --': ['-- Select --', '-- 请选择 --', '-- Seleccionar --', '-- اختر --', '-- Sélectionner --', '-- Selecionar --', '-- Выберите --', '-- Auswählen --', '-- 선택 --'],
  '-- Pilih Bank --': ['-- Select Bank --', '-- 选择银行 --', '-- Seleccionar Banco --', '-- اختر البنك --', '-- Sélectionner la Banque --', '-- Selecionar Banco --', '-- Выберите банк --', '-- Bank wählen --', '-- 은행 선택 --'],
  '— Tanpa Tautan Modul —': ['— No Module Link —', '— 无模块关联 —', '— Sin enlace de módulo —', '— بدون ربط وحدة —', '— Aucun lien de module —', '— Sem vínculo de módulo —', '— Без привязки к модулю —', '— Keine Modulverknüpfung —', '— 모듈 연결 없음 —'],
  'Opsional': ['Optional', '可选', 'Opcional', 'اختياري', 'Optionnel', 'Opcional', 'Необязательно', 'Optional', '선택 사항'],
  'Total': ['Total', '总计', 'Total', 'الإجمالي', 'Total', 'Total', 'Итого', 'Gesamt', '합계'],
  'TOTAL': ['TOTAL', '总计', 'TOTAL', 'الإجمالي', 'TOTAL', 'TOTAL', 'ИТОГО', 'GESAMT', '합계'],
  'Total Records': ['Total Records', '总记录数', 'Total de Registros', 'إجمالي السجلات', 'Total des Enregistrements', 'Total de Registros', 'Всего записей', 'Gesamtdatensätze', '총 레코드'],
  'Filters': ['Filters', '筛选', 'Filtros', 'الفلاتر', 'Filtres', 'Filtros', 'Фильтры', 'Filter', '필터'],
  'Favorites': ['Favorites', '收藏', 'Favoritos', 'المفضلة', 'Favoris', 'Favoritos', 'Избранное', 'Favoriten', '즐겨찾기'],
  'Favorit': ['Favorites', '收藏', 'Favoritos', 'المفضلة', 'Favoris', 'Favoritos', 'Избранное', 'Favoriten', '즐겨찾기'],
  'Opsi': ['Options', '选项', 'Opciones', 'خيارات', 'Options', 'Opções', 'Опции', 'Optionen', '옵션'],
  'Warna': ['Color', '颜色', 'Color', 'اللون', 'Couleur', 'Cor', 'Цвет', 'Farbe', '색상'],
  'dan': ['and', '和', 'y', 'و', 'et', 'e', 'и', 'und', '및'],
  'atau': ['or', '或', 'o', 'أو', 'ou', 'ou', 'или', 'oder', '또는'],
  'Halaman': ['Page', '页面', 'Página', 'صفحة', 'Page', 'Página', 'Страница', 'Seite', '페이지'],
  'Kosong': ['Empty', '空', 'Vacío', 'فارغ', 'Vide', 'Vazio', 'Пусто', 'Leer', '비어 있음'],
  'Baru saja': ['Just now', '刚刚', 'Ahora mismo', 'الآن', 'À l\'instant', 'Agora mesmo', 'Только что', 'Gerade eben', '방금 전'],
  'Kemarin': ['Yesterday', '昨天', 'Ayer', 'أمس', 'Hier', 'Ontem', 'Вчера', 'Gestern', '어제'],
  'Hari Ini': ['Today', '今天', 'Hoy', 'اليوم', 'Aujourd\'hui', 'Hoje', 'Сегодня', 'Heute', '오늘'],
  'Hari Ini (Present)': ['Today (Present)', '今天（当前）', 'Hoy (Actual)', 'اليوم (الحالي)', 'Aujourd\'hui (Présent)', 'Hoje (Atual)', 'Сегодня (Текущий)', 'Heute (Aktuell)', '오늘 (현재)'],
  'Bulan Ini': ['This Month', '本月', 'Este Mes', 'هذا الشهر', 'Ce Mois', 'Este Mês', 'Этот месяц', 'Dieser Monat', '이번 달'],
  'Seluruh periode': ['All periods', '全部时期', 'Todos los períodos', 'جميع الفترات', 'Toutes les périodes', 'Todos os períodos', 'За весь период', 'Gesamter Zeitraum', '전체 기간'],
  'Bulanan': ['Monthly', '按月', 'Mensual', 'شهري', 'Mensuel', 'Mensal', 'По месяцам', 'Monatlich', '월간'],
  'Mingguan': ['Weekly', '按周', 'Semanal', 'أسبوعي', 'Hebdomadaire', 'Semanal', 'По неделям', 'Wöchentlich', '주간'],
  'Per Bulan': ['Monthly', '按月', 'Mensual', 'شهري', 'Mensuel', 'Mensal', 'По месяцам', 'Monatlich', '월간'],
  'Per Tahun': ['Yearly', '按年', 'Anual', 'سنوي', 'Annuel', 'Anual', 'По годам', 'Jährlich', '연간'],
  'Tabel': ['Table', '表格', 'Tabla', 'جدول', 'Tableau', 'Tabela', 'Таблица', 'Tabelle', '테이블'],
  'Kanban': ['Kanban', '看板', 'Kanban', 'كانبان', 'Kanban', 'Kanban', 'Канбан', 'Kanban', '칸반'],
  'Daftar': ['List', '列表', 'Lista', 'قائمة', 'Liste', 'Lista', 'Список', 'Liste', '목록'],

  // Common Filter Dropdowns ("Semua ...")
  'Semua Cabang': ['All Branches', '所有分支', 'Todas las Sucursales', 'جميع الفروع', 'Toutes les Agences', 'Todas as Filiais', 'Все филиалы', 'Alle Filialen', '모든 지점'],
  'Semua Cabang / Gudang': ['All Branches / Warehouses', '所有分支 / 仓库', 'Todas las Sucursales / Almacenes', 'جميع الفروع والمستودعات', 'Toutes les Agences / Entrepôts', 'Todas as Filiais / Armazéns', 'Все филиалы / склады', 'Alle Filialen / Lager', '모든 지점 / 창고'],
  'Semua Departemen': ['All Departments', '所有部门', 'Todos los Departamentos', 'جميع الأقسام', 'Tous les Départements', 'Todos os Departamentos', 'Все отделы', 'Alle Abteilungen', '모든 부서'],
  'Semua Gudang': ['All Warehouses', '所有仓库', 'Todos los Almacenes', 'جميع المستودعات', 'Tous les Entrepôts', 'Todos os Armazéns', 'Все склады', 'Alle Lager', '모든 창고'],
  'Semua Jenis': ['All Types', '所有类型', 'Todos los Tipos', 'جميع الأنواع', 'Tous les Types', 'Todos os Tipos', 'Все типы', 'Alle Typen', '모든 유형'],
  'Semua Kategori': ['All Categories', '所有分类', 'Todas las Categorías', 'جميع الفئات', 'Toutes les Catégories', 'Todas as Categorias', 'Все категории', 'Alle Kategorien', '모든 카테고리'],
  'Semua Modul': ['All Modules', '所有模块', 'Todos los Módulos', 'جميع الوحدات', 'Tous les Modules', 'Todos os Módulos', 'Все модули', 'Alle Module', '모든 모듈'],
  'Semua Periode': ['All Periods', '所有时期', 'Todos los Períodos', 'جميع الفترات', 'Toutes les Périodes', 'Todos os Períodos', 'Все периоды', 'Alle Zeiträume', '모든 기간'],
  'Semua Bulan': ['All Months', '所有月份', 'Todos los Meses', 'جميع الأشهر', 'Tous les Mois', 'Todos os Meses', 'Все месяцы', 'Alle Monate', '모든 월'],
  'Semua Persetujuan': ['All Approvals', '所有审批', 'Todas las Aprobaciones', 'جميع الموافقات', 'Toutes les Approbations', 'Todas as Aprovações', 'Все согласования', 'Alle Genehmigungen', '모든 승인'],
  'Semua Prioritas': ['All Priorities', '所有优先级', 'Todas las Prioridades', 'جميع الأولويات', 'Toutes les Priorités', 'Todas as Prioridades', 'Все приоритеты', 'Alle Prioritäten', '모든 우선순위'],
  'Semua Rekruter': ['All Recruiters', '所有招聘人员', 'Todos los Reclutadores', 'جميع مسؤولي التوظيف', 'Tous les Recruteurs', 'Todos os Recrutadores', 'Все рекрутеры', 'Alle Recruiter', '모든 채용 담당자'],
  'Semua Status': ['All Statuses', '所有状态', 'Todos los Estados', 'جميع الحالات', 'Tous les Statuts', 'Todos os Status', 'Все статусы', 'Alle Status', '모든 상태'],
  'Semua Status Baca': ['All Read Status', '所有已读状态', 'Todos los Estados de Lectura', 'جميع حالات القراءة', 'Tous les Statuts de Lecture', 'Todos os Status de Leitura', 'Все статусы чтения', 'Alle Lesestatus', '모든 읽음 상태'],
  'Semua Sumber': ['All Sources', '所有来源', 'Todas las Fuentes', 'جميع المصادر', 'Toutes les Sources', 'Todas as Fontes', 'Все источники', 'Alle Quellen', '모든 출처'],
  'Semua Tipe': ['All Types', '所有类型', 'Todos los Tipos', 'جميع الأنواع', 'Tous les Types', 'Todos os Tipos', 'Все типы', 'Alle Typen', '모든 유형'],
  'Semua Channel': ['All Channels', '所有渠道', 'Todos los Canales', 'جميع القنوات', 'Tous les Canaux', 'Todos os Canais', 'Все каналы', 'Alle Kanäle', '모든 채널'],
  'Semua Segmen': ['All Segments', '所有细分', 'Todos los Segmentos', 'جميع القطاعات', 'Tous les Segments', 'Todos os Segmentos', 'Все сегменты', 'Alle Segmente', '모든 세그먼트'],
  'Semua Stage': ['All Stages', '所有阶段', 'Todas las Etapas', 'جميع المراحل', 'Toutes les Étapes', 'Todas as Etapas', 'Все этапы', 'Alle Phasen', '모든 단계'],
  'Semua Status SLA': ['All SLA Status', '所有 SLA 状态', 'Todos los Estados SLA', 'جميع حالات SLA', 'Tous les Statuts SLA', 'Todos os Status SLA', 'Все статусы SLA', 'Alle SLA-Status', '모든 SLA 상태'],
  'Semua Sumber Lead': ['All Lead Sources', '所有线索来源', 'Todas las Fuentes', 'جميع مصادر العملاء', 'Toutes les Sources', 'Todas as Fontes de Lead', 'Все источники лидов', 'Alle Lead-Quellen', '모든 리드 출처'],
  'Semua Tier': ['All Tiers', '所有等级', 'Todos los Niveles', 'جميع المستويات', 'Tous les Niveaux', 'Todos os Níveis', 'Все уровни', 'Alle Stufen', '모든 등급'],
  'Semua Tipe Deal': ['All Deal Types', '所有交易类型', 'Todos los Tipos de Trato', 'جميع أنواع الصفقات', 'Tous les Types d\'Affaire', 'Todos os Tipos de Negócio', 'Все типы сделок', 'Alle Deal-Typen', '모든 거래 유형'],
  'Semua Tipe Transaksi': ['All Transaction Types', '所有交易类型', 'Todos los Tipos de Transacción', 'جميع أنواع المعاملات', 'Tous les Types de Transaction', 'Todos os Tipos de Transação', 'Все типы транзакций', 'Alle Transaktionstypen', '모든 거래 유형'],
  'Semua Pembayaran': ['All Payments', '所有付款状态', 'Todos los Pagos', 'جميع المدفوعات', 'Tous les Paiements', 'Todos os Pagamentos', 'Все оплаты', 'Alle Zahlungen', '모든 결제'],
  'Semua Status PO': ['All PO Statuses', '所有采购单状态', 'Todos los Estados OC', 'جميع حالات أوامر الشراء', 'Tous les Statuts BC', 'Todos os Status PC', 'Все статусы заказов', 'Alle PO-Status', '모든 PO 상태'],
  'Semua Status Order': ['All Order Statuses', '所有订单状态', 'Todos los Estados de Pedido', 'جميع حالات الطلبات', 'Tous les Statuts de Commande', 'Todos os Status de Pedido', 'Все статусы заказов', 'Alle Bestellstatus', '모든 주문 상태'],
  'Semua Supplier': ['All Suppliers', '所有供应商', 'Todos los Proveedores', 'جميع الموردين', 'Tous les Fournisseurs', 'Todos os Fornecedores', 'Все поставщики', 'Alle Lieferanten', '모든 공급업체'],
  'Semua Efektivitas': ['All Effectiveness', '所有有效性', 'Toda la Efectividad', 'جميع مستويات الفعالية', 'Toute Efficacité', 'Toda Efetividade', 'Любая эффективность', 'Alle Wirksamkeiten', '모든 효과성'],
  'Semua Severity': ['All Severities', '所有严重程度', 'Todas las Gravedades', 'جميع درجات الخطورة', 'Toutes les Gravités', 'Todas as Severidades', 'Все уровни критичности', 'Alle Schweregrade', '모든 심각도'],
  'Semua Status KRI': ['All KRI Statuses', '所有 KRI 状态', 'Todos los Estados KRI', 'جميع حالات KRI', 'Tous les Statuts KRI', 'Todos os Status KRI', 'Все статусы KRI', 'Alle KRI-Status', '모든 KRI 상태'],
  'Semua Tipe Aksi': ['All Action Types', '所有措施类型', 'Todos los Tipos de Acción', 'جميع أنواع الإجراءات', 'Tous les Types d\'Action', 'Todos os Tipos de Ação', 'Все типы мер', 'Alle Maßnahmentypen', '모든 조치 유형'],
  'Semua Tipe Audit': ['All Audit Types', '所有审计类型', 'Todos los Tipos de Auditoría', 'جميع أنواع التدقيق', 'Tous les Types d\'Audit', 'Todos os Tipos de Auditoria', 'Все типы аудита', 'Alle Audit-Typen', '모든 감사 유형'],
  'Semua Tren': ['All Trends', '所有趋势', 'Todas las Tendencias', 'جميع الاتجاهات', 'Toutes les Tendances', 'Todas as Tendências', 'Все тренды', 'Alle Trends', '모든 추세'],
  'Semua Proyek': ['All Projects', '所有项目', 'Todos los Proyectos', 'جميع المشاريع', 'Tous les Projets', 'Todos os Projetos', 'Все проекты', 'Alle Projekte', '모든 프로젝트'],
  'Aktif saja': ['Active only', '仅活跃', 'Solo activos', 'النشط فقط', 'Actifs uniquement', 'Somente ativos', 'Только активные', 'Nur aktive', '활성만'],

  // Common Statuses, Priorities & Badges (ID & EN aliases)
  'Status': ['Status', '状态', 'Estado', 'الحالة', 'Statut', 'Status', 'Статус', 'Status', '상태'],
  'Prioritas': ['Priority', '优先级', 'Prioridad', 'الأولوية', 'Priorité', 'Prioridade', 'Приоритет', 'Priorität', '우선순위'],
  'Aktif': ['Active', '活跃', 'Activo', 'نشط', 'Actif', 'Ativo', 'Активен', 'Aktiv', '활성'],
  'Active': ['Active', '活跃', 'Activo', 'نشط', 'Actif', 'Ativo', 'Активен', 'Aktiv', '활성'],
  'Inactive': ['Inactive', '停用', 'Inactivo', 'غير نشط', 'Inactif', 'Inativo', 'Неактивен', 'Inaktiv', '비활성'],
  'Selesai': ['Completed', '已完成', 'Completado', 'مكتمل', 'Terminé', 'Concluído', 'Завершено', 'Abgeschlossen', '완료'],
  'Completed': ['Completed', '已完成', 'Completado', 'مكتمل', 'Terminé', 'Concluído', 'Завершено', 'Abgeschlossen', '완료'],
  'Completed / Selesai': ['Completed', '已完成', 'Completado', 'مكتمل', 'Terminé', 'Concluído', 'Завершено', 'Abgeschlossen', '완료'],
  'In Progress': ['In Progress', '进行中', 'En Progreso', 'قيد التنفيذ', 'En Cours', 'Em Andamento', 'В процессе', 'In Bearbeitung', '진행 중'],
  'Dalam Pengerjaan': ['In Progress', '进行中', 'En Progreso', 'قيد التنفيذ', 'En Cours', 'Em Andamento', 'В работе', 'In Bearbeitung', '진행 중'],
  'In Review': ['In Review', '审核中', 'En Revisión', 'قيد المراجعة', 'En Révision', 'Em Revisão', 'На проверке', 'In Prüfung', '검토 중'],
  'Not Started': ['Not Started', '未开始', 'No Iniciado', 'لم يبدأ', 'Non Démarré', 'Não Iniciado', 'Не начато', 'Nicht begonnen', '시작 전'],
  'Belum Dimulai': ['Not Started', '未开始', 'No Iniciado', 'لم يبدأ', 'Non Démarré', 'Não Iniciado', 'Не начато', 'Nicht begonnen', '시작 전'],
  'Pending': ['Pending', '待处理', 'Pendiente', 'قيد الانتظار', 'En Attente', 'Pendente', 'Ожидает', 'Ausstehend', '대기 중'],
  'Menunggu': ['Pending', '等待中', 'Pendiente', 'قيد الانتظار', 'En Attente', 'Pendente', 'Ожидание', 'Wartend', '대기 중'],
  'On Hold': ['On Hold', '已暂停', 'En Espera', 'معلق', 'En Pause', 'Em Espera', 'Приостановлено', 'Pausiert', '보류 중'],
  'Ditunda / Hold': ['On Hold', '已暂停', 'En Espera', 'معلق', 'En Pause', 'Em Espera', 'Приостановлено', 'Pausiert', '보류 중'],
  'Delayed': ['Delayed', '已延期', 'Retrasado', 'متأخر', 'Retardé', 'Atrasado', 'Задержка', 'Verzögert', '지연됨'],
  'Blocked': ['Blocked', '已阻塞', 'Bloqueado', 'محظور', 'Bloqué', 'Bloqueado', 'Заблокировано', 'Blockiert', '차단됨'],
  'Cancelled': ['Cancelled', '已取消', 'Cancelado', 'ملغى', 'Annulé', 'Cancelado', 'Отменено', 'Abgebrochen', '취소됨'],
  'Dibatalkan': ['Cancelled', '已取消', 'Cancelado', 'ملغى', 'Annulé', 'Cancelado', 'Отменено', 'Abgebrochen', '취소됨'],
  'Overdue': ['Overdue', '已逾期', 'Vencido', 'متأخر', 'En Retard', 'Atrasado', 'Просрочено', 'Überfällig', '기한 초과'],
  'Overdue (Jatuh Tempo)': ['Overdue', '已逾期', 'Vencido', 'متأخر السداد', 'En Retard', 'Vencido', 'Просрочено', 'Überfällig', '연체'],
  'Terlambat (Overdue)': ['Overdue', '已逾期', 'Vencido', 'متأخر', 'En Retard', 'Atrasado', 'Просрочено', 'Überfällig', '기한 초과'],
  'Current (Tidak Ada Tunggakan)': ['Current (No Arrears)', '正常（无欠款）', 'Al día (Sin atrasos)', 'منتظم (لا متأخرات)', 'À jour (Sans arriérés)', 'Em dia (Sem atraso)', 'Без просрочек', 'Aktuell (Kein Rückstand)', '정상 (연체 없음)'],
  'Disetujui': ['Approved', '已批准', 'Aprobado', 'معتمد', 'Approuvé', 'Aprovado', 'Одобрено', 'Genehmigt', '승인됨'],
  'Ditolak': ['Rejected', '已拒绝', 'Rechazado', 'مرفوض', 'Rejeté', 'Rejeitado', 'Отклонено', 'Abgelehnt', '반려됨'],
  'Revisi': ['Revision', '需修改', 'Revisión', 'مراجعة', 'Révision', 'Revisão', 'Доработка', 'Überarbeitung', '수정 요청'],
  'Minta Revisi': ['Request Revision', '请求修改', 'Solicitar Revisión', 'طلب مراجعة', 'Demander Révision', 'Solicitar Revisão', 'Запросить правки', 'Überarbeitung anfordern', '수정 요청'],
  'Setujui': ['Approve', '批准', 'Aprobar', 'موافقة', 'Approuver', 'Aprovar', 'Одобрить', 'Genehmigen', '승인'],
  'Tolak': ['Reject', '拒绝', 'Rechazar', 'رفض', 'Rejeter', 'Rejeitar', 'Отклонить', 'Ablehnen', '거절'],
  'Paid': ['Paid', '已付款', 'Pagado', 'مدفوع', 'Payé', 'Pago', 'Оплачено', 'Bezahlt', '지급 완료'],
  'Sudah Dibayar (Paid)': ['Paid', '已付款', 'Pagado', 'مدفوع', 'Payé', 'Pago', 'Оплачено', 'Bezahlt', '지급 완료'],
  'Mendesak': ['Urgent', '紧急', 'Urgente', 'عاجل', 'Urgent', 'Urgente', 'Срочно', 'Dringend', '긴급'],
  'Urgent': ['Urgent', '紧急', 'Urgente', 'عاجل', 'Urgent', 'Urgente', 'Срочно', 'Dringend', '긴급'],
  'Tinggi': ['High', '高', 'Alta', 'مرتفع', 'Élevée', 'Alta', 'Высокий', 'Hoch', '높음'],
  'High': ['High', '高', 'Alta', 'مرتفع', 'Élevée', 'Alta', 'Высокий', 'Hoch', '높음'],
  'Normal': ['Normal', '普通', 'Normal', 'عادي', 'Normal', 'Normal', 'Обычный', 'Normal', '보통'],
  'Medium': ['Medium', '中', 'Media', 'متوسط', 'Moyenne', 'Média', 'Средний', 'Mittel', '중간'],
  'Rendah': ['Low', '低', 'Baja', 'منخفض', 'Faible', 'Baixa', 'Низкий', 'Niedrig', '낮음'],
  'Low': ['Low', '低', 'Baja', 'منخفض', 'Faible', 'Baixa', 'Низкий', 'Niedrig', '낮음'],
  'Present': ['Present', '出勤', 'Presente', 'حاضر', 'Présent', 'Presente', 'Присутствует', 'Anwesend', '출근'],
  'Absent': ['Absent', '缺勤', 'Ausente', 'غائب', 'Absent', 'Ausente', 'Отсутствует', 'Abwesend', '결근'],
  'Absen': ['Absent', '缺勤', 'Ausente', 'غائب', 'Absent', 'Ausente', 'Отсутствие', 'Abwesend', '결근'],
  'Late': ['Late', '迟到', 'Tarde', 'متأخر', 'En Retard', 'Atrasado', 'Опоздание', 'Verspätet', '지각'],
  'Terlambat': ['Late', '迟到', 'Tarde', 'متأخر', 'En Retard', 'Atrasado', 'Опоздание', 'Verspätet', '지각'],
  'Telat': ['Late', '迟到', 'Tarde', 'متأخر', 'Retard', 'Atraso', 'Опозд.', 'Spät', '지각'],
  'Remote / WFH': ['Remote / WFH', '远程办公', 'Remoto / Teletrabajo', 'عمل عن بُعد', 'Télétravail', 'Remoto / Home Office', 'Удалённо', 'Homeoffice', '재택근무'],
  'Annual Leave': ['Annual Leave', '年假', 'Vacaciones', 'إجازة سنوية', 'Congé Annuel', 'Férias', 'Ежегодный отпуск', 'Jahresurlaub', '연차 휴가'],
  'Sick Leave': ['Sick Leave', '病假', 'Baja Médica', 'إجازة مرضية', 'Congé Maladie', 'Licença Médica', 'Больничный', 'Krankheitsurlaub', '병가'],
  'Cuti': ['Leave', '休假', 'Permiso', 'إجازة', 'Congé', 'Licença', 'Отпуск', 'Urlaub', '휴가'],
  'Cuti / Sakit': ['Leave / Sick', '休假 / 病假', 'Permiso / Enfermedad', 'إجازة / مرض', 'Congé / Maladie', 'Licença / Doença', 'Отпуск / Больничный', 'Urlaub / Krank', '휴가 / 병가'],
  'Cuti / Sakit / Absen': ['Leave / Sick / Absent', '休假 / 病假 / 缺勤', 'Permiso / Baja / Ausente', 'إجازة / مرض / غياب', 'Congé / Maladie / Absent', 'Licença / Falta', 'Отпуск / Больн. / Прогул', 'Urlaub / Krank / Fehlend', '휴가 / 병가 / 결근'],
  'Izin / Absen': ['Leave / Absent', '请假 / 缺勤', 'Permiso / Ausente', 'إجازة / غياب', 'Congé / Absent', 'Licença / Ausente', 'Отпуск / Отсутствие', 'Urlaub / Abwesend', '휴가 / 결근'],
  'Hadir / WFH': ['Present / WFH', '出勤 / 远程', 'Presente / Remoto', 'حضور / عن بُعد', 'Présent / Télétravail', 'Presente / Remoto', 'Явка / Удалённо', 'Anwesend / Homeoffice', '출근 / 재택'],
  'Hadir & WFH': ['Present & WFH', '出勤与远程', 'Presente y Remoto', 'الحضور والعمل عن بُعد', 'Présent et Télétravail', 'Presente e Remoto', 'Явка и удалённо', 'Anwesend & Homeoffice', '출근 및 재택'],
  'Hadir': ['Present', '出勤', 'Presente', 'حاضر', 'Présent', 'Presente', 'Явка', 'Anwesend', '출근'],
  'Cuti/Izin': ['Leave', '请假', 'Permiso', 'إجازة', 'Congé', 'Licença', 'Отпуск', 'Urlaub', '휴가'],
  'Lembur': ['Overtime', '加班', 'Horas extra', 'عمل إضافي', 'Heures sup.', 'Horas extras', 'Сверхурочные', 'Überstunden', '초과근무'],
  'Permanent': ['Permanent', '正式员工', 'Permanente', 'دائم', 'CDI / Permanent', 'Efetivo', 'Постоянный', 'Festangestellt', '정규직'],
  'Contract': ['Contract', '合同工', 'Contrato', 'عقد مؤقت', 'CDD / Contrat', 'Contrato', 'Контракт', 'Befristet', '계약직'],
  'Probation': ['Probation', '试用期', 'Período de prueba', 'فترة تجربة', 'Période d\'essai', 'Experiência', 'Испытательный срок', 'Probezeit', '수습'],
  'Male': ['Male', '男', 'Masculino', 'ذكر', 'Homme', 'Masculino', 'Мужской', 'Männlich', '남성'],
  'Female': ['Female', '女', 'Femenino', 'أنثى', 'Femme', 'Feminino', 'Женский', 'Weiblich', '여성'],
  'Hired': ['Hired', '已录用', 'Contratado', 'تم التعيين', 'Embauché', 'Contratado', 'Принят', 'Eingestellt', '채용 완료'],
  'Rejected': ['Rejected', '已淘汰', 'Rechazado', 'مرفوض', 'Rejeté', 'Rejeitado', 'Отклонён', 'Abgelehnt', '불합격'],
  'Rejected - Screening': ['Rejected - Screening', '初筛未通过', 'Rechazado - Filtro', 'مرفوض - الفرز', 'Rejeté - Présélection', 'Rejeitado - Triagem', 'Отклонён - Скрининг', 'Abgelehnt - Vorauswahl', '불합격 - 서류 심사'],
  'Rejected - Interview': ['Rejected - Interview', '面试未通过', 'Rechazado - Entrevista', 'مرفوض - المقابلة', 'Rejeté - Entretien', 'Rejeitado - Entrevista', 'Отклонён - Интервью', 'Abgelehnt - Gespräch', '불합격 - 면접'],
  'Rejected / Withdrawn': ['Rejected / Withdrawn', '已淘汰 / 已撤回', 'Rechazado / Retirado', 'مرفوض / منسحب', 'Rejeté / Retiré', 'Rejeitado / Desistente', 'Отклонён / Отозван', 'Abgelehnt / Zurückgezogen', '불합격 / 지원 철회'],
  'Withdrawn': ['Withdrawn', '已撤回', 'Retirado', 'منسحب', 'Retiré', 'Desistente', 'Отозвано', 'Zurückgezogen', '지원 철회'],
  'Offer Extended': ['Offer Extended', '已发 Offer', 'Oferta Enviada', 'تم تقديم العرض', 'Offre Envoyée', 'Proposta Enviada', 'Оффер отправлен', 'Angebot gesendet', '제안 발송'],
  'Offer Declined': ['Offer Declined', '已拒绝 Offer', 'Oferta Rechazada', 'تم رفض العرض', 'Offre Déclinée', 'Proposta Recusada', 'Оффер отклонён', 'Angebot abgelehnt', '제안 거절'],
  'Final Offer': ['Final Offer', '最终录用通知', 'Oferta Final', 'العرض النهائي', 'Offre Finale', 'Proposta Final', 'Финальный оффер', 'Endgültiges Angebot', '최종 제안'],
  'HR Screening': ['HR Screening', 'HR 初筛', 'Filtro de RR. HH.', 'فرز الموارد البشرية', 'Présélection RH', 'Triagem RH', 'HR-скрининг', 'HR-Vorauswahl', '인사 서류 심사'],
  'Application Review': ['Application Review', '简历评审', 'Revisión de Solicitud', 'مراجعة الطلب', 'Examen de Candidature', 'Análise de Candidatura', 'Рассмотрение заявки', 'Bewerbungsprüfung', '지원서 검토'],
  'Technical / User Interview': ['Technical / User Interview', '技术 / 业务面试', 'Entrevista Técnica', 'مقابلة تقنية', 'Entretien Technique', 'Entrevista Técnica', 'Техническое интервью', 'Fachgespräch', '기술 / 실무 면접'],

  // === DASHBOARD & BUSINESS SUMMARY ===
  'Ringkasan Bisnis': ['Business Summary', '业务概览', 'Resumen Comercial', 'ملخص الأعمال', 'Résumé Commercial', 'Resumo de Negócios', 'Бизнес-сводка', 'Geschäftsübersicht', '비즈니스 요약'],
  'Ringkasan Pelanggan (CRM)': ['CRM Summary', '客户关系概览', 'Resumen CRM', 'ملخص علاقات العملاء', 'Résumé CRM', 'Resumo de CRM', 'Сводка CRM', 'CRM-Übersicht', 'CRM 요약'],
  'Ringkasan Manajemen Risiko': ['Risk Management Summary', '风险管理概览', 'Resumen de Riesgos', 'ملخص إدارة المخاطر', 'Résumé des Risques', 'Resumo de Riscos', 'Сводка по рискам', 'Risikoübersicht', '리스크 관리 요약'],
  'Total Karyawan': ['Total Employees', '员工总数', 'Total de Empleados', 'إجمالي الموظفين', 'Total des Employés', 'Total de Funcionários', 'Всего сотрудников', 'Gesamtmitarbeiter', '총 직원 수'],
  'Pelamar': ['Applicants', '应聘者', 'Postulantes', 'المتقدمون', 'Candidats', 'Candidatos', 'Кандидаты', 'Bewerber', '지원자'],
  'Total Pelamar': ['Total Applicants', '总应聘人数', 'Total de Postulantes', 'إجمالي المتقدمين', 'Total des Candidats', 'Total de Candidatos', 'Всего кандидатов', 'Gesamtbewerber', '총 지원자 수'],
  'Tingkat Kehadiran': ['Attendance Rate', '出勤率', 'Tasa de Asistencia', 'معدل الحضور', 'Taux de Présence', 'Taxa de Presença', 'Посещаемость', 'Anwesenheitsquote', '출근율'],
  'Total Penggajian': ['Total Payroll', '总薪资', 'Nómina Total', 'إجمالي الرواتب', 'Masse Salariale', 'Folha Total', 'Фонд оплаты труда', 'Gesamtgehälter', '총 급여'],
  'Volume Penjualan (Net)': ['Net Sales Volume', '净销售额', 'Volumen de Ventas (Neto)', 'صافي حجم المبيعات', 'Volume des Ventes (Net)', 'Volume de Vendas (Líq.)', 'Чистые продажи', 'Nettoumsatz', '순매출액'],
  'Profit Margin': ['Profit Margin', '利润率', 'Margen de Beneficio', 'هامش الربح', 'Marge Bénéficiaire', 'Margem de Lucro', 'Маржа прибыли', 'Gewinnmarge', '이익률'],
  'Biaya Pokok Penjualan (COGS)': ['Cost of Goods Sold (COGS)', '销货成本 (COGS)', 'Costo de Ventas (COGS)', 'تكلفة البضاعة المباعة', 'Coût des Ventes (COGS)', 'Custo das Vendas (CMV)', 'Себестоимость (COGS)', 'Umsatzkosten (COGS)', '매출원가 (COGS)'],
  'Arus Kas Bersih (Finance)': ['Net Cash Flow (Finance)', '净现金流 (财务)', 'Flujo de Caja Neto', 'صافي التدفق النقدي', 'Flux de Trésorerie Net', 'Fluxo de Caixa Líquido', 'Чистый денежный поток', 'Netto-Cashflow', '순현금흐름'],
  'Arus Kas Bersih': ['Net Cash Flow', '净现金流', 'Flujo de Caja Neto', 'صافي التدفق النقدي', 'Flux de Trésorerie Net', 'Fluxo de Caixa Líquido', 'Чистый денежный поток', 'Netto-Cashflow', '순현금흐름'],
  'Total Pembelian (PO)': ['Total Purchasing (PO)', '采购总额 (PO)', 'Compras Totales (OC)', 'إجمالي المشتريات', 'Achats Totaux (BC)', 'Total de Compras (PC)', 'Всего закупок (PO)', 'Gesamteinkauf (PO)', '총 구매액 (PO)'],
  'Nilai Persediaan': ['Inventory Valuation', '库存价值', 'Valor del Inventario', 'قيمة المخزون', 'Valeur des Stocks', 'Valor do Estoque', 'Стоимость запасов', 'Lagerwert', '재고 자산 가치'],
  'Pelanggan Aktif': ['Active Customers', '活跃客户', 'Clientes Activos', 'العملاء النشطون', 'Clients Actifs', 'Clientes Ativos', 'Активные клиенты', 'Aktive Kunden', '활성 고객'],
  'Skor CSAT Rata-rata': ['Average CSAT Score', '平均 CSAT 评分', 'Puntuación CSAT Media', 'متوسط رضا العملاء CSAT', 'Score CSAT Moyen', 'Pontuação Média CSAT', 'Средний балл CSAT', 'Durchschnittl. CSAT', '평균 CSAT 점수'],
  'Skor Kepatuhan': ['Compliance Score', '合规评分', 'Nivel de Cumplimiento', 'درجة الامتثال', 'Score de Conformité', 'Índice de Conformidade', 'Уровень соответствия', 'Compliance-Wert', '규정 준수 점수'],
  'Volume Penjualan dan Profit': ['Sales Volume & Profit', '销售额与利润', 'Volumen de Ventas y Ganancia', 'حجم المبيعات والأرباح', 'Volume des Ventes et Profit', 'Volume de Vendas e Lucro', 'Объём продаж и прибыль', 'Umsatzvolumen & Gewinn', '매출액 및 이익'],
  'Penjualan bersih (sebelum PPN) vs profit setelah HPP': ['Net sales (before tax) vs profit after COGS', '净销售额（税前）与扣除成本后利润', 'Ventas netas (antes de IVA) vs ganancia', 'صافي المبيعات مقابل الربح بعد التكلفة', 'Ventes nettes (HT) vs profit après COGS', 'Vendas líquidas vs lucro após CMV', 'Чистые продажи и прибыль после COGS', 'Nettoumsatz vs. Gewinn nach COGS', '순매출(세전) 대비 매출원가 차감 이익'],
  'Stok Inventori': ['Inventory Stock', '库存水平', 'Stock de Inventario', 'مخزون المستودع', 'Stock d\'Inventaire', 'Estoque de Inventário', 'Складские запасы', 'Lagerbestand', '재고 현황'],
  'Berdasarkan nilai persediaan': ['Based on inventory valuation', '按库存估值计算', 'Según valor del inventario', 'بناءً على قيمة المخزون', 'Selon la valeur du stock', 'Com base no valor do estoque', 'По стоимости запасов', 'Nach Lagerwert', '재고 자산 가치 기준'],
  'Arus Kas per Bulan': ['Monthly Cash Flow', '月度现金流', 'Flujo de Caja Mensual', 'التدفق النقدي الشهري', 'Flux de Trésorerie Mensuel', 'Fluxo de Caixa Mensal', 'Денежный поток по месяцам', 'Monatlicher Cashflow', '월별 현금흐름'],
  'Kas masuk, kas keluar, dan beban operasional': ['Cash inflow, cash outflow, and operating expenses', '现金流入、流出及运营费用', 'Entradas, salidas y gastos operativos', 'التدفقات النقدية الداخلة والخارجة والتشغيلية', 'Entrées, sorties et charges d\'exploitation', 'Entradas, saídas e despesas operacionais', 'Приток, отток и операционные расходы', 'Einnahmen, Ausgaben & Betriebskosten', '현금 유입, 유출 및 운영 비용'],
  'Kas Masuk (Inflow)': ['Cash Inflow', '现金流入', 'Entradas de Caja', 'التدفقات الداخلة', 'Entrées de Trésorerie', 'Entradas de Caixa', 'Приток средств', 'Mittelzufluss', '현금 유입'],
  'Kas Keluar (Outflow)': ['Cash Outflow', '现金流出', 'Salidas de Caja', 'التدفقات الخارجة', 'Sorties de Trésorerie', 'Saídas de Caixa', 'Отток средств', 'Mittelabfluss', '현금 유출'],
  'Beban Operasional (OPEX)': ['Operating Expenses (OPEX)', '运营费用 (OPEX)', 'Gastos Operativos (OPEX)', 'المصروفات التشغيلية', 'Charges d\'Exploitation (OPEX)', 'Despesas Operacionais (OPEX)', 'Операционные расходы (OPEX)', 'Betriebskosten (OPEX)', '운영비 (OPEX)'],
  'Profit': ['Profit', '利润', 'Beneficio', 'الربح', 'Profit', 'Lucro', 'Прибыль', 'Gewinn', '이익'],
  'Total PO': ['Total PO', '采购单总数', 'Total OC', 'إجمالي أوامر الشراء', 'Total BC', 'Total PC', 'Всего заказов', 'Gesamt-PO', '총 PO'],
  'Produk Terlaris': ['Top Selling Products', '热销产品', 'Productos Más Vendidos', 'المنتجات الأكثر مبيعاً', 'Meilleures Ventes', 'Produtos Mais Vendidos', 'Лидеры продаж', 'Meistverkaufte Produkte', '베스트셀러 제품'],
  'Pembelian per Vendor': ['Purchasing by Vendor', '按供应商采购', 'Compras por Proveedor', 'المشتريات حسب المورد', 'Achats par Fournisseur', 'Compras por Fornecedor', 'Закупки по поставщикам', 'Einkauf nach Lieferant', '공급업체별 구매'],
  'Karyawan per Departemen': ['Employees by Department', '各部门员工分布', 'Empleados por Departamento', 'الموظفون حسب القسم', 'Employés par Département', 'Funcionários por Departamento', 'Сотрудники по отделам', 'Mitarbeiter nach Abteilung', '부서별 직원 수'],
  'Absensi Hari Ini': ['Today\'s Attendance', '今日考勤', 'Asistencia de Hoy', 'حضور اليوم', 'Présence du Jour', 'Frequência de Hoje', 'Посещаемость сегодня', 'Heutige Anwesenheit', '오늘의 근태'],
  'Pelamar Terbaru': ['Recent Applicants', '最新应聘者', 'Postulantes Recientes', 'أحدث المتقدمين', 'Candidats Récents', 'Candidatos Recentes', 'Недавние кандидаты', 'Neueste Bewerber', '최근 지원자'],
  'Penggajian Terbaru': ['Recent Payroll', '最近薪资发放', 'Nómina Reciente', 'أحدث الرواتب', 'Paie Récente', 'Folha Recente', 'Последние выплаты', 'Aktuelle Gehaltsabrechnung', '최근 급여'],
  'Lihat Finance': ['View Finance', '查看财务', 'Ver Finanzas', 'عرض المالية', 'Voir Finances', 'Ver Finanças', 'Открыть финансы', 'Finanzen ansehen', '재무 보기'],
  'Lihat Purchasing': ['View Purchasing', '查看采购', 'Ver Compras', 'عرض المشتريات', 'Voir Achats', 'Ver Compras', 'Открыть закупки', 'Einkauf ansehen', '구매 보기'],
  'Lihat Sales': ['View Sales', '查看销售', 'Ver Ventas', 'عرض المبيعات', 'Voir Ventes', 'Ver Vendas', 'Открыть продажи', 'Vertrieb ansehen', '영업 보기'],
  'belum ada data bulan lalu': ['no data from last month', '无上月数据', 'sin datos del mes pasado', 'لا توجد بيانات للشهر الماضي', 'pas de données du mois dernier', 'sem dados do mês passado', 'нет данных за прошлый месяц', 'keine Vorjahresdaten', '전월 데이터 없음'],
  'Tidak ada penjualan pada filter ini.': ['No sales for this filter.', '此筛选条件下无销售数据。', 'No hay ventas para este filtro.', 'لا توجد مبيعات لهذا الفلتر.', 'Aucune vente pour ce filtre.', 'Nenhuma venda para este filtro.', 'Нет продаж по данному фильтру.', 'Keine Verkäufe für diesen Filter.', '이 필터에 해당하는 매출이 없습니다.'],
  'Optimalkan pengalaman ERP Anda — lacak absensi, kelola tim, dan efisienkan operasional HR sekarang!': [
    'Optimize your ERP experience — track attendance, manage teams, and streamline HR operations today!',
    '优化您的 ERP 体验 — 立即追踪考勤、管理团队并提升人事运营效率！',
    'Optimiza tu experiencia ERP: controla la asistencia, gestiona equipos y agiliza RR. HH.',
    'حسّن تجربتك في نظام ERP — تتبع الحضور وأدر الفرق وطوّر عمليات الموارد البشرية!',
    'Optimisez votre ERP — suivez les présences, gérez vos équipes et simplifiez les RH !',
    'Otimize sua experiência ERP — acompanhe frequência, gerencie equipes e agilize o RH!',
    'Оптимизируйте работу в ERP — отслеживайте посещаемость, управляйте командой и HR!',
    'Optimieren Sie Ihr ERP — Anwesenheit verfolgen, Teams verwalten und HR straffen!',
    'ERP 환경을 최적화하세요 — 근태 추적, 팀 관리 및 인사 운영을 효율화하세요!',
  ],
  'Karyawan • Absensi • Rekrutmen • Penggajian': ['Employees • Attendance • Hiring • Payroll', '员工 • 考勤 • 招聘 • 薪资', 'Empleados • Asistencia • Reclutamiento • Nómina', 'الموظفون • الحضور • التوظيف • الرواتب', 'Employés • Présence • Recrutement • Paie', 'Funcionários • Frequência • Recrutamento • Folha', 'Сотрудники • Посещаемость • Найм • Зарплата', 'Mitarbeiter • Anwesenheit • Recruiting • Lohn', '직원 • 근태 • 채용 • 급여'],

  // === EMPLOYEES, ATTENDANCE, PAYROLL, HIRING ===
  'Daftar Karyawan': ['Employee Directory', '员工名录', 'Lista de Empleados', 'دليل الموظفين', 'Liste des Employés', 'Lista de Funcionários', 'Список сотрудников', 'Mitarbeiterliste', '직원 목록'],
  'Kelola data seluruh karyawan, penempatan cabang, dan informasi penggajian': ['Manage employee records, branch placement, and payroll information', '管理全体员工档案、分支分配和薪资信息', 'Gestiona los datos de empleados, sucursales y nómina', 'إدارة بيانات الموظفين وتوزيع الفروع ومعلومات الرواتب', 'Gérez les dossiers employés, les agences et la paie', 'Gerencie dados de funcionários, filiais e folha de pagamento', 'Управление данными сотрудников, филиалами и зарплатой', 'Verwalten Sie Mitarbeiterdaten, Filialen und Gehälter', '전체 직원 정보, 지점 배치 및 급여 정보를 관리합니다'],
  'Tambah Karyawan': ['Add Employee', '添加员工', 'Agregar Empleado', 'إضافة موظف', 'Ajouter un Employé', 'Adicionar Funcionário', 'Добавить сотрудника', 'Mitarbeiter hinzufügen', '직원 추가'],
  'Detail Karyawan': ['Employee Details', '员工详情', 'Detalles del Empleado', 'تفاصيل الموظف', 'Détails de l\'Employé', 'Detalhes do Funcionário', 'Карточка сотрудника', 'Mitarbeiterdetails', '직원 상세 정보'],
  'Nama Lengkap': ['Full Name', '全名', 'Nombre Completo', 'الاسم الكامل', 'Nom Complet', 'Nome Completo', 'Полное имя', 'Vollständiger Name', '성명'],
  'Nama Karyawan': ['Employee Name', '员工姓名', 'Nombre del Empleado', 'اسم الموظف', 'Nom de l\'Employé', 'Nome do Funcionário', 'Имя сотрудника', 'Mitarbeitername', '직원 이름'],
  'Jabatan': ['Job Title', '职位', 'Cargo', 'المسمى الوظيفي', 'Poste', 'Cargo', 'Должность', 'Position', '직책'],
  'Departemen': ['Department', '部门', 'Departamento', 'القسم', 'Département', 'Departamento', 'Отдел', 'Abteilung', '부서'],
  'Departemen & Cabang': ['Department & Branch', '部门与分支', 'Departamento y Sucursal', 'القسم والفرع', 'Département et Agence', 'Departamento e Filial', 'Отдел и филиал', 'Abteilung & Filiale', '부서 및 지점'],
  'Cabang': ['Branch', '分支机构', 'Sucursal', 'الفرع', 'Agence', 'Filial', 'Филиал', 'Filiale', '지점'],
  'Cabang / Lokasi': ['Branch / Location', '分支 / 地点', 'Sucursal / Ubicación', 'الفرع / الموقع', 'Agence / Lieu', 'Filial / Local', 'Филиал / Локация', 'Filiale / Standort', '지점 / 위치'],
  'Lokasi Cabang': ['Branch Location', '分支地点', 'Ubicación de Sucursal', 'موقع الفرع', 'Lieu de l\'Agence', 'Localização da Filial', 'Расположение филиала', 'Filialstandort', '지점 위치'],
  'Tipe Karyawan': ['Employment Type', '雇佣类型', 'Tipo de Contrato', 'نوع التوظيف', 'Type de Contrat', 'Tipo de Vínculo', 'Тип занятости', 'Beschäftigungsart', '고용 형태'],
  'Tipe': ['Type', '类型', 'Tipo', 'النوع', 'Type', 'Tipo', 'Тип', 'Typ', '유형'],
  'Gender': ['Gender', '性别', 'Género', 'الجنس', 'Genre', 'Gênero', 'Пол', 'Geschlecht', '성별'],
  'Tgl Masuk': ['Hire Date', '入职日期', 'Fecha de Ingreso', 'تاريخ التعيين', 'Date d\'Embauche', 'Data de Admissão', 'Дата найма', 'Eintrittsdatum', '입사일'],
  'Tanggal Masuk (Hire Date)': ['Hire Date', '入职日期', 'Fecha de Ingreso', 'تاريخ التعيين', 'Date d\'Embauche', 'Data de Admissão', 'Дата приёма на работу', 'Eintrittsdatum', '입사일'],
  'Email': ['Email', '电子邮箱', 'Correo Electrónico', 'البريد الإلكتروني', 'E-mail', 'E-mail', 'Эл. почта', 'E-Mail', '이메일'],
  'No. Telepon': ['Phone Number', '电话号码', 'Teléfono', 'رقم الهاتف', 'Téléphone', 'Telefone', 'Телефон', 'Telefonnummer', '전화번호'],
  'Nama Bank': ['Bank Name', '银行名称', 'Banco', 'اسم البنك', 'Banque', 'Banco', 'Банк', 'Bankname', '은행명'],
  'No. Rekening Bank': ['Bank Account No.', '银行账号', 'N.º de Cuenta', 'رقم الحساب البنكي', 'N° de Compte', 'N.º da Conta', 'Номер счёта', 'Kontonummer', '계좌번호'],
  'NPWP': ['Tax ID (NPWP)', '税号 (NPWP)', 'ID Fiscal', 'الرقم الضريبي', 'N° Fiscal', 'ID Fiscal', 'ИНН', 'Steuer-ID', '사업자/납세자 번호'],
  'Pilih departemen': ['Select department', '选择部门', 'Seleccionar departamento', 'اختر القسم', 'Choisir un département', 'Selecionar departamento', 'Выберите отдел', 'Abteilung wählen', '부서 선택'],
  'Tidak ada karyawan ditemukan.': ['No employees found.', '未找到员工。', 'No se encontraron empleados.', 'لم يتم العثور على موظفين.', 'Aucun employé trouvé.', 'Nenhum funcionário encontrado.', 'Сотрудники не найдены.', 'Keine Mitarbeiter gefunden.', '직원을 찾을 수 없습니다.'],
  'Memuat data karyawan...': ['Loading employee data...', '正在加载员工数据...', 'Cargando empleados...', 'جارٍ تحميل بيانات الموظفين...', 'Chargement des employés...', 'Carregando funcionários...', 'Загрузка сотрудников...', 'Lade Mitarbeiterdaten...', '직원 데이터를 불러오는 중...'],

  // Attendance
  'Laporan Absensi': ['Attendance Report', '考勤报表', 'Informe de Asistencia', 'تقرير الحضور', 'Rapport de Présence', 'Relatório de Frequência', 'Отчёт о посещаемости', 'Anwesenheitsbericht', '근태 보고서'],
  'Rekap kehadiran harian, shift, lembur, dan status izin karyawan': ['Daily attendance summary, shifts, overtime, and employee leave status', '每日考勤汇总、班次、加班及员工休假状态', 'Resumen diario de asistencia, turnos, horas extra y permisos', 'ملخص الحضور اليومي والورديات والعمل الإضافي والإجازات', 'Suivi quotidien des présences, horaires, heures sup. et congés', 'Resumo diário de frequência, turnos, horas extras e licenças', 'Ежедневный учёт явок, смен, переработок и отпусков', 'Tägliche Anwesenheit, Schichten, Überstunden & Urlaub', '일일 출근 현황, 근무조, 초과근무 및 휴가 상태를 관리합니다'],
  'Tren Absensi Harian (14 Hari Kerja Terakhir)': ['Daily Attendance Trend (Last 14 Workdays)', '每日考勤趋势（最近 14 个工作日）', 'Tendencia de Asistencia (Últimos 14 días)', 'اتجاه الحضور اليومي (آخر 14 يوم عمل)', 'Tendance des Présences (14 derniers jours)', 'Tendência de Frequência (Últimos 14 dias)', 'Динамика посещаемости (14 рабочих дней)', 'Anwesenheitstrend (Letzte 14 Arbeitstage)', '일일 근태 추이 (최근 14 근무일)'],
  'Tambah Absensi': ['Add Attendance', '添加考勤', 'Agregar Asistencia', 'إضافة سجل حضور', 'Ajouter une Présence', 'Adicionar Frequência', 'Добавить отметку', 'Anwesenheit hinzufügen', '근태 추가'],
  'Detail Absensi': ['Attendance Details', '考勤详情', 'Detalles de Asistencia', 'تفاصيل الحضور', 'Détails de Présence', 'Detalhes de Frequência', 'Детали посещаемости', 'Anwesenheitsdetails', '근태 상세'],
  'ID Absensi': ['Attendance ID', '考勤编号', 'ID de Asistencia', 'معرف الحضور', 'ID de Présence', 'ID de Frequência', 'ID посещаемости', 'Anwesenheits-ID', '근태 ID'],
  'Tanggal': ['Date', '日期', 'Fecha', 'التاريخ', 'Date', 'Data', 'Дата', 'Datum', '날짜'],
  'Shift': ['Shift', '班次', 'Turno', 'الوردية', 'Équipe / Shift', 'Turno', 'Смена', 'Schicht', '근무조'],
  'Jam Masuk': ['Check-in', '签到时间', 'Hora de Entrada', 'وقت الدخول', 'Heure d\'Entrée', 'Entrada', 'Приход', 'Kommen', '출근 시간'],
  'Jam Keluar': ['Check-out', '签退时间', 'Hora de Salida', 'وقت الخروج', 'Heure de Sortie', 'Saída', 'Уход', 'Gehen', '퇴근 시간'],
  'Jam Kerja': ['Work Hours', '工作时长', 'Horas Trabajadas', 'ساعات العمل', 'Heures Travaillées', 'Horas Trabalhadas', 'Рабочие часы', 'Arbeitsstunden', '근무 시간'],
  'Jam Lembur': ['Overtime Hours', '加班时长', 'Horas Extra', 'ساعات العمل الإضافي', 'Heures Sup.', 'Horas Extras', 'Сверхурочные (ч)', 'Überstunden', '초과근무 시간'],
  'Catatan': ['Notes', '备注', 'Notas', 'ملاحظات', 'Notes', 'Notas', 'Примечания', 'Notizen', '메모'],
  'Catatan / Alasan': ['Notes / Reason', '备注 / 原因', 'Notas / Motivo', 'ملاحظات / السبب', 'Notes / Motif', 'Notas / Motivo', 'Примечания / Причина', 'Notizen / Grund', '메모 / 사유'],
  'Catatan / Deskripsi': ['Notes / Description', '备注 / 描述', 'Notas / Descripción', 'ملاحظات / الوصف', 'Notes / Description', 'Notas / Descrição', 'Примечания / Описание', 'Notizen / Beschreibung', '메모 / 설명'],
  'Memuat data absensi...': ['Loading attendance data...', '正在加载考勤数据...', 'Cargando asistencia...', 'جارٍ تحميل بيانات الحضور...', 'Chargement des présences...', 'Carregando frequência...', 'Загрузка посещаемости...', 'Lade Anwesenheitsdaten...', '근태 데이터를 불러오는 중...'],
  'Tidak ada data absensi ditemukan.': ['No attendance records found.', '未找到考勤记录。', 'No se encontraron registros de asistencia.', 'لم يتم العثور على سجلات حضور.', 'Aucune présence trouvée.', 'Nenhum registro de frequência.', 'Записи посещаемости не найдены.', 'Keine Anwesenheitsdaten gefunden.', '근태 기록이 없습니다.'],
  'Belum ada data absensi.': ['No attendance data yet.', '暂无考勤数据。', 'Aún no hay datos de asistencia.', 'لا توجد بيانات حضور بعد.', 'Aucune donnée de présence.', 'Sem dados de frequência.', 'Данных о посещаемости пока нет.', 'Noch keine Anwesenheitsdaten.', '아직 근태 데이터가 없습니다.'],

  // Payroll
  'Data Penggajian': ['Payroll Data', '薪资数据', 'Datos de Nómina', 'بيانات الرواتب', 'Données de Paie', 'Dados da Folha', 'Данные по зарплате', 'Gehaltsdaten', '급여 데이터'],
  'Laporan slip gaji bulanan, rekap kehadiran, lembur, bonus, BPJS, dan PPh 21': ['Monthly payslips, attendance summary, overtime, bonuses, social security, and income tax', '月度工资单、考勤汇总、加班、奖金、社保及个人所得税', 'Recibos mensuales, asistencia, horas extra, bonos e impuestos', 'قسائم الرواتب الشهرية والحضور والعمل الإضافي والمكافآت والضرائب', 'Fiches de paie mensuelles, présences, primes, cotisations et impôts', 'Holerites mensais, frequência, horas extras, bônus e impostos', 'Ежемесячные расчётные листки, надбавки, бонусы и налоги', 'Monatliche Abrechnungen, Überstunden, Boni & Steuern', '월별 급여 명세서, 근태, 초과근무, 상여금, 보험 및 소득세 보고서'],
  'Tambah Penggajian': ['Add Payroll', '新增薪资记录', 'Agregar Nómina', 'إضافة راتب', 'Ajouter une Paie', 'Adicionar Folha', 'Добавить выплату', 'Abrechnung hinzufügen', '급여 추가'],
  'Detail Slip Penggajian': ['Payslip Details', '工资单详情', 'Detalles del Recibo', 'تفاصيل قسيمة الراتب', 'Détails de la Fiche de Paie', 'Detalhes do Holerite', 'Детали расчётного листка', 'Abrechnungsdetails', '급여 명세서 상세'],
  'Periode': ['Period', '周期', 'Período', 'الفترة', 'Période', 'Período', 'Период', 'Zeitraum', '기간'],
  'Periode Bulan': ['Month Period', '月份周期', 'Período Mensual', 'فترة الشهر', 'Période Mensuelle', 'Período Mensal', 'Месячный период', 'Monatszeitraum', '월별 기간'],
  'Gaji Pokok': ['Base Salary', '基本工资', 'Salario Base', 'الراتب الأساسي', 'Salaire de Base', 'Salário Base', 'Оклад', 'Grundgehalt', '기본급'],
  'Tunjangan': ['Allowances', '津贴补贴', 'Asignaciones', 'البدلات', 'Indemnités', 'Benefícios', 'Надбавки', 'Zulagen', '수당'],
  'Lembur & Bonus': ['Overtime & Bonus', '加班与奖金', 'Horas Extra y Bono', 'العمل الإضافي والمكافأة', 'Heures Sup. et Prime', 'Horas Extras e Bônus', 'Сверхурочные и бонус', 'Überstunden & Bonus', '초과근무 및 상여금'],
  'Upah Lembur': ['Overtime Pay', '加班费', 'Pago de Horas Extra', 'أجر العمل الإضافي', 'Heures Supplémentaires', 'Adicional Noturno/Extra', 'Оплата сверхурочных', 'Überstundenvergütung', '초과근무 수당'],
  'Bonus': ['Bonus', '奖金', 'Bono', 'المكافأة', 'Prime', 'Bônus', 'Премия', 'Bonus', '상여금'],
  'Gaji Kotor': ['Gross Salary', '应发工资', 'Salario Bruto', 'الراتب الإجمالي', 'Salaire Brut', 'Salário Bruto', 'Зарплата (брутто)', 'Bruttogehalt', '총 지급액'],
  'Total Gaji Kotor': ['Total Gross Salary', '应发工资总额', 'Salario Bruto Total', 'إجمالي الراتب الإجمالي', 'Total Salaire Brut', 'Total Salário Bruto', 'Всего начислено', 'Gesamtbrutto', '총 급여액'],
  'Potongan': ['Deductions', '扣款', 'Deducciones', 'الخصومات', 'Déductions', 'Descontos', 'Удержания', 'Abzüge', '공제액'],
  'Total Potongan': ['Total Deductions', '总扣款', 'Total Deducciones', 'إجمالي الخصومات', 'Total Déductions', 'Total de Descontos', 'Всего удержано', 'Gesamtabzüge', '총 공제액'],
  'Potongan Telat & Absen': ['Late & Absence Deduction', '迟到与缺勤扣款', 'Descuento por Tardanza/Ausencia', 'خصم التأخير والغياب', 'Retenue Retard/Absence', 'Desconto Atraso/Falta', 'Удержание за опоздания/прогулы', 'Abzug Verspätung/Fehlen', '지각 및 결근 공제'],
  'Gaji Bersih': ['Net Salary', '实发工资', 'Salario Neto', 'صافي الراتب', 'Salaire Net', 'Salário Líquido', 'К выплате (нетто)', 'Nettogehalt', '실수령액'],
  'Total Gaji Bersih': ['Total Net Salary', '实发工资总额', 'Salario Neto Total', 'إجمالي صافي الراتب', 'Total Salaire Net', 'Total Salário Líquido', 'Всего к выплате', 'Gesamtnetto', '총 실수령액'],
  'Gaji Bersih (Take Home Pay)': ['Net Salary (Take Home Pay)', '实发工资（到手薪资）', 'Salario Neto (A Percibir)', 'صافي الراتب المستلم', 'Salaire Net à Payer', 'Salário Líquido', 'Чистая зарплата на руки', 'Nettogehalt (Auszahlung)', '실수령액 (세후 급여)'],
  'Hari Kerja / Hadir': ['Workdays / Present', '工作日 / 出勤', 'Días Laborales / Asistencia', 'أيام العمل / الحضور', 'Jours Travaillés / Présence', 'Dias Úteis / Presença', 'Раб. дни / Явка', 'Arbeitstage / Anwesend', '근무일 / 출근'],
  'Telat / Cuti / Absen / Jam Lembur': ['Late / Leave / Absent / OT Hrs', '迟到 / 休假 / 缺勤 / 加班', 'Tarde / Permiso / Ausente / HE', 'تأخر / إجازة / غياب / إضافي', 'Retard / Congé / Absent / HS', 'Atraso / Licença / Falta / HE', 'Опозд. / Отп. / Прогул / Св.', 'Spät / Urlaub / Fehlend / ÜS', '지각 / 휴가 / 결근 / 초과'],
  'Status Pembayaran': ['Payment Status', '付款状态', 'Estado de Pago', 'حالة الدفع', 'Statut de Paiement', 'Status do Pagamento', 'Статус оплаты', 'Zahlungsstatus', '결제 상태'],
  'Tgl Bayar': ['Pay Date', '发薪日期', 'Fecha de Pago', 'تاريخ الدفع', 'Date de Paiement', 'Data de Pagamento', 'Дата выплаты', 'Zahldatum', '지급일'],
  'Tanggal Pembayaran': ['Payment Date', '付款日期', 'Fecha de Pago', 'تاريخ الدفع', 'Date de Paiement', 'Data de Pagamento', 'Дата оплаты', 'Zahlungsdatum', '결제일'],
  'Memuat data penggajian...': ['Loading payroll data...', '正在加载薪资数据...', 'Cargando nómina...', 'جارٍ تحميل الرواتب...', 'Chargement de la paie...', 'Carregando folha...', 'Загрузка зарплат...', 'Lade Gehaltsdaten...', '급여 데이터를 불러오는 중...'],
  'Tidak ada data penggajian ditemukan.': ['No payroll records found.', '未找到薪资记录。', 'No se encontraron registros de nómina.', 'لم يتم العثور على سجلات رواتب.', 'Aucune fiche de paie trouvée.', 'Nenhum registro de folha.', 'Записи о зарплате не найдены.', 'Keine Gehaltsdaten gefunden.', '급여 기록이 없습니다.'],

  // Hiring
  'Daftar Pelamar': ['Applicant List', '应聘者列表', 'Lista de Postulantes', 'قائمة المتقدمين', 'Liste des Candidats', 'Lista de Candidatos', 'Список кандидатов', 'Bewerberliste', '지원자 목록'],
  'Pipeline lamaran kandidat, tahapan wawancara, penawaran gaji, dan penerimaan': ['Candidate application pipeline, interview stages, salary offers, and onboarding', '候选人申请管道、面试阶段、薪资邀约与入职录用', 'Proceso de selección, entrevistas, ofertas salariales y contratación', 'مسار طلبات المرشحين ومراحل المقابلة وعروض الرواتب والتعيين', 'Pipeline de candidatures, entretiens, offres et recrutement', 'Funil de candidaturas, entrevistas, propostas salariais e contratação', 'Воронка кандидатов, этапы интервью, офферы и найм', 'Bewerbungspipeline, Interviews, Gehaltsangebote & Einstellung', '후보자 지원 파이프라인, 면접 단계, 연봉 제안 및 채용 현황'],
  'Tambah Pelamar': ['Add Applicant', '添加应聘者', 'Agregar Postulante', 'إضافة متقدم', 'Ajouter un Candidat', 'Adicionar Candidato', 'Добавить кандидата', 'Bewerber hinzufügen', '지원자 추가'],
  'Detail Pelamar': ['Applicant Details', '应聘者详情', 'Detalles del Postulante', 'تفاصيل المتقدم', 'Détails du Candidat', 'Detalhes do Candidato', 'Карточка кандидата', 'Bewerberdetails', '지원자 상세'],
  'Nama Kandidat': ['Candidate Name', '候选人姓名', 'Nombre del Candidato', 'اسم المرشح', 'Nom du Candidat', 'Nome do Candidato', 'Имя кандидата', 'Bewerbername', '후보자 성명'],
  'Email Kandidat': ['Candidate Email', '候选人邮箱', 'Correo del Candidato', 'بريد المرشح', 'E-mail du Candidat', 'E-mail do Candidato', 'Email кандидата', 'Bewerber-E-Mail', '후보자 이메일'],
  'Telepon Kandidat': ['Candidate Phone', '候选人电话', 'Teléfono del Candidato', 'هاتف المرشح', 'Téléphone du Candidat', 'Telefone do Candidato', 'Телефон кандидата', 'Bewerbertelefon', '후보자 전화번호'],
  'Posisi & Requisition': ['Position & Requisition', '职位与招聘需求', 'Puesto y Requisición', 'الوظيفة وطلب التوظيف', 'Poste et Demande', 'Cargo e Requisição', 'Вакансия и заявка', 'Position & Anforderung', '직무 및 채용 요청'],
  'Posisi Dilamar (Job Title)': ['Applied Position (Job Title)', '应聘职位', 'Puesto Solicitado', 'الوظيفة المتقدم لها', 'Poste Demandé', 'Cargo Pretendido', 'Желаемая должность', 'Beworbene Position', '지원 직무'],
  'Sumber': ['Source', '来源', 'Fuente', 'المصدر', 'Source', 'Fonte', 'Источник', 'Quelle', '출처'],
  'Sumber Lamaran': ['Application Source', '应聘渠道', 'Fuente de Solicitud', 'مصدر التقديم', 'Source de Candidature', 'Fonte da Candidatura', 'Источник отклика', 'Bewerbungsquelle', '지원 경로'],
  'Tahap': ['Stage', '阶段', 'Etapa', 'المرحلة', 'Étape', 'Etapa', 'Этап', 'Phase', '단계'],
  'Tahap Saat Ini (Stage)': ['Current Stage', '当前阶段', 'Etapa Actual', 'المرحلة الحالية', 'Étape Actuelle', 'Etapa Atual', 'Текущий этап', 'Aktuelle Phase', '현재 단계'],
  'Status Lamaran': ['Application Status', '申请状态', 'Estado de Solicitud', 'حالة الطلب', 'Statut de Candidature', 'Status da Candidatura', 'Статус заявки', 'Bewerbungsstatus', '지원 상태'],
  'Ekspektasi Gaji': ['Expected Salary', '期望薪资', 'Expectativa Salarial', 'الراتب المتوقع', 'Prétentions Salariales', 'Pretensão Salarial', 'Ожидаемая зарплата', 'Gehaltsvorstellung', '희망 연봉'],
  'Gaji Ditawarkan': ['Offered Salary', '提供薪资', 'Salario Ofrecido', 'الراتب المعروض', 'Salaire Proposé', 'Salário Ofertado', 'Предложенная зарплата', 'Angebotenes Gehalt', '제안 연봉'],
  'Rekruter': ['Recruiter', '招聘负责人', 'Reclutador', 'مسؤول التوظيف', 'Recruteur', 'Recrutador', 'Рекрутер', 'Recruiter', '채용 담당자'],
  'Tgl Melamar': ['Applied Date', '申请日期', 'Fecha de Solicitud', 'تاريخ التقديم', 'Date de Candidature', 'Data de Inscrição', 'Дата отклика', 'Bewerbungsdatum', '지원일'],
  'Tanggal Melamar': ['Application Date', '申请日期', 'Fecha de Solicitud', 'تاريخ التقديم', 'Date de Candidature', 'Data de Candidatura', 'Дата подачи', 'Bewerbungsdatum', '지원일'],
  'Tanggal Interview': ['Interview Date', '面试日期', 'Fecha de Entrevista', 'تاريخ المقابلة', 'Date d\'Entretien', 'Data da Entrevista', 'Дата интервью', 'Gesprächstermin', '면접일'],
  'Tanggal Offer / Hire': ['Offer / Hire Date', '发薪 / 入职日期', 'Fecha Oferta / Ingreso', 'تاريخ العرض / التعيين', 'Date d\'Offre / Embauche', 'Data Proposta / Admissão', 'Дата оффера / найма', 'Angebots-/Eintrittsdatum', '제안 / 입사일'],
  'Tidak ada pelamar': ['No applicants', '暂无应聘者', 'Sin postulantes', 'لا يوجد متقدمون', 'Aucun candidat', 'Sem candidatos', 'Нет кандидатов', 'Keine Bewerber', '지원자 없음'],
  'Tidak ada pelamar ditemukan.': ['No applicants found.', '未找到应聘者。', 'No se encontraron postulantes.', 'لم يتم العثور على متقدمين.', 'Aucun candidat trouvé.', 'Nenhum candidato encontrado.', 'Кандидаты не найдены.', 'Keine Bewerber gefunden.', '지원자를 찾을 수 없습니다.'],

  // === PROJECTS ===
  'Pantau tahapan, kategori, cabang, tagihan jatuh tempo, dan profitabilitas proyek': ['Track project phases, categories, branches, overdue billing, and profitability', '监控项目阶段、类别、分支、逾期账单与项目盈利能力', 'Supervisa fases, categorías, sucursales, facturas vencidas y rentabilidad', 'تتبع مراحل المشاريع والفئات والفروع والفواتير المتأخرة والربحية', 'Suivez phases, catégories, agences, factures échues et rentabilité', 'Acompanhe fases, categorias, filiais, faturas vencidas e rentabilidade', 'Контроль этапов, категорий, филиалов, просрочек и рентабельности проектов', 'Verfolgen Sie Phasen, Kategorien, Filialen, Fälligkeiten & Rentabilität', '프로젝트 단계, 카테고리, 지점, 연체 청구서 및 수익성을 모니터링합니다'],
  'Proyek Baru': ['New Project', '新建项目', 'Nuevo Proyecto', 'مشروع جديد', 'Nouveau Projet', 'Novo Projeto', 'Новый проект', 'Neues Projekt', '새 프로젝트'],
  'Edit Proyek': ['Edit Project', '编辑项目', 'Editar Proyecto', 'تعديل المشروع', 'Modifier le Projet', 'Editar Projeto', 'Редактировать проект', 'Projekt bearbeiten', '프로젝트 편집'],
  'Hapus Proyek': ['Delete Project', '删除项目', 'Eliminar Proyecto', 'حذف المشروع', 'Supprimer le Projet', 'Excluir Projeto', 'Удалить проект', 'Projekt löschen', '프로젝트 삭제'],
  'Tambah Fase': ['Add Phase', '添加阶段', 'Agregar Fase', 'إضافة مرحلة', 'Ajouter une Phase', 'Adicionar Fase', 'Добавить этап', 'Phase hinzufügen', '단계 추가'],
  'Edit Fase': ['Edit Phase', '编辑阶段', 'Editar Fase', 'تعديل المرحلة', 'Modifier la Phase', 'Editar Fase', 'Изменить этап', 'Phase bearbeiten', '단계 편집'],
  'Hapus Fase': ['Delete Phase', '删除阶段', 'Eliminar Fase', 'حذف المرحلة', 'Supprimer la Phase', 'Excluir Fase', 'Удалить этап', 'Phase löschen', '단계 삭제'],
  'Simpan Fase': ['Save Phase', '保存阶段', 'Guardar Fase', 'حفظ المرحلة', 'Enregistrer la Phase', 'Salvar Fase', 'Сохранить этап', 'Phase speichern', '단계 저장'],
  'Nama Proyek': ['Project Name', '项目名称', 'Nombre del Proyecto', 'اسم المشروع', 'Nom du Projet', 'Nome do Projeto', 'Название проекта', 'Projektname', '프로젝트명'],
  'Kategori Proyek': ['Project Category', '项目类别', 'Categoría de Proyecto', 'فئة المشروع', 'Catégorie de Projet', 'Categoria do Projeto', 'Категория проекта', 'Projektkategorie', '프로젝트 카테고리'],
  'Status Proyek': ['Project Status', '项目状态', 'Estado del Proyecto', 'حالة المشروع', 'Statut du Projet', 'Status do Projeto', 'Статус проекта', 'Projektstatus', '프로젝트 상태'],
  'Proyek & Kategori': ['Project & Category', '项目与类别', 'Proyecto y Categoría', 'المشروع والفئة', 'Projet et Catégorie', 'Projeto e Categoria', 'Проект и категория', 'Projekt & Kategorie', '프로젝트 및 카테고리'],
  'Pelanggan & Cabang': ['Customer & Branch', '客户与分支', 'Cliente y Sucursal', 'العميل والفرع', 'Client et Agence', 'Cliente e Filial', 'Клиент и филиал', 'Kunde & Filiale', '고객 및 지점'],
  'Manajer': ['Manager', '经理', 'Gerente', 'المدير', 'Responsable', 'Gerente', 'Менеджер', 'Manager', '관리자'],
  'Manajer Proyek': ['Project Manager', '项目经理', 'Gerente de Proyecto', 'مدير المشروع', 'Chef de Projet', 'Gerente de Projeto', 'Руководитель проекта', 'Projektmanager', '프로젝트 관리자'],
  'Nama Manajer Proyek': ['Project Manager Name', '项目经理姓名', 'Nombre del Gerente', 'اسم مدير المشروع', 'Nom du Chef de Projet', 'Nome do Gerente', 'Имя руководителя проекта', 'Name des Projektmanagers', '프로젝트 관리자명'],
  'Progres': ['Progress', '进度', 'Progreso', 'التقدم', 'Progression', 'Progresso', 'Прогресс', 'Fortschritt', '진행률'],
  'Progres Keseluruhan': ['Overall Progress', '总体进度', 'Progreso General', 'التقدم الإجمالي', 'Progression Globale', 'Progresso Geral', 'Общий прогресс', 'Gesamtfortschritt', '전체 진행률'],
  'Nilai Kontrak': ['Contract Value', '合同金额', 'Valor del Contrato', 'قيمة العقد', 'Valeur du Contrat', 'Valor do Contrato', 'Сумма контракта', 'Vertragswert', '계약 금액'],
  'Nilai kontrak': ['Contract value', '合同金额', 'Valor del contrato', 'قيمة العقد', 'Valeur du contrat', 'Valor do contrato', 'Сумма контракта', 'Vertragswert', '계약 금액'],
  'Nilai Kontrak Proyek': ['Project Contract Value', '项目合同额', 'Valor del Contrato', 'قيمة عقد المشروع', 'Montant du Contrat', 'Valor do Contrato', 'Стоимость проекта', 'Projektvertragswert', '프로젝트 계약 금액'],
  'Nilai Kontrak Fase': ['Phase Contract Value', '阶段合同额', 'Valor de la Fase', 'قيمة عقد المرحلة', 'Montant de la Phase', 'Valor da Fase', 'Стоимость этапа', 'Phasenwert', '단계 계약 금액'],
  'Tertagih': ['Billed', '已开票', 'Facturado', 'مفوتر', 'Facturé', 'Faturado', 'Выставлено', 'Abgerechnet', '청구됨'],
  'Tertagih / Billed': ['Billed', '已开票', 'Facturado', 'مفوتر', 'Facturé', 'Faturado', 'Выставлено', 'Abgerechnet', '청구액'],
  'Ditagih (Billed)': ['Billed', '已开票', 'Facturado', 'مفوتر', 'Facturé', 'Faturado', 'Выставлено', 'Abgerechnet', '청구 완료'],
  'Terbayar (Est.)': ['Paid (Est.)', '已付款（估算）', 'Pagado (Est.)', 'مدفوع (تقديري)', 'Payé (Est.)', 'Pago (Est.)', 'Оплачено (оц.)', 'Bezahlt (gesch.)', '지급 완료 (추정)'],
  'Biaya Aktual': ['Actual Cost', '实际成本', 'Costo Real', 'التكلفة الفعلية', 'Coût Réel', 'Custo Real', 'Факт. затраты', 'Ist-Kosten', '실제 비용'],
  'Laba Kotor': ['Gross Profit', '毛利润', 'Ganancia Bruta', 'إجمالي الربح', 'Marge Brute', 'Lucro Bruto', 'Валовая прибыль', 'Bruttogewinn', '매출총이익'],
  'Biaya Aktual • Laba Kotor': ['Actual Cost • Gross Profit', '实际成本 • 毛利润', 'Costo Real • Ganancia Bruta', 'التكلفة الفعلية • إجمالي الربح', 'Coût Réel • Marge Brute', 'Custo Real • Lucro Bruto', 'Факт. затраты • Вал. прибыль', 'Ist-Kosten • Bruttogewinn', '실제 비용 • 매출총이익'],
  'Ringkasan Proyek': ['Project Summary', '项目概览', 'Resumen del Proyecto', 'ملخص المشروع', 'Résumé du Projet', 'Resumo do Projeto', 'Сводка по проекту', 'Projektübersicht', '프로젝트 요약'],
  'Ringkasan Fase Proyek': ['Project Phase Summary', '项目阶段汇总', 'Resumen de Fases', 'ملخص مراحل المشروع', 'Résumé des Phases', 'Resumo das Fases', 'Сводка по этапам', 'Phasenübersicht', '프로젝트 단계 요약'],
  'Fase Proyek': ['Project Phases', '项目阶段', 'Fases del Proyecto', 'مراحل المشروع', 'Phases du Projet', 'Fases do Projeto', 'Этапы проекта', 'Projektphasen', '프로젝트 단계'],
  'Fase & Jadwal': ['Phases & Schedule', '阶段与排期', 'Fases y Cronograma', 'المراحل والجدول', 'Phases et Planning', 'Fases e Cronograma', 'Этапы и график', 'Phasen & Zeitplan', '단계 및 일정'],
  'Distribusi Nilai / Tagihan per Fase': ['Value / Billing Distribution by Phase', '各阶段价值/账单分布', 'Distribución por Fase', 'توزيع القيمة/الفوترة حسب المرحلة', 'Répartition par Phase', 'Distribuição por Fase', 'Распределение по этапам', 'Verteilung nach Phase', '단계별 금액/청구 분포'],
  'Faktur Jatuh Tempo (Overdue Invoice)': ['Overdue Invoices', '逾期发票', 'Facturas Vencidas', 'الفواتير المتأخرة', 'Factures Échues', 'Faturas Vencidas', 'Просроченные счета', 'Überfällige Rechnungen', '연체 청구서'],
  'Nominal Faktur Tertunggak': ['Overdue Invoice Amount', '逾期发票金额', 'Monto Vencido', 'قيمة الفواتير المتأخرة', 'Montant Échu', 'Valor Vencido', 'Сумма просрочки', 'Überfälliger Betrag', '연체 청구 금액'],
  'Jatuh Tempo Faktur Tertunggak': ['Overdue Invoice Due Date', '逾期账单到期日', 'Vencimiento de Factura', 'تاريخ استحقاق الفاتورة', 'Échéance de Facture', 'Vencimento da Fatura', 'Срок оплаты счёта', 'Fälligkeitsdatum', '연체 청구서 만기일'],
  'Jumlah Tertunggak': ['Overdue Amount', '逾期金额', 'Importe Vencido', 'المبلغ المتأخر', 'Montant Échu', 'Valor em Atraso', 'Сумма долга', 'Rückständiger Betrag', '연체 금액'],
  'TOTAL TUNGGAKAN': ['TOTAL OVERDUE', '逾期总额', 'TOTAL VENCIDO', 'إجمالي المتأخرات', 'TOTAL ÉCHU', 'TOTAL VENCIDO', 'ВСЕГО ПРОСРОЧЕНО', 'GESAMT ÜBERFÄLLIG', '총 연체액'],
  'Status Faktur': ['Invoice Status', '发票状态', 'Estado de Factura', 'حالة الفاتورة', 'Statut de Facture', 'Status da Fatura', 'Статус счёта', 'Rechnungsstatus', '청구서 상태'],
  'Nama Fase': ['Phase Name', '阶段名称', 'Nombre de la Fase', 'اسم المرحلة', 'Nom de la Phase', 'Nome da Fase', 'Название этапа', 'Phasenname', '단계명'],
  'Status Fase': ['Phase Status', '阶段状态', 'Estado de la Fase', 'حالة المرحلة', 'Statut de la Phase', 'Status da Fase', 'Статус этапа', 'Phasenstatus', '단계 상태'],
  'Mulai Fase': ['Phase Start', '阶段开始', 'Inicio de Fase', 'بداية المرحلة', 'Début de Phase', 'Início da Fase', 'Начало этапа', 'Phasenbeginn', '단계 시작일'],
  'Selesai Fase': ['Phase End', '阶段结束', 'Fin de Fase', 'نهاية المرحلة', 'Fin de Phase', 'Término da Fase', 'Конец этапа', 'Phasenende', '단계 종료일'],
  'Jatuh Tempo': ['Due Date', '到期日', 'Vencimiento', 'تاريخ الاستحقاق', 'Échéance', 'Vencimento', 'Срок', 'Fälligkeit', '만기일'],
  'Perencanaan': ['Planning', '规划中', 'Planificación', 'التخطيط', 'Planification', 'Planejamento', 'Планирование', 'Planung', '계획'],
  'Sesuai Jadwal': ['On Track', '按计划进行', 'En Plazo', 'وفق الجدول', 'Dans les Temps', 'No Prazo', 'По графику', 'Im Zeitplan', '정상 진행'],
  'Inspeksi / Tahap Akhir': ['Inspection / Final Stage', '验收 / 最终阶段', 'Inspección / Etapa Final', 'فحص / المرحلة النهائية', 'Inspection / Phase Finale', 'Inspeção / Etapa Final', 'Приёмка / Финал', 'Abnahme / Endphase', '검수 / 최종 단계'],
  'N/A (Proyek Tidak Berjalan)': ['N/A (Inactive Project)', '不适用（项目未运行）', 'N/A (Proyecto inactivo)', 'غير متاح (مشروع غير نشط)', 'N/A (Projet inactif)', 'N/A (Projeto inativo)', 'Н/Д (Проект не активен)', 'N/A (Inaktives Projekt)', '해당 없음 (비활성 프로젝트)'],
  'Group By: Kategori': ['Group By: Category', '按类别分组', 'Agrupar por: Categoría', 'تجميع حسب: الفئة', 'Grouper par : Catégorie', 'Agrupar por: Categoria', 'Группировка: Категория', 'Gruppieren: Kategorie', '그룹화: 카테고리'],
  'Group By: Status': ['Group By: Status', '按状态分组', 'Agrupar por: Estado', 'تجميع حسب: الحالة', 'Grouper par : Statut', 'Agrupar por: Status', 'Группировка: Статус', 'Gruppieren: Status', '그룹화: 상태'],
  'Group By: Cabang': ['Group By: Branch', '按分支分组', 'Agrupar por: Sucursal', 'تجميع حسب: الفرع', 'Grouper par : Agence', 'Agrupar por: Filial', 'Группировка: Филиал', 'Gruppieren: Filiale', '그룹화: 지점'],
  'Group By: Tahap': ['Group By: Stage', '按阶段分组', 'Agrupar por: Etapa', 'تجميع حسب: المرحلة', 'Grouper par : Étape', 'Agrupar por: Etapa', 'Группировка: Этап', 'Gruppieren: Phase', '그룹화: 단계'],
  'Tidak ada proyek': ['No projects', '暂无项目', 'Sin proyectos', 'لا توجد مشاريع', 'Aucun projet', 'Sem projetos', 'Нет проектов', 'Keine Projekte', '프로젝트 없음'],
  'Tidak ada proyek ditemukan.': ['No projects found.', '未找到项目。', 'No se encontraron proyectos.', 'لم يتم العثور على مشاريع.', 'Aucun projet trouvé.', 'Nenhum projeto encontrado.', 'Проекты не найдены.', 'Keine Projekte gefunden.', '프로젝트를 찾을 수 없습니다.'],
});

// === KAMUS BATCH B: FINANCE, SALES, PURCHASING, INVENTORY, CRM, RISK, TASKS & CALENDAR ===
Object.assign(ERP_I18N_ROWS, {
  // === FINANCE, SALES, PURCHASING, INVENTORY ===
  'Finance • Sales • Purchasing • Inventory': ['Finance • Sales • Purchasing • Inventory', '财务 • 销售 • 采购 • 库存', 'Finanzas • Ventas • Compras • Inventario', 'المالية • المبيعات • المشتريات • المخزون', 'Finances • Ventes • Achats • Inventaire', 'Finanças • Vendas • Compras • Estoque', 'Финансы • Продажи • Закупки • Склад', 'Finanzen • Vertrieb • Einkauf • Lager', '재무 • 영업 • 구매 • 재고'],
  'Transaksi Keuangan': ['Financial Transactions', '财务交易', 'Transacciones Financieras', 'المعاملات المالية', 'Transactions Financières', 'Transações Financeiras', 'Финансовые операции', 'Finanztransaktionen', '재무 거래'],
  'Transaksi pemasukan, pengeluaran, HPP, dan buku besar keuangan': ['Income, expense, COGS transactions, and general ledger', '收入、支出、成本交易及财务总账', 'Ingresos, gastos, costo de ventas y libro mayor', 'معاملات الدخل والمصروفات وتكلفة البضاعة ودفتر الأستاذ', 'Recettes, dépenses, COGS et grand livre comptable', 'Receitas, despesas, CMV e livro razão financeiro', 'Доходы, расходы, себестоимость и главная книга', 'Einnahmen, Ausgaben, COGS & Hauptbuch', '수입, 지출, 매출원가 및 재무 원장 거래'],
  'Total Pemasukan (Inflow)': ['Total Inflow', '总流入', 'Ingresos Totales', 'إجمالي التدفقات الداخلة', 'Total Entrées', 'Total de Entradas', 'Всего поступлений', 'Gesamteinnahmen', '총 유입액'],
  'Total Pengeluaran (Outflow)': ['Total Outflow', '总流出', 'Egresos Totales', 'إجمالي التدفقات الخارجة', 'Total Sorties', 'Total de Saídas', 'Всего выплат', 'Gesamtausgaben', '총 유출액'],
  'Jumlah Transaksi': ['Transaction Count', '交易笔数', 'Cantidad de Transacciones', 'عدد المعاملات', 'Nombre de Transactions', 'Qtd. de Transações', 'Кол-во операций', 'Transaktionsanzahl', '거래 건수'],
  'Total Transaksi': ['Total Transaction', '交易总额', 'Total Transacción', 'إجمالي المعاملة', 'Total Transaction', 'Total da Transação', 'Сумма операции', 'Gesamtbetrag', '총 거래액'],
  'Transaksi': ['Transaction', '交易', 'Transacción', 'معاملة', 'Transaction', 'Transação', 'Операция', 'Transaktion', '거래'],
  'ID Transaksi': ['Transaction ID', '交易编号', 'ID Transacción', 'معرف المعاملة', 'ID Transaction', 'ID da Transação', 'ID операции', 'Transaktions-ID', '거래 ID'],
  'Tanggal Transaksi': ['Transaction Date', '交易日期', 'Fecha de Transacción', 'تاريخ المعاملة', 'Date de Transaction', 'Data da Transação', 'Дата операции', 'Transaktionsdatum', '거래일'],
  'Tipe Transaksi': ['Transaction Type', '交易类型', 'Tipo de Transacción', 'نوع المعاملة', 'Type de Transaction', 'Tipo de Transação', 'Тип операции', 'Transaktionstyp', '거래 유형'],
  'Akun & Kategori': ['Account & Category', '科目与类别', 'Cuenta y Categoría', 'الحساب والفئة', 'Compte et Catégorie', 'Conta e Categoria', 'Счёт и категория', 'Konto & Kategorie', '계정 및 카테고리'],
  'Kode Akun': ['Account Code', '科目代码', 'Código de Cuenta', 'رمز الحساب', 'Code Compte', 'Código da Conta', 'Код счёта', 'Kontocode', '계정 코드'],
  'Nama Akun': ['Account Name', '科目名称', 'Nombre de Cuenta', 'اسم الحساب', 'Nom du Compte', 'Nome da Conta', 'Название счёта', 'Kontoname', '계정명'],
  'Kategori': ['Category', '分类', 'Categoría', 'الفئة', 'Catégorie', 'Categoria', 'Категория', 'Kategorie', '카테고리'],
  'Pihak Terkait & Ref': ['Counterparty & Ref', '往来方与参考', 'Contraparte y Ref', 'الطرف المقابل والمرجع', 'Tiers et Réf', 'Contraparte e Ref', 'Контрагент и ссылка', 'Gegenpartei & Ref.', '거래처 및 참조'],
  'Pihak Terkait (Counterparty)': ['Counterparty', '交易对手方', 'Contraparte', 'الطرف المقابل', 'Contrepartie', 'Contraparte', 'Контрагент', 'Gegenpartei', '거래 상대방'],
  'Modul Referensi': ['Reference Module', '关联模块', 'Módulo de Referencia', 'الوحدة المرجعية', 'Module de Référence', 'Módulo de Referência', 'Модуль-источник', 'Referenzmodul', '참조 모듈'],
  'ID Referensi': ['Reference ID', '参考编号', 'ID de Referencia', 'الرقم المرجعي', 'ID de Référence', 'ID de Referência', 'ID ссылки', 'Referenz-ID', '참조 ID'],
  'DPP (Amount)': ['Subtotal (Amount)', '税前金额', 'Base Imponible', 'المبلغ الأساسي', 'Montant HT', 'Valor Base', 'Сумма без НДС', 'Nettobetrag', '공급가액'],
  'Nominal DPP': ['Base Amount', '税前金额', 'Importe Base', 'المبلغ الأساسي', 'Montant HT', 'Valor Base', 'Базовая сумма', 'Nettobetrag', '공급가액'],
  'Total (+PPN)': ['Total (+Tax)', '含税总额', 'Total (+IVA)', 'الإجمالي (+الضريبة)', 'Total (TTC)', 'Total (+Imposto)', 'Итого (+НДС)', 'Gesamt (+MwSt)', '합계 (+부가세)'],
  'Metode': ['Method', '方式', 'Método', 'الطريقة', 'Méthode', 'Método', 'Способ', 'Methode', '방법'],
  'Metode Pembayaran': ['Payment Method', '付款方式', 'Método de Pago', 'طريقة الدفع', 'Mode de Paiement', 'Método de Pagamento', 'Способ оплаты', 'Zahlungsmethode', '결제 수단'],
  'Nama Approver': ['Approver Name', '审批人姓名', 'Nombre del Aprobador', 'اسم المعتمد', 'Nom de l\'Approbateur', 'Nome do Aprovador', 'Утверждающий', 'Name des Genehmigers', '승인자 이름'],
  'ID Approver': ['Approver ID', '审批人编号', 'ID Aprobador', 'معرف المعتمد', 'ID Approbateur', 'ID do Aprovador', 'ID утверждающего', 'Genehmiger-ID', '승인자 ID'],
  'Deskripsi': ['Description', '描述', 'Descripción', 'الوصف', 'Description', 'Descrição', 'Описание', 'Beschreibung', '설명'],

  // Sales
  'Data Penjualan': ['Sales Data', '销售数据', 'Datos de Ventas', 'بيانات المبيعات', 'Données de Ventes', 'Dados de Vendas', 'Данные по продажам', 'Vertriebsdaten', '영업 데이터'],
  'Pesanan dan invoice penjualan ke pelanggan': ['Customer sales orders and invoices', '客户销售订单与发票', 'Pedidos y facturas de venta a clientes', 'طلبات وفواتير المبيعات للعملاء', 'Commandes et factures clients', 'Pedidos e faturas de venda a clientes', 'Заказы и счета на продажу клиентам', 'Kundenaufträge und Verkaufsrechnungen', '고객 판매 주문 및 청구서 관리'],
  'Total Penjualan': ['Total Sales', '总销售额', 'Ventas Totales', 'إجمالي المبيعات', 'Ventes Totales', 'Total de Vendas', 'Всего продаж', 'Gesamtumsatz', '총 매출'],
  'Total Penjualan (Invoice)': ['Total Sales (Invoice)', '销售总额（发票）', 'Ventas Totales (Factura)', 'إجمالي المبيعات (الفواتير)', 'Ventes Totales (Factures)', 'Total de Vendas (Fatura)', 'Всего продаж (Счета)', 'Gesamtumsatz (Rechnung)', '총 매출 (청구서)'],
  'Total Laba Kotor': ['Total Gross Profit', '总毛利', 'Ganancia Bruta Total', 'إجمالي الربح الإجمالي', 'Marge Brute Totale', 'Lucro Bruto Total', 'Общая валовая прибыль', 'Gesamtbruttogewinn', '총 매출총이익'],
  'Piutang / Unpaid (AR)': ['Receivables / Unpaid (AR)', '应收账款 / 未付', 'Cuentas por Cobrar (AR)', 'ذمم مدينة غير مدفوعة', 'Créances Clients (AR)', 'Contas a Receber (AR)', 'Дебиторская задолженность', 'Forderungen / Offen', '미수금 (AR)'],
  'No. Pesanan': ['Order No.', '订单号', 'N.º de Pedido', 'رقم الطلب', 'N° de Commande', 'N.º do Pedido', '№ заказа', 'Auftragsnr.', '주문 번호'],
  'Order': ['Order', '订单', 'Pedido', 'طلب', 'Commande', 'Pedido', 'Заказ', 'Auftrag', '주문'],
  'Tanggal Pesanan': ['Order Date', '下单日期', 'Fecha de Pedido', 'تاريخ الطلب', 'Date de Commande', 'Data do Pedido', 'Дата заказа', 'Bestelldatum', '주문일'],
  'Segmen Pelanggan': ['Customer Segment', '客户细分', 'Segmento de Cliente', 'شريحة العميل', 'Segment Client', 'Segmento do Cliente', 'Сегмент клиента', 'Kundensegment', '고객 세그먼트'],
  'Produk': ['Product', '产品', 'Producto', 'المنتج', 'Produit', 'Produto', 'Товар', 'Produkt', '제품'],
  'Nama Produk': ['Product Name', '产品名称', 'Nombre del Producto', 'اسم المنتج', 'Nom du Produit', 'Nome do Produto', 'Название товара', 'Produktname', '제품명'],
  'Kode Produk': ['Product Code', '产品代码', 'Código de Producto', 'رمز المنتج', 'Code Produit', 'Código do Produto', 'Код товара', 'Produktcode', '제품 코드'],
  'SKU Produk': ['Product SKU', '产品 SKU', 'SKU de Producto', 'رمز SKU للمنتج', 'SKU Produit', 'SKU do Produto', 'Артикул SKU', 'Produkt-SKU', '제품 SKU'],
  'Kategori Produk': ['Product Category', '产品类别', 'Categoría de Producto', 'فئة المنتج', 'Catégorie de Produit', 'Categoria do Produto', 'Категория товара', 'Produktkategorie', '제품 카테고리'],
  'Jumlah Terjual': ['Qty Sold', '销量', 'Cantidad Vendida', 'الكمية المباعة', 'Qté Vendue', 'Qtd. Vendida', 'Продано (шт)', 'Verkaufte Menge', '판매 수량'],
  'Jumlah (Qty)': ['Quantity (Qty)', '数量', 'Cantidad', 'الكمية', 'Quantité', 'Quantidade', 'Количество', 'Menge', '수량'],
  'Satuan': ['Unit', '单位', 'Unidad', 'الوحدة', 'Unité', 'Unidade', 'Ед. изм.', 'Einheit', '단위'],
  'Harga': ['Price', '价格', 'Precio', 'السعر', 'Prix', 'Preço', 'Цена', 'Preis', '가격'],
  'Harga Satuan': ['Unit Price', '单价', 'Precio Unitario', 'سعر الوحدة', 'Prix Unitaire', 'Preço Unitário', 'Цена за ед.', 'Stückpreis', '단가'],
  'Diskon': ['Discount', '折扣', 'Descuento', 'الخصم', 'Remise', 'Desconto', 'Скидка', 'Rabatt', '할인'],
  'Net Sales': ['Net Sales', '净销售额', 'Ventas Netas', 'صافي المبيعات', 'Ventes Nettes', 'Vendas Líquidas', 'Чистые продажи', 'Nettoumsatz', '순매출'],
  'Total Invoice': ['Total Invoice', '发票总额', 'Total Factura', 'إجمالي الفاتورة', 'Total Facture', 'Total da Fatura', 'Итого по счёту', 'Rechnungsbetrag', '청구서 합계'],
  'Pembayaran': ['Payment', '付款', 'Pago', 'الدفع', 'Paiement', 'Pagamento', 'Оплата', 'Zahlung', '결제'],
  'Status Order': ['Order Status', '订单状态', 'Estado del Pedido', 'حالة الطلب', 'Statut Commande', 'Status do Pedido', 'Статус заказа', 'Bestellstatus', '주문 상태'],
  'Nama Sales Rep': ['Sales Rep Name', '销售代表姓名', 'Nombre del Vendedor', 'اسم مندوب المبيعات', 'Nom du Commercial', 'Nome do Vendedor', 'Менеджер продаж', 'Vertriebsmitarbeiter', '영업 담당자명'],
  'ID Sales Rep': ['Sales Rep ID', '销售代表编号', 'ID del Vendedor', 'معرف مندوب المبيعات', 'ID Commercial', 'ID do Vendedor', 'ID менеджера', 'Vertriebs-ID', '영업 담당자 ID'],

  // Purchasing
  'Purchase Order': ['Purchase Orders', '采购订单', 'Órdenes de Compra', 'أوامر الشراء', 'Bons de Commande', 'Pedidos de Compra', 'Заказы на закупку', 'Bestellungen', '구매 주문'],
  'Purchase order ke vendor dan status pengadaan': ['Vendor purchase orders and procurement status', '供应商采购订单及采购状态', 'Órdenes de compra a proveedores y estado', 'أوامر الشراء للموردين وحالة التوريد', 'Bons de commande fournisseurs et approvisionnement', 'Pedidos de compra a fornecedores e status', 'Заказы поставщикам и статус снабжения', 'Lieferantenbestellungen und Beschaffungsstatus', '공급업체 구매 주문 및 조달 현황'],
  'Total Nilai PO': ['Total PO Value', '采购单总金额', 'Valor Total OC', 'إجمالي قيمة أوامر الشراء', 'Valeur Totale BC', 'Valor Total PC', 'Общая сумма закупок', 'Gesamtbestellwert', '총 PO 금액'],
  'Utang Usaha / Unpaid (AP)': ['Payables / Unpaid (AP)', '应付账款 / 未付', 'Cuentas por Pagar (AP)', 'ذمم دائنة غير مدفوعة', 'Dettes Fournisseurs (AP)', 'Contas a Pagar (AP)', 'Кредиторская задолженность', 'Verbindlichkeiten / Offen', '미지급금 (AP)'],
  'Dalam Pengiriman': ['In Transit', '运输中', 'En Tránsito', 'قيد الشحن', 'En Transit', 'Em Trânsito', 'В пути', 'Unterwegs', '배송 중'],
  'No. PO': ['PO No.', '采购单号', 'N.º OC', 'رقم أمر الشراء', 'N° BC', 'N.º PC', '№ заказа', 'Bestellnr.', 'PO 번호'],
  'Tgl PO': ['PO Date', '采购日期', 'Fecha OC', 'تاريخ أمر الشراء', 'Date BC', 'Data PC', 'Дата заказа', 'Bestelldatum', 'PO 일자'],
  'Tanggal PO': ['PO Date', '采购日期', 'Fecha de OC', 'تاريخ أمر الشراء', 'Date de Commande', 'Data do Pedido', 'Дата заказа', 'Bestelldatum', 'PO 일자'],
  'Tanggal Diterima': ['Received Date', '收货日期', 'Fecha de Recepción', 'تاريخ الاستلام', 'Date de Réception', 'Data de Recebimento', 'Дата получения', 'Eingangsdatum', '입고일'],
  'Supplier': ['Supplier', '供应商', 'Proveedor', 'المورد', 'Fournisseur', 'Fornecedor', 'Поставщик', 'Lieferant', '공급업체'],
  'Nama Supplier': ['Supplier Name', '供应商名称', 'Nombre del Proveedor', 'اسم المورد', 'Nom du Fournisseur', 'Nome do Fornecedor', 'Название поставщика', 'Lieferantenname', '공급업체명'],
  'ID Supplier': ['Supplier ID', '供应商编号', 'ID Proveedor', 'معرف المورد', 'ID Fournisseur', 'ID do Fornecedor', 'ID поставщика', 'Lieferanten-ID', '공급업체 ID'],
  'Jumlah Dipesan': ['Ordered Qty', '订购数量', 'Cantidad Pedida', 'الكمية المطلوبة', 'Quantité Commandée', 'Qtd. Pedida', 'Заказано (шт)', 'Bestellmenge', '주문 수량'],
  'Harga Beli Satuan': ['Unit Cost', '采购单价', 'Costo Unitario', 'سعر الشراء للوحدة', 'Coût Unitaire', 'Custo Unitário', 'Закупочная цена', 'Einkaufspreis', '구매 단가'],
  'Subtotal': ['Subtotal', '小计', 'Subtotal', 'المجموع الفرعي', 'Sous-total', 'Subtotal', 'Подытог', 'Zwischensumme', '소계'],
  'Status PO': ['PO Status', '采购状态', 'Estado OC', 'حالة أمر الشراء', 'Statut BC', 'Status PC', 'Статус заказа', 'PO-Status', 'PO 상태'],
  'Termin': ['Terms', '账期', 'Plazo', 'الشروط', 'Conditions', 'Prazo', 'Условия', 'Zahlungsziel', '결제 조건'],
  'Termin Pembayaran': ['Payment Terms', '付款条件', 'Términos de Pago', 'شروط الدفع', 'Conditions de Paiement', 'Condições de Pagamento', 'Условия оплаты', 'Zahlungsbedingungen', '결제 조건'],
  'Nama Buyer': ['Buyer Name', '采购员姓名', 'Nombre del Comprador', 'اسم المشتري', 'Nom de l\'Acheteur', 'Nome do Comprador', 'Закупщик', 'Einkäufer', '구매 담당자명'],
  'ID Buyer': ['Buyer ID', '采购员编号', 'ID Comprador', 'معرف المشتري', 'ID Acheteur', 'ID do Comprador', 'ID закупщика', 'Einkäufer-ID', '구매 담당자 ID'],

  // Inventory
  'Stok Barang': ['Stock Items', '库存商品', 'Existencias', 'مخزون الأصناف', 'Articles en Stock', 'Itens em Estoque', 'Складские остатки', 'Lagerartikel', '재고 품목'],
  'Stok barang, lokasi gudang, dan nilai persediaan': ['Inventory stock, warehouse locations, and valuation', '商品库存、仓库位置与库存估值', 'Existencias, ubicaciones de almacén y valoración', 'مخزون البضائع ومواقع المستودعات وتقييم المخزون', 'Stocks, emplacements d\'entrepôt et valorisation', 'Estoque, locais de armazém e valorização', 'Остатки товаров, склады и оценка запасов', 'Lagerbestände, Standorte und Bewertung', '재고 현황, 창고 위치 및 재고 자산 가치'],
  'Total Stok Akhir': ['Total Closing Stock', '期末总库存', 'Stock Final Total', 'إجمالي المخزون الختامي', 'Stock Final Total', 'Estoque Final Total', 'Итоговый остаток', 'Gesamtendbestand', '총 기말 재고'],
  'Stok Rendah': ['Low Stock', '低库存', 'Stock Bajo', 'مخزون منخفض', 'Stock Faible', 'Estoque Baixo', 'Низкий остаток', 'Niedriger Bestand', '재고 부족'],
  'Stok': ['Stock', '库存', 'Stock', 'المخزون', 'Stock', 'Estoque', 'Остаток', 'Bestand', '재고'],
  'Stok Awal': ['Opening Stock', '期初库存', 'Stock Inicial', 'المخزون الافتتاحي', 'Stock Initial', 'Estoque Inicial', 'Нач. остаток', 'Anfangsbestand', '기초 재고'],
  'Stok Akhir': ['Closing Stock', '期末库存', 'Stock Final', 'المخزون الختامي', 'Stock Final', 'Estoque Final', 'Кон. остаток', 'Endbestand', '기말 재고'],
  'Stok Akhir Saat Ini': ['Current Closing Stock', '当前期末库存', 'Stock Final Actual', 'المخزون الختامي الحالي', 'Stock Final Actuel', 'Estoque Final Atual', 'Текущий остаток', 'Aktueller Endbestand', '현재 기말 재고'],
  'Status Stok': ['Stock Status', '库存状态', 'Estado de Stock', 'حالة المخزون', 'Statut du Stock', 'Status do Estoque', 'Статус запаса', 'Bestandsstatus', '재고 상태'],
  'Valuasi Stok': ['Stock Valuation', '库存估值', 'Valoración de Stock', 'تقييم المخزون', 'Valorisation Stock', 'Valor do Estoque', 'Оценка запасов', 'Lagerbewertung', '재고 평가액'],
  'Nilai Valuasi Stok': ['Stock Valuation Amount', '库存估值金额', 'Valor de Inventario', 'قيمة تقييم المخزون', 'Valeur de Stock', 'Valorização do Estoque', 'Стоимость остатков', 'Lagerbewertung', '재고 평가 금액'],
  'Harga Jual': ['Selling Price', '销售价', 'Precio de Venta', 'سعر البيع', 'Prix de Vente', 'Preço de Venda', 'Цена продажи', 'Verkaufspreis', '판매가'],
  'Harga Jual / Unit': ['Selling Price / Unit', '销售单价', 'Precio Venta / Unidad', 'سعر البيع / وحدة', 'Prix Vente / Unité', 'Preço Venda / Unid.', 'Цена продажи / ед.', 'Verkaufspreis / Stk.', '단위당 판매가'],
  'HPP / Unit': ['COGS / Unit', '单位成本', 'Costo / Unidad', 'التكلفة / وحدة', 'Coût / Unité', 'Custo / Unid.', 'Себестоимость / ед.', 'COGS / Stk.', '단위당 원가'],
  'Total Dibeli (Qty)': ['Total Purchased (Qty)', '累计采购数量', 'Total Comprado', 'إجمالي المشتريات (كمية)', 'Total Acheté (Qté)', 'Total Comprado (Qtd.)', 'Всего закуплено', 'Gesamt eingekauft', '총 구매 수량'],
  'Total Terjual (Qty)': ['Total Sold (Qty)', '累计销售数量', 'Total Vendido', 'إجمالي المبيعات (كمية)', 'Total Vendu (Qté)', 'Total Vendido (Qtd.)', 'Всего продано', 'Gesamt verkauft', '총 판매 수량'],
  'Pergerakan Terakhir': ['Last Movement', '最近异动', 'Último Movimiento', 'آخر حركة', 'Dernier Mouvement', 'Última Movimentação', 'Последнее движение', 'Letzte Bewegung', '최근 입출고'],
  'Reorder': ['Reorder', '补货点', 'Reposición', 'إعادة الطلب', 'Réappro.', 'Reposição', 'Точка заказа', 'Nachbestellpunkt', '재주문'],
  'Reorder Level': ['Reorder Level', '补货警戒线', 'Nivel de Reposición', 'حد إعادة الطلب', 'Seuil de Réappro.', 'Nível de Reposição', 'Уровень дозаказа', 'Meldebestand', '재주문 수준'],
  'Item & SKU': ['Item & SKU', '商品与 SKU', 'Artículo y SKU', 'الصنف وSKU', 'Article et SKU', 'Item e SKU', 'Товар и SKU', 'Artikel & SKU', '품목 및 SKU'],
  'Cabang & PIC': ['Branch & PIC', '分支与负责人', 'Sucursal y Responsable', 'الفرع والمسؤول', 'Agence et Responsable', 'Filial e Responsável', 'Филиал и отв.', 'Filiale & Zuständig', '지점 및 담당자'],
  'Lokasi Cabang / Gudang': ['Branch / Warehouse Location', '分支 / 仓库位置', 'Sucursal / Almacén', 'موقع الفرع / المستودع', 'Agence / Entrepôt', 'Filial / Armazém', 'Филиал / Склад', 'Filiale / Lagerstandort', '지점 / 창고 위치'],
  'Nama PIC Gudang': ['Warehouse PIC Name', '仓库负责人姓名', 'Responsable de Almacén', 'اسم مسؤول المستودع', 'Responsable Entrepôt', 'Responsável do Armazém', 'Завскладом', 'Lagerleiter', '창고 담당자명'],
  'ID PIC Gudang': ['Warehouse PIC ID', '仓库负责人编号', 'ID Responsable Almacén', 'معرف مسؤول المستودع', 'ID Responsable', 'ID do Responsável', 'ID завскладом', 'Lagerleiter-ID', '창고 담당자 ID'],

  // === CRM (CUSTOMERS, LEADS, TICKETS) ===
  'Customers • Lead Opportunities • Support Tickets': ['Customers • Lead Opportunities • Support Tickets', '客户 • 销售机会 • 支持工单', 'Clientes • Oportunidades • Tickets de Soporte', 'العملاء • الفرص البيعية • تذاكر الدعم', 'Clients • Opportunités • Tickets Support', 'Clientes • Oportunidades • Chamados', 'Клиенты • Сделки • Заявки поддержки', 'Kunden • Verkaufschancen • Tickets', '고객 • 영업 기회 • 지원 티켓'],
  'Kelola profil pelanggan, pipeline peluang penjualan, dan tiket layanan pelanggan': ['Manage customer profiles, sales opportunity pipelines, and support tickets', '管理客户档案、销售商机管道与客户支持工单', 'Gestiona perfiles de clientes, oportunidades y tickets de soporte', 'إدارة ملفات العملاء ومسار الفرص البيعية وتذاكر الدعم', 'Gérez les profils clients, le pipeline commercial et les tickets', 'Gerencie perfis de clientes, funil de vendas e chamados', 'Управление клиентами, воронкой продаж и заявками поддержки', 'Verwalten Sie Kundenprofile, Vertriebspipeline & Support-Tickets', '고객 프로필, 영업 파이프라인 및 고객 지원 티켓을 관리합니다'],
  'Kelola profil pelanggan, segmen, tier, batas kredit, dan piutang usaha': ['Manage customer profiles, segments, tiers, credit limits, and receivables', '管理客户档案、细分、等级、信用额度与应收账款', 'Gestiona perfiles, segmentos, niveles, límite de crédito y cuentas por cobrar', 'إدارة ملفات العملاء والشرائح والحد الائتماني والذمم المدينة', 'Gérez profils clients, segments, niveaux, plafonds de crédit et créances', 'Gerencie clientes, segmentos, tiers, limite de crédito e recebíveis', 'Управление клиентами, сегментами, лимитами и дебиторкой', 'Verwalten Sie Kunden, Segmente, Stufen, Kreditlimits & Forderungen', '고객 프로필, 세그먼트, 등급, 신용 한도 및 미수금을 관리합니다'],
  'Pantau pipeline peluang penjualan, sumber lead, probabilitas, dan nilai penutupan': ['Track sales opportunity pipeline, lead sources, probability, and closed values', '追踪销售商机管道、线索来源、赢单概率及成交额', 'Supervisa el embudo de oportunidades, fuentes, probabilidad y cierre', 'تتبع مسار الفرص البيعية ومصادر العملاء والاحتمالية وقيمة الإغلاق', 'Suivez le pipeline, les sources de leads, la probabilité et les montants', 'Acompanhe o funil de vendas, fontes de leads, probabilidade e fechamentos', 'Отслеживайте воронку сделок, источники, вероятность и суммы закрытия', 'Verfolgen Sie Verkaufschancen, Quellen, Wahrscheinlichkeit & Abschluss', '영업 기회 파이프라인, 리드 출처, 성공 확률 및 계약 금액을 추적합니다'],
  'Pantau tiket bantuan pelanggan, prioritas eskalasi, kepatuhan SLA, dan skor CSAT': ['Track customer support tickets, escalation priorities, SLA compliance, and CSAT scores', '监控客户支持工单、升级优先级、SLA 达标率与 CSAT 满意度', 'Supervisa tickets, prioridades de escalación, cumplimiento SLA y CSAT', 'تتبع تذاكر دعم العملاء وأولويات التصعيد والالتزام بـ SLA ودرجة CSAT', 'Suivez les tickets, priorités, respect des SLA et scores CSAT', 'Acompanhe chamados, escalonamentos, conformidade SLA e notas CSAT', 'Контролируйте заявки, эскалации, соблюдение SLA и оценки CSAT', 'Verfolgen Sie Support-Tickets, Eskalationen, SLA & CSAT-Werte', '고객 지원 티켓, 에스컬레이션 우선순위, SLA 준수율 및 CSAT 점수를 모니터링합니다'],
  'Data Customers': ['Customer Data', '客户数据', 'Datos de Clientes', 'بيانات العملاء', 'Données Clients', 'Dados de Clientes', 'Данные клиентов', 'Kundendaten', '고객 데이터'],
  'Data Lead Opportunities': ['Lead Opportunities Data', '销售机会数据', 'Datos de Oportunidades', 'بيانات الفرص البيعية', 'Données Opportunités', 'Dados de Oportunidades', 'Данные по сделкам', 'Verkaufschancen-Daten', '영업 기회 데이터'],
  'Data Support Tickets': ['Support Tickets Data', '支持工单数据', 'Datos de Tickets', 'بيانات تذاكر الدعم', 'Données Tickets', 'Dados de Chamados', 'Данные заявок', 'Support-Ticket-Daten', '지원 티켓 데이터'],
  'Tambah Pelanggan': ['Add Customer', '添加客户', 'Agregar Cliente', 'إضافة عميل', 'Ajouter un Client', 'Adicionar Cliente', 'Добавить клиента', 'Kunde hinzufügen', '고객 추가'],
  'Detail Pelanggan': ['Customer Details', '客户详情', 'Detalles del Cliente', 'تفاصيل العميل', 'Détails du Client', 'Detalhes do Cliente', 'Карточка клиента', 'Kundendetails', '고객 상세'],
  'Tambah Opportunity': ['Add Opportunity', '添加销售机会', 'Agregar Oportunidad', 'إضافة فرصة بيعية', 'Ajouter une Opportunité', 'Adicionar Oportunidade', 'Добавить сделку', 'Verkaufschance hinzufügen', '영업 기회 추가'],
  'Detail Opportunity': ['Opportunity Details', '机会详情', 'Detalles de Oportunidad', 'تفاصيل الفرصة', 'Détails de l\'Opportunité', 'Detalhes da Oportunidade', 'Детали сделки', 'Details zur Verkaufschance', '영업 기회 상세'],
  'Tambah Tiket': ['Add Ticket', '新建工单', 'Agregar Ticket', 'إضافة تذكرة', 'Ajouter un Ticket', 'Adicionar Chamado', 'Создать заявку', 'Ticket hinzufügen', '티켓 추가'],
  'Detail Tiket': ['Ticket Details', '工单详情', 'Detalles del Ticket', 'تفاصيل التذكرة', 'Détails du Ticket', 'Detalhes do Chamado', 'Детали заявки', 'Ticketdetails', '티켓 상세'],
  'ID Pelanggan': ['Customer ID', '客户编号', 'ID Cliente', 'معرف العميل', 'ID Client', 'ID do Cliente', 'ID клиента', 'Kunden-ID', '고객 ID'],
  'Nama Pelanggan': ['Customer Name', '客户名称', 'Nombre del Cliente', 'اسم العميل', 'Nom du Client', 'Nome do Cliente', 'Имя клиента', 'Kundenname', '고객명'],
  'Nama Perusahaan': ['Company Name', '公司名称', 'Nombre de Empresa', 'اسم الشركة', 'Nom de l\'Entreprise', 'Nome da Empresa', 'Название компании', 'Firmenname', '회사명'],
  'Perusahaan & Kontak': ['Company & Contact', '公司与联系人', 'Empresa y Contacto', 'الشركة وجهة الاتصال', 'Entreprise et Contact', 'Empresa e Contato', 'Компания и контакт', 'Firma & Kontakt', '회사 및 연락처'],
  'Industri': ['Industry', '行业', 'Industria', 'القطاع', 'Secteur', 'Setor', 'Отрасль', 'Branche', '산업'],
  'Segmen': ['Segment', '细分', 'Segmento', 'الشريحة', 'Segment', 'Segmento', 'Сегмент', 'Segment', '세그먼트'],
  'Segmen & Tier': ['Segment & Tier', '细分与等级', 'Segmento y Nivel', 'الشريحة والمستوى', 'Segment et Niveau', 'Segmento e Nível', 'Сегмент и уровень', 'Segment & Stufe', '세그먼트 및 등급'],
  'Tier': ['Tier', '等级', 'Nivel', 'المستوى', 'Niveau', 'Nível', 'Уровень', 'Stufe', '등급'],
  'Kota': ['City', '城市', 'Ciudad', 'المدينة', 'Ville', 'Cidade', 'Город', 'Stadt', '도시'],
  'Provinsi': ['Province', '省份', 'Provincia', 'المقاطعة', 'Province', 'Estado', 'Регион', 'Bundesland', '도/주'],
  'Wilayah': ['Region', '区域', 'Región', 'المنطقة', 'Région', 'Região', 'Регион', 'Region', '지역'],
  'Cabang & Kota': ['Branch & City', '分支与城市', 'Sucursal y Ciudad', 'الفرع والمدينة', 'Agence et Ville', 'Filial e Cidade', 'Филиал и город', 'Filiale & Stadt', '지점 및 도시'],
  'Cabang Utama': ['Main Branch', '主分支', 'Sucursal Principal', 'الفرع الرئيسي', 'Agence Principale', 'Filial Principal', 'Основной филиал', 'Hauptfiliale', '주 지점'],
  'Alamat Lengkap': ['Full Address', '详细地址', 'Dirección Completa', 'العنوان الكامل', 'Adresse Complète', 'Endereço Completo', 'Полный адрес', 'Vollständige Adresse', '전체 주소'],
  'Nama PIC': ['Contact Name (PIC)', '联系人姓名', 'Nombre de Contacto', 'اسم جهة الاتصال', 'Nom du Contact', 'Nome do Contato', 'Контактное лицо', 'Ansprechpartner', '담당자명'],
  'Email PIC': ['Contact Email', '联系人邮箱', 'Correo de Contacto', 'بريد جهة الاتصال', 'E-mail du Contact', 'E-mail do Contato', 'Email контакта', 'Kontakt-E-Mail', '담당자 이메일'],
  'Telepon PIC': ['Contact Phone', '联系人电话', 'Teléfono de Contacto', 'هاتف جهة الاتصال', 'Téléphone du Contact', 'Telefone do Contato', 'Телефон контакта', 'Kontakttelefon', '담당자 전화번호'],
  'PIC / Kontak': ['Contact / PIC', '联系人', 'Contacto', 'جهة الاتصال', 'Contact', 'Contato', 'Контакт', 'Kontakt', '담당자 / 연락처'],
  'Batas Kredit': ['Credit Limit', '信用额度', 'Límite de Crédito', 'الحد الائتماني', 'Plafond de Crédit', 'Limite de Crédito', 'Кредитный лимит', 'Kreditlimit', '신용 한도'],
  'Piutang (AR)': ['Receivables (AR)', '应收账款', 'Cuentas por Cobrar', 'الذمم المدينة', 'Créances (AR)', 'Recebíveis (AR)', 'Дебиторка (AR)', 'Forderungen (AR)', '미수금 (AR)'],
  'Piutang Belum Bayar (AR)': ['Unpaid Receivables (AR)', '未结应收账款', 'Saldo Pendiente (AR)', 'الذمم غير المدفوعة', 'Créances Impayées', 'Recebíveis em Aberto', 'Неоплаченная дебиторка', 'Offene Forderungen', '미결제 미수금 (AR)'],
  'Total Invoice (H2)': ['Total Invoiced (H2)', '下半年开票总额', 'Facturación Total (H2)', 'إجمالي الفواتير (H2)', 'Total Facturé (S2)', 'Total Faturado (S2)', 'Счета за 2-е пол.', 'Gesamtrechnungen (H2)', '하반기 총 청구액'],
  'Rata-rata Order (AOV)': ['Average Order Value (AOV)', '平均订单金额 (AOV)', 'Pedido Promedio (AOV)', 'متوسط قيمة الطلب', 'Panier Moyen (AOV)', 'Ticket Médio (AOV)', 'Средний чек (AOV)', 'Ø Bestellwert (AOV)', '평균 주문 금액 (AOV)'],
  'Tanggal Registrasi': ['Registration Date', '注册日期', 'Fecha de Registro', 'تاريخ التسجيل', 'Date d\'Inscription', 'Data de Cadastro', 'Дата регистрации', 'Registrierungsdatum', '등록일'],
  'Channel Akuisisi': ['Acquisition Channel', '获客渠道', 'Canal de Adquisición', 'قناة الاستحواذ', 'Canal d\'Acquisition', 'Canal de Aquisição', 'Канал привлечения', 'Akquisekanal', '유입 채널'],
  'Total Opportunities': ['Total Opportunities', '总商机数', 'Total de Oportunidades', 'إجمالي الفرص', 'Total Opportunités', 'Total de Oportunidades', 'Всего сделок', 'Gesamte Chancen', '총 영업 기회'],
  'Estimasi Nilai': ['Estimated Value', '预计金额', 'Valor Estimado', 'القيمة المقدرة', 'Valeur Estimée', 'Valor Estimado', 'Оценочная сумма', 'Geschätzter Wert', '예상 금액'],
  'Nilai Closed': ['Closed Value', '成交金额', 'Valor Cerrado', 'قيمة الإغلاق', 'Montant Conclu', 'Valor Fechado', 'Сумма закрытия', 'Abschlusswert', '성사 금액'],
  'Probabilitas': ['Probability', '概率', 'Probabilidad', 'الاحتمالية', 'Probabilité', 'Probabilidade', 'Вероятность', 'Wahrscheinlichkeit', '성공 확률'],
  'Rata-rata Siklus Sales': ['Avg. Sales Cycle', '平均销售周期', 'Ciclo de Ventas Prom.', 'متوسط دورة المبيعات', 'Cycle de Vente Moyen', 'Ciclo Médio de Vendas', 'Средний цикл продаж', 'Ø Verkaufszyklus', '평균 영업 주기'],
  'Siklus Sales': ['Sales Cycle', '销售周期', 'Ciclo de Ventas', 'دورة المبيعات', 'Cycle de Vente', 'Ciclo de Vendas', 'Цикл продаж', 'Verkaufszyklus', '영업 주기'],
  'Sumber Lead': ['Lead Source', '线索来源', 'Fuente del Lead', 'مصدر العميل المحتمل', 'Source du Lead', 'Fonte do Lead', 'Источник лида', 'Lead-Quelle', '리드 출처'],
  'Tipe Deal': ['Deal Type', '交易类型', 'Tipo de Trato', 'نوع الصفقة', 'Type d\'Affaire', 'Tipo de Negócio', 'Тип сделки', 'Deal-Typ', '거래 유형'],
  'Tipe & Sumber': ['Type & Source', '类型与来源', 'Tipo y Fuente', 'النوع والمصدر', 'Type et Source', 'Tipo e Fonte', 'Тип и источник', 'Typ & Quelle', '유형 및 출처'],
  'Nama Kontak': ['Contact Name', '联系人姓名', 'Nombre de Contacto', 'اسم جهة الاتصال', 'Nom du Contact', 'Nome do Contato', 'Имя контакта', 'Kontaktname', '연락처 이름'],
  'Target Close Date': ['Target Close Date', '预计成交日', 'Fecha Objetivo Cierre', 'تاريخ الإغلاق المستهدف', 'Date de Clôture Cible', 'Previsão de Fechamento', 'План. дата закрытия', 'Ziel-Abschlussdatum', '목표 마감일'],
  'Aktual Close Date': ['Actual Close Date', '实际成交日', 'Fecha Real Cierre', 'تاريخ الإغلاق الفعلي', 'Date de Clôture Réelle', 'Data Real Fechamento', 'Факт. дата закрытия', 'Ist-Abschlussdatum', '실제 마감일'],
  'Alasan Lost (jika Closed Lost)': ['Lost Reason (if Closed Lost)', '丢单原因（若已丢单）', 'Motivo de Pérdida', 'سبب الخسارة (إن وُجد)', 'Motif de Perte', 'Motivo da Perda', 'Причина проигрыша', 'Verlustgrund', '실패 사유 (실주 시)'],
  'Total Support Tickets': ['Total Support Tickets', '总工单数', 'Total de Tickets', 'إجمالي تذاكر الدعم', 'Total Tickets Support', 'Total de Chamados', 'Всего заявок', 'Gesamte Tickets', '총 지원 티켓'],
  'Eskalasi / Aktif': ['Escalated / Active', '升级 / 活跃', 'Escalados / Activos', 'تصعيد / نشط', 'Escaladés / Actifs', 'Escalonados / Ativos', 'Эскалация / Активны', 'Eskaliert / Aktiv', '에스컬레이션 / 활성'],
  'Kepatuhan SLA': ['SLA Compliance', 'SLA 达标率', 'Cumplimiento SLA', 'الالتزام بـ SLA', 'Respect SLA', 'Conformidade SLA', 'Соблюдение SLA', 'SLA-Erfüllung', 'SLA 준수율'],
  'No. Tiket': ['Ticket No.', '工单号', 'N.º Ticket', 'رقم التذكرة', 'N° Ticket', 'N.º Chamado', '№ заявки', 'Ticketnr.', '티켓 번호'],
  'ID Tiket': ['Ticket ID', '工单编号', 'ID Ticket', 'معرف التذكرة', 'ID Ticket', 'ID do Chamado', 'ID заявки', 'Ticket-ID', '티켓 ID'],
  'Kategori Tiket': ['Ticket Category', '工单类别', 'Categoría de Ticket', 'فئة التذكرة', 'Catégorie de Ticket', 'Categoria do Chamado', 'Категория заявки', 'Ticketkategorie', '티켓 카테고리'],
  'Kategori & Channel': ['Category & Channel', '类别与渠道', 'Categoría y Canal', 'الفئة والقناة', 'Catégorie et Canal', 'Categoria e Canal', 'Категория и канал', 'Kategorie & Kanal', '카테고리 및 채널'],
  'Status Tiket': ['Ticket Status', '工单状态', 'Estado del Ticket', 'حالة التذكرة', 'Statut du Ticket', 'Status do Chamado', 'Статус заявки', 'Ticketstatus', '티켓 상태'],
  'Agen Support': ['Support Agent', '客服专员', 'Agente de Soporte', 'وكيل الدعم', 'Agent Support', 'Agente de Suporte', 'Агент поддержки', 'Support-Mitarbeiter', '지원 담당자'],
  'Respon / Resolusi': ['Response / Resolution', '响应 / 解决', 'Respuesta / Resolución', 'الاستجابة / الحل', 'Réponse / Résolution', 'Resposta / Resolução', 'Отклик / Решение', 'Antwort / Lösung', '응답 / 해결'],
  'Waktu Resolusi': ['Resolution Time', '解决时长', 'Tiempo de Resolución', 'وقت الحل', 'Temps de Résolution', 'Tempo de Resolução', 'Время решения', 'Lösungszeit', '해결 시간'],
  'Target SLA': ['SLA Target', 'SLA 目标', 'Objetivo SLA', 'هدف SLA', 'Objectif SLA', 'Meta SLA', 'Цель SLA', 'SLA-Ziel', 'SLA 목표'],
  'Tanggal Dibuat': ['Created Date', '创建日期', 'Fecha de Creación', 'تاريخ الإنشاء', 'Date de Création', 'Data de Criação', 'Дата создания', 'Erstellungsdatum', '생성일'],
  'Skor CSAT (1–5, opsional)': ['CSAT Score (1–5, optional)', 'CSAT 评分（1–5，可选）', 'Puntuación CSAT (1–5)', 'درجة CSAT (1-5، اختياري)', 'Score CSAT (1–5, opt.)', 'Nota CSAT (1–5, opc.)', 'Оценка CSAT (1–5)', 'CSAT-Wert (1–5, opt.)', 'CSAT 점수 (1–5, 선택)'],

  // === RISK MANAGEMENT ===
  'Risk Register • Incidents • Mitigations • KRI • Compliance Audits': ['Risk Register • Incidents • Mitigations • KRI • Compliance Audits', '风险登记册 • 事件 • 缓解 • KRI • 合规审计', 'Riesgos • Incidentes • Mitigaciones • KRI • Auditorías', 'سجل المخاطر • الحوادث • التخفيف • KRI • التدقيق', 'Risques • Incidents • Atténuations • KRI • Audits', 'Riscos • Incidentes • Mitigações • KRI • Auditorias', 'Реестр • Инциденты • Меры • KRI • Аудит', 'Register • Vorfälle • Maßnahmen • KRI • Audits', '리스크 목록 • 사건 • 완화 • KRI • 규정 준수 감사'],
  'Identifikasi risiko perusahaan, penilaian skor inherent & residual, serta eksposur finansial': ['Enterprise risk identification, inherent & residual scoring, and financial exposure', '企业风险识别、固有与残余风险评分及财务敞口', 'Identificación de riesgos, puntajes inherente y residual, y exposición', 'تحديد مخاطر المؤسسة وتقييم الدرجات الكامنة والمتبقية والتعرض المالي', 'Identification des risques, scores inhérent/résiduel et exposition', 'Identificação de riscos, pontuações inerente/residual e exposição', 'Выявление рисков, оценка присущего и остаточного риска и ущерба', 'Risikoidentifikation, inhärente & Restbewertung sowie Exposition', '기업 리스크 식별, 고유/잔여 점수 평가 및 재무 노출 관리'],
  'Pantau kejadian insiden risiko, akar penyebab, kerugian finansial bersih, dan downtime operasional': ['Track risk incidents, root causes, net financial loss, and operational downtime', '监控风险事件、根本原因、净财务损失及运营停机时间', 'Supervisa incidentes, causas raíz, pérdida neta y tiempo de inactividad', 'تتبع حوادث المخاطر والأسباب الجذرية والخسائر المالية والتوقف التشغيلي', 'Suivez les incidents, causes racines, pertes nettes et interruptions', 'Acompanhe incidentes, causas raiz, perdas líquidas e inatividade', 'Мониторинг инцидентов, первопричин, чистых убытков и простоев', 'Verfolgen Sie Vorfälle, Ursachen, Nettoverluste & Ausfallzeiten', '리스크 사건, 근본 원인, 순 재무 손실 및 운영 중단 시간을 추적합니다'],
  'Pantau rencana tindakan mitigasi, progres penyelesaian, realisasi anggaran, dan efektivitas kontrol': ['Track mitigation action plans, completion progress, budget actuals, and control effectiveness', '追踪风险缓解计划、完成进度、预算执行与控制有效性', 'Supervisa planes de mitigación, avance, presupuesto y eficacia de control', 'تتبع خطط التخفيف وتقدم التنفيذ والميزانية وفعالية الضوابط', 'Suivez les plans d\'atténuation, l\'avancement, le budget et l\'efficacité', 'Acompanhe planos de mitigação, progresso, orçamento e eficácia', 'Контроль планов снижения рисков, прогресса, бюджета и эффективности', 'Verfolgen Sie Maßnahmenpläne, Fortschritt, Budget & Wirksamkeit', '완화 조치 계획, 진행률, 예산 집행 및 통제 효과성을 추적합니다'],
  'Pantau indikator risiko utama (Key Risk Indicators), ambang batas Green/Amber/Red, dan tren mingguan': ['Track Key Risk Indicators (KRI), Green/Amber/Red thresholds, and weekly trends', '监控关键风险指标 (KRI)、绿/黄/红阈值及每周趋势', 'Supervisa indicadores KRI, umbrales Verde/Ámbar/Rojo y tendencias', 'تتبع مؤشرات المخاطر الرئيسية وحدود الأخضر/الأصفر/الأحمر والاتجاهات', 'Suivez les KRI, seuils Vert/Ambre/Rouge et tendances hebdomadaires', 'Acompanhe os KRI, limites Verde/Âmbar/Vermelho e tendências', 'Отслеживание KRI, порогов (Зелёный/Жёлтый/Красный) и трендов', 'Verfolgen Sie KRI-Kennzahlen, Schwellenwerte & Wochentrends', '핵심 리스크 지표(KRI), 녹/황/적 임계값 및 주간 추이를 모니터링합니다'],
  'Pantau hasil audit kepatuhan regulasi, skor kontrol, temuan, potensi penalti, dan status remediasi': ['Track regulatory compliance audits, control scores, findings, potential penalties, and remediation', '监控法规合规审计结果、控制评分、发现问题、潜在罚款及整改状态', 'Supervisa auditorías de cumplimiento, puntajes, hallazgos y remediación', 'تتبع نتائج تدقيق الامتثال ودرجات الرقابة والملاحظات والغرامات والمعالجة', 'Suivez les audits de conformité, scores, constats, pénalités et remédiation', 'Acompanhe auditorias, notas de controle, achados, multas e remediação', 'Контроль аудитов соответствия, оценок, нарушений, штрафов и устранения', 'Verfolgen Sie Compliance-Audits, Kontrollwerte, Funde & Behebung', '규제 준수 감사 결과, 통제 점수, 발견 사항, 예상 과태료 및 개선 현황을 추적합니다'],
  'Data Risk Register': ['Risk Register Data', '风险登记数据', 'Datos de Riesgos', 'بيانات سجل المخاطر', 'Registre des Risques', 'Dados do Registro de Riscos', 'Данные реестра рисков', 'Risikoregister-Daten', '리스크 목록 데이터'],
  'Data Risk Incidents': ['Risk Incidents Data', '风险事件数据', 'Datos de Incidentes', 'بيانات حوادث المخاطر', 'Données Incidents', 'Dados de Incidentes', 'Данные инцидентов', 'Risikovorfälle-Daten', '리스크 사건 데이터'],
  'Data Risk Mitigation Actions': ['Mitigation Actions Data', '缓解措施数据', 'Datos de Mitigaciones', 'بيانات إجراءات التخفيف', 'Données Atténuations', 'Dados de Mitigações', 'Данные мер снижения', 'Minderungsdaten', '완화 조치 데이터'],
  'Data Risk KRI Monitoring': ['KRI Monitoring Data', 'KRI 监控数据', 'Datos de Monitoreo KRI', 'بيانات مراقبة KRI', 'Données Suivi KRI', 'Dados de KRI', 'Данные мониторинга KRI', 'KRI-Überwachungsdaten', 'KRI 모니터링 데이터'],
  'Data Risk Compliance Audits': ['Compliance Audits Data', '合规审计数据', 'Datos de Auditorías', 'بيانات تدقيق الامتثال', 'Données Audits Conformité', 'Dados de Auditorias', 'Данные аудитов', 'Compliance-Audit-Daten', '규정 준수 감사 데이터'],
  'Tambah Risiko': ['Add Risk', '添加风险', 'Agregar Riesgo', 'إضافة خطر', 'Ajouter un Risque', 'Adicionar Risco', 'Добавить риск', 'Risiko hinzufügen', '리스크 추가'],
  'Detail Risiko': ['Risk Details', '风险详情', 'Detalles del Riesgo', 'تفاصيل الخطر', 'Détails du Risque', 'Detalhes do Risco', 'Детали риска', 'Risikodetails', '리스크 상세'],
  'Tambah Insiden': ['Add Incident', '添加事件', 'Agregar Incidente', 'إضافة حادث', 'Ajouter un Incident', 'Adicionar Incidente', 'Добавить инцидент', 'Vorfall hinzufügen', '사건 추가'],
  'Detail Insiden': ['Incident Details', '事件详情', 'Detalles del Incidente', 'تفاصيل الحادث', 'Détails de l\'Incident', 'Detalhes do Incidente', 'Детали инцидента', 'Vorfallsdetails', '사건 상세'],
  'Tambah Mitigasi': ['Add Mitigation', '添加缓解措施', 'Agregar Mitigación', 'إضافة إجراء تخفيف', 'Ajouter une Atténuation', 'Adicionar Mitigação', 'Добавить меру', 'Maßnahme hinzufügen', '완화 조치 추가'],
  'Tambah Aksi Mitigasi': ['Add Mitigation Action', '添加缓解措施', 'Agregar Acción de Mitigación', 'إضافة إجراء تخفيف', 'Ajouter une Action', 'Adicionar Ação de Mitigação', 'Добавить меру снижения', 'Minderungsmaßnahme hinzufügen', '완화 조치 추가'],
  'Detail Aksi Mitigasi': ['Mitigation Action Details', '缓解措施详情', 'Detalles de Mitigación', 'تفاصيل إجراء التخفيف', 'Détails de l\'Action', 'Detalhes da Mitigação', 'Детали меры снижения', 'Maßnahmendetails', '완화 조치 상세'],
  'Tambah Log KRI': ['Add KRI Log', '添加 KRI 记录', 'Agregar Registro KRI', 'إضافة سجل KRI', 'Ajouter un Journal KRI', 'Adicionar Log KRI', 'Добавить запись KRI', 'KRI-Eintrag hinzufügen', 'KRI 로그 추가'],
  'Detail KRI Monitoring': ['KRI Monitoring Details', 'KRI 监控详情', 'Detalles de KRI', 'تفاصيل مؤشر KRI', 'Détails KRI', 'Detalhes do KRI', 'Детали KRI', 'KRI-Details', 'KRI 모니터링 상세'],
  'Tambah Audit': ['Add Audit', '添加审计', 'Agregar Auditoría', 'إضافة تدقيق', 'Ajouter un Audit', 'Adicionar Auditoria', 'Добавить аудит', 'Audit hinzufügen', '감사 추가'],
  'Tambah Audit Kepatuhan': ['Add Compliance Audit', '添加合规审计', 'Agregar Auditoría', 'إضافة تدقيق امتثال', 'Ajouter un Audit', 'Adicionar Auditoria', 'Добавить аудит соответствия', 'Compliance-Audit hinzufügen', '규정 준수 감사 추가'],
  'Detail Audit Kepatuhan': ['Compliance Audit Details', '合规审计详情', 'Detalles de Auditoría', 'تفاصيل تدقيق الامتثال', 'Détails de l\'Audit', 'Detalhes da Auditoria', 'Детали аудита', 'Auditdetails', '규정 준수 감사 상세'],
  'Total Risk Register': ['Total Registered Risks', '风险登记总数', 'Total de Riesgos', 'إجمالي المخاطر المسجلة', 'Total des Risques', 'Total de Riscos', 'Всего рисков в реестре', 'Gesamtrisiken', '총 등록 리스크'],
  'Total Insiden Risiko': ['Total Risk Incidents', '风险事件总数', 'Total de Incidentes', 'إجمالي حوادث المخاطر', 'Total Incidents', 'Total de Incidentes', 'Всего инцидентов', 'Gesamtvorfälle', '총 리스크 사건'],
  'Total Aksi Mitigasi': ['Total Mitigation Actions', '缓解措施总数', 'Total de Mitigaciones', 'إجمالي إجراءات التخفيف', 'Total Atténuations', 'Total de Mitigações', 'Всего мер снижения', 'Gesamtmaßnahmen', '총 완화 조치'],
  'Total Pengukuran KRI': ['Total KRI Measurements', 'KRI 监测总数', 'Total Mediciones KRI', 'إجمالي قياسات KRI', 'Total Mesures KRI', 'Total de Medições KRI', 'Всего замеров KRI', 'Gesamte KRI-Messungen', '총 KRI 측정 수'],
  'Total Audit Kepatuhan': ['Total Compliance Audits', '合规审计总数', 'Total de Auditorías', 'إجمالي عمليات التدقيق', 'Total Audits', 'Total de Auditorias', 'Всего аудитов', 'Gesamtaudits', '총 규정 준수 감사'],
  'Total Kerugian Bersih': ['Total Net Loss', '净损失总额', 'Pérdida Neta Total', 'إجمالي صافي الخسائر', 'Perte Nette Totale', 'Perda Líquida Total', 'Общий чистый убыток', 'Gesamtnettoverlust', '총 순손실'],
  'Total Downtime Operasional': ['Total Operational Downtime', '运营停机总时长', 'Inactividad Total', 'إجمالي التوقف التشغيلي', 'Temps d\'Arrêt Total', 'Inatividade Total', 'Общий простой', 'Gesamtausfallzeit', '총 운영 중단 시간'],
  'Total Estimasi Eksposur/Thn': ['Total Est. Exposure/Yr', '年预计风险敞口总额', 'Exposición Est. Anual', 'إجمالي التعرض السنوي', 'Exposition Est./An', 'Exposição Est./Ano', 'Оценка ущерба/год', 'Gesch. Jahresrisiko', '연간 예상 노출 합계'],
  'Rata-rata Skor Compliance': ['Avg. Compliance Score', '平均合规评分', 'Puntaje Promedio', 'متوسط درجة الامتثال', 'Score Moyen Conformité', 'Nota Média Conformidade', 'Средний балл соответствия', 'Ø Compliance-Wert', '평균 규정 준수 점수'],
  'Aktif / Eskalasi / Mitigasi': ['Active / Escalated / Mitigated', '活跃 / 升级 / 缓解中', 'Activo / Escalado / Mitigado', 'نشط / مصعّد / مخفف', 'Actif / Escaladé / Atténué', 'Ativo / Escalonado / Mitigado', 'Активен / Эскалация / Меры', 'Aktiv / Eskaliert / Gemindert', '활성 / 에스컬레이션 / 완화'],
  'Residual Critical / High': ['Residual Critical / High', '残余严重 / 高风险', 'Residual Crítico / Alto', 'المتبقي حرج / مرتفع', 'Résiduel Critique / Élevé', 'Residual Crítico / Alto', 'Остаточный Крит./Выс.', 'Restrisiko Kritisch/Hoch', '잔여 치명 / 높음'],
  'Severity Critical / High': ['Severity Critical / High', '严重 / 高级事件', 'Gravedad Crítica / Alta', 'خطورة حرجة / عالية', 'Gravité Critique / Élevée', 'Severidade Crítica / Alta', 'Критичность Выс./Крит.', 'Schweregrad Kritisch/Hoch', '심각도 치명 / 높음'],
  'Status Green (Normal)': ['Green Status (Normal)', '绿色状态（正常）', 'Estado Verde (Normal)', 'حالة أخضر (طبيعي)', 'Statut Vert (Normal)', 'Status Verde (Normal)', 'Зелёный (Норма)', 'Status Grün (Normal)', '녹색 상태 (정상)'],
  'Status Amber (Waspada)': ['Amber Status (Warning)', '黄色状态（预警）', 'Estado Ámbar (Alerta)', 'حالة أصفر (تحذير)', 'Statut Ambre (Alerte)', 'Status Âmbar (Alerta)', 'Жёлтый (Внимание)', 'Status Gelb (Warnung)', '황색 상태 (주의)'],
  'Risiko': ['Risk', '风险', 'Riesgo', 'الخطر', 'Risque', 'Risco', 'Риск', 'Risiko', '리스크'],
  'Judul Risiko': ['Risk Title', '风险标题', 'Título del Riesgo', 'عنوان الخطر', 'Titre du Risque', 'Título do Risco', 'Название риска', 'Risikotitel', '리스크 제목'],
  'Kode Risiko': ['Risk Code', '风险代码', 'Código de Riesgo', 'رمز الخطر', 'Code Risque', 'Código do Risco', 'Код риска', 'Risikocode', '리스크 코드'],
  'Kategori Risiko': ['Risk Category', '风险类别', 'Categoría de Riesgo', 'فئة الخطر', 'Catégorie de Risque', 'Categoria de Risco', 'Категория риска', 'Risikokategorie', '리스크 카테고리'],
  'Kategori & Unit': ['Category & Unit', '类别与部门', 'Categoría y Unidad', 'الفئة والوحدة', 'Catégorie et Unité', 'Categoria e Unidade', 'Категория и отдел', 'Kategorie & Einheit', '카테고리 및 부서'],
  'Status Risiko': ['Risk Status', '风险状态', 'Estado del Riesgo', 'حالة الخطر', 'Statut du Risque', 'Status do Risco', 'Статус риска', 'Risikostatus', '리스크 상태'],
  'Eksposur / Thn': ['Exposure / Yr', '年敞口', 'Exposición / Año', 'التعرض / سنة', 'Exposition / An', 'Exposição / Ano', 'Ущерб / год', 'Risiko / Jahr', '연간 노출액'],
  'Estimasi Eksposur/Thn': ['Est. Exposure / Yr', '年预计敞口', 'Exposición Est./Año', 'التعرض المقدر/سنة', 'Exposition Est./An', 'Exposição Est./Ano', 'Оценка ущерба/год', 'Gesch. Risiko/Jahr', '연간 예상 노출'],
  'Strategi & Appetite': ['Strategy & Appetite', '策略与偏好', 'Estrategia y Apetito', 'الاستراتيجية والقبول', 'Stratégie et Appétit', 'Estratégia e Apetite', 'Стратегия и аппетит', 'Strategie & Appetit', '전략 및 수용 수준'],
  'Strategi Respon': ['Response Strategy', '应对策略', 'Estrategia de Respuesta', 'استراتيجية الاستجابة', 'Stratégie de Réponse', 'Estratégia de Resposta', 'Стратегия реагирования', 'Antwortstrategie', '대응 전략'],
  'Kerugian Bersih': ['Net Loss', '净损失', 'Pérdida Neta', 'صافي الخسارة', 'Perte Nette', 'Perda Líquida', 'Чистый убыток', 'Nettoverlust', '순손실'],
  'Kerugian Langsung': ['Direct Loss', '直接损失', 'Pérdida Directa', 'الخسارة المباشرة', 'Perte Directe', 'Perda Direta', 'Прямой убыток', 'Direkter Verlust', '직접 손실'],
  'Recovery / Asuransi': ['Recovery / Insurance', '追偿 / 保险赔付', 'Recuperación / Seguro', 'الاسترداد / التأمين', 'Recouvrement / Assurance', 'Recuperação / Seguro', 'Возмещение / Страховка', 'Erstattung / Versicherung', '회수 / 보험'],
  'Akar Penyebab & Modul': ['Root Cause & Module', '根因与模块', 'Causa Raíz y Módulo', 'السبب الجذري والوحدة', 'Cause Racine et Module', 'Causa Raiz e Módulo', 'Первопричина и модуль', 'Ursache & Modul', '근본 원인 및 모듈'],
  'Aksi Mitigasi': ['Mitigation Action', '缓解措施', 'Acción de Mitigación', 'إجراء التخفيف', 'Action d\'Atténuation', 'Ação de Mitigação', 'Мера снижения', 'Maßnahme', '완화 조치'],
  'Judul Aksi Mitigasi': ['Mitigation Action Title', '缓解措施标题', 'Título de Mitigación', 'عنوان إجراء التخفيف', 'Titre de l\'Action', 'Título da Mitigação', 'Название меры', 'Maßnahmentitel', '완화 조치 제목'],
  'Tipe Aksi': ['Action Type', '措施类型', 'Tipo de Acción', 'نوع الإجراء', 'Type d\'Action', 'Tipo de Ação', 'Тип меры', 'Maßnahmentyp', '조치 유형'],
  'Status Aksi': ['Action Status', '措施状态', 'Estado de Acción', 'حالة الإجراء', 'Statut de l\'Action', 'Status da Ação', 'Статус меры', 'Maßnahmenstatus', '조치 상태'],
  'Anggaran': ['Budget', '预算', 'Presupuesto', 'الميزانية', 'Budget', 'Orçamento', 'Бюджет', 'Budget', '예산'],
  'Realisasi / Anggaran': ['Actual / Budget', '实际 / 预算', 'Real / Presupuesto', 'الفعلي / الميزانية', 'Réel / Budget', 'Realizado / Orçamento', 'Факт / Бюджет', 'Ist / Budget', '집행 / 예산'],
  'Realisasi Biaya': ['Actual Spend', '实际支出', 'Gasto Real', 'الإنفاق الفعلي', 'Dépense Réelle', 'Gasto Real', 'Факт. расходы', 'Ist-Ausgaben', '실제 지출'],
  'Selisih Anggaran': ['Budget Variance', '预算差异', 'Variación Presupuestaria', 'انحراف الميزانية', 'Écart Budgétaire', 'Variação Orçamentária', 'Отклонение бюджета', 'Budgetabweichung', '예산 차이'],
  'Efektivitas': ['Effectiveness', '有效性', 'Efectividad', 'الفعالية', 'Efficacité', 'Efetividade', 'Эффективность', 'Wirksamkeit', '효과성'],
  'Efektivitas Kontrol': ['Control Effectiveness', '控制有效性', 'Eficacia del Control', 'فعالية الرقابة', 'Efficacité du Contrôle', 'Eficácia do Controle', 'Эффективность контроля', 'Kontrollwirksamkeit', '통제 효과성'],
  'Metrik KRI': ['KRI Metric', 'KRI 指标', 'Métrica KRI', 'مؤشر KRI', 'Indicateur KRI', 'Métrica KRI', 'Метрика KRI', 'KRI-Kennzahl', 'KRI 지표'],
  'Nama Metrik KRI': ['KRI Metric Name', 'KRI 指标名称', 'Nombre de Métrica KRI', 'اسم مؤشر KRI', 'Nom de l\'Indicateur KRI', 'Nome da Métrica KRI', 'Название метрики KRI', 'KRI-Bezeichnung', 'KRI 지표명'],
  'Nilai Aktual': ['Actual Value', '实际值', 'Valor Actual', 'القيمة الفعلية', 'Valeur Réelle', 'Valor Real', 'Факт. значение', 'Ist-Wert', '실제 값'],
  'Ambang Batas (G/A/R)': ['Thresholds (G/A/R)', '阈值 (绿/黄/红)', 'Umbrales (V/Á/R)', 'الحدود (G/A/R)', 'Seuils (V/A/R)', 'Limites (G/A/R)', 'Пороги (З/Ж/К)', 'Schwellen (G/A/R)', '임계값 (G/A/R)'],
  'Tren': ['Trend', '趋势', 'Tendencia', 'الاتجاه', 'Tendance', 'Tendência', 'Тренд', 'Trend', '추세'],
  'Tren Mingguan': ['Weekly Trend', '每周趋势', 'Tendencia Semanal', 'الاتجاه الأسبوعي', 'Tendance Hebdo', 'Tendência Semanal', 'Недельный тренд', 'Wochentrend', '주간 추이'],
  'Framework & Tipe': ['Framework & Type', '框架与类型', 'Marco y Tipo', 'الإطار والنوع', 'Cadre et Type', 'Framework e Tipo', 'Стандарт и тип', 'Rahmenwerk & Typ', '프레임워크 및 유형'],
  'Framework / Regulasi': ['Framework / Regulation', '框架 / 法规', 'Marco / Regulación', 'الإطار التنظيمي', 'Cadre / Réglementation', 'Framework / Regulação', 'Стандарт / Регламент', 'Rahmenwerk / Vorschrift', '프레임워크 / 규제'],
  'Skor': ['Score', '评分', 'Puntaje', 'الدرجة', 'Score', 'Pontuação', 'Балл', 'Wert', '점수'],
  'Skor Kepatuhan': ['Compliance Score', '合规评分', 'Puntaje de Cumplimiento', 'درجة الامتثال', 'Score de Conformité', 'Nota de Conformidade', 'Оценка соответствия', 'Compliance-Wert', '규정 준수 점수'],
  'Temuan': ['Findings', '发现项', 'Hallazgos', 'الملاحظات', 'Constats', 'Achados', 'Нарушения', 'Feststellungen', '발견 사항'],
  'Jumlah Temuan': ['Findings Count', '发现项数量', 'N.º de Hallazgos', 'عدد الملاحظات', 'Nombre de Constats', 'Qtd. de Achados', 'Кол-во нарушений', 'Anzahl Feststellungen', '발견 건수'],
  'Potensi Penalti': ['Potential Penalty', '潜在罚款', 'Multa Potencial', 'الغرامة المحتملة', 'Pénalité Potentielle', 'Multa Potencial', 'Потенц. штраф', 'Mögliche Strafe', '예상 과태료'],
  'Remediasi': ['Remediation', '整改', 'Remediación', 'المعالجة', 'Remédiation', 'Remediação', 'Устранение', 'Behebung', '개선 조치'],
  'Status Remediasi': ['Remediation Status', '整改状态', 'Estado de Remediación', 'حالة المعالجة', 'Statut de Remédiation', 'Status da Remediação', 'Статус устранения', 'Behebungsstatus', '개선 상태'],
  'Hasil Uji Kontrol': ['Control Test Result', '控制测试结果', 'Resultado de Prueba', 'نتيجة اختبار الرقابة', 'Résultat du Test', 'Resultado do Teste', 'Результат теста контроля', 'Kontrolltestergebnis', '통제 테스트 결과'],
  'Tanggal Audit': ['Audit Date', '审计日期', 'Fecha de Auditoría', 'تاريخ التدقيق', 'Date d\'Audit', 'Data da Auditoria', 'Дата аудита', 'Auditdatum', '감사일'],
  'Target Remediasi': ['Remediation Target', '整改目标日', 'Fecha de Remediación', 'موعد المعالجة', 'Échéance Remédiation', 'Prazo de Remediação', 'Срок устранения', 'Behebungsziel', '개선 목표일'],
  'Wajib Lapor Regulator': ['Reportable to Regulator', '需向监管报告', 'Notificar al Regulador', 'إلزامي الإبلاغ للجهة الرقابية', 'Déclaration Régulateur', 'Reportar ao Regulador', 'Отчёт регулятору', 'Meldepflichtig', '규제 당국 보고 대상'],
  'Lapor Regulator?': ['Report Regulator?', '报监管机构？', '¿Reportar?', 'إبلاغ الرقابة؟', 'Déclarer ?', 'Reportar?', 'Регулятору?', 'Meldepflicht?', '규제 보고?'],

  // === TASKS & CALENDAR ===
  'Data Tugas': ['Task Data', '任务数据', 'Datos de Tareas', 'بيانات المهام', 'Données des Tâches', 'Dados de Tarefas', 'Данные задач', 'Aufgabendaten', '작업 데이터'],
  'Kelola daftar tugas operasional lintas modul ERP, prioritas, tenggat waktu, dan progres': ['Manage cross-module ERP operational tasks, priorities, deadlines, and progress', '管理跨 ERP 模块的运营任务、优先级、截止日期与进度', 'Gestiona tareas operativas, prioridades, plazos y progreso', 'إدارة المهام التشغيلية عبر وحدات ERP والأولويات والمواعيد والتقدم', 'Gérez les tâches opérationnelles, priorités, échéances et progrès', 'Gerencie tarefas operacionais, prioridades, prazos e progresso', 'Управление операционными задачами, приоритетами, сроками и прогрессом', 'Verwalten Sie modulübergreifende Aufgaben, Prioritäten & Fristen', 'ERP 모듈 전반의 운영 작업, 우선순위, 마감일 및 진행 상황을 관리합니다'],
  'Tambah Tugas': ['Add Task', '新增任务', 'Agregar Tarea', 'إضافة مهمة', 'Ajouter une Tâche', 'Adicionar Tarefa', 'Добавить задачу', 'Aufgabe hinzufügen', '작업 추가'],
  'Detail Tugas': ['Task Details', '任务详情', 'Detalles de Tarea', 'تفاصيل المهمة', 'Détails de la Tâche', 'Detalhes da Tarefa', 'Детали задачи', 'Aufgabendetails', '작업 상세'],
  'Total Tasks': ['Total Tasks', '任务总数', 'Total de Tareas', 'إجمالي المهام', 'Total des Tâches', 'Total de Tarefas', 'Всего задач', 'Gesamtaufgaben', '총 작업'],
  'Aktif / In Progress': ['Active / In Progress', '活跃 / 进行中', 'Activas / En Progreso', 'نشط / قيد التنفيذ', 'Actives / En Cours', 'Ativas / Em Andamento', 'Активные / В работе', 'Aktiv / In Arbeit', '활성 / 진행 중'],
  'Judul Tugas': ['Task Title', '任务标题', 'Título de la Tarea', 'عنوان المهمة', 'Titre de la Tâche', 'Título da Tarefa', 'Название задачи', 'Aufgabentitel', '작업 제목'],
  'Status Tugas': ['Task Status', '任务状态', 'Estado de Tarea', 'حالة المهمة', 'Statut de la Tâche', 'Status da Tarefa', 'Статус задачи', 'Aufgabenstatus', '작업 상태'],
  'Tipe Tugas': ['Task Type', '任务类型', 'Tipo de Tarea', 'نوع المهمة', 'Type de Tâche', 'Tipo de Tarefa', 'Тип задачи', 'Aufgabentyp', '작업 유형'],
  'Modul ERP': ['ERP Module', 'ERP 模块', 'Módulo ERP', 'وحدة ERP', 'Module ERP', 'Módulo ERP', 'Модуль ERP', 'ERP-Modul', 'ERP 모듈'],
  'Modul & Papan': ['Module & Board', '模块与看板', 'Módulo y Tablero', 'الوحدة واللوحة', 'Module et Tableau', 'Módulo e Quadro', 'Модуль и доска', 'Modul & Board', '모듈 및 보드'],
  'Assignee & Cabang': ['Assignee & Branch', '负责人与分支', 'Responsable y Sucursal', 'المكلف والفرع', 'Assigné et Agence', 'Responsável e Filial', 'Исполнитель и филиал', 'Zuständig & Filiale', '담당자 및 지점'],
  'Penanggung Jawab / Assignee': ['Assignee / Owner', '负责人', 'Responsable', 'المسؤول / المكلف', 'Responsable', 'Responsável', 'Ответственный', 'Verantwortlicher', '담당자'],
  'Nama Assignee': ['Assignee Name', '负责人姓名', 'Nombre del Responsable', 'اسم المكلف', 'Nom de l\'Assigné', 'Nome do Responsável', 'Имя исполнителя', 'Name des Zuständigen', '담당자명'],
  'Tenggat': ['Due Date', '截止日期', 'Fecha Límite', 'الموعد النهائي', 'Échéance', 'Prazo', 'Срок', 'Fällig', '마감일'],
  'Tenggat Waktu': ['Deadline', '截止时间', 'Fecha Límite', 'الموعد النهائي', 'Échéance', 'Prazo', 'Дедлайн', 'Frist', '마감일'],
  'Tenggat Waktu (Due)': ['Due Date', '截止日期', 'Vencimiento', 'تاريخ الاستحقاق', 'Date d\'Échéance', 'Data de Vencimento', 'Срок выполнения', 'Fälligkeitsdatum', '마감일'],
  'Tenggat Waktu / Urgent': ['Deadline / Urgent', '截止日期 / 紧急', 'Plazo / Urgente', 'موعد نهائي / عاجل', 'Échéance / Urgent', 'Prazo / Urgente', 'Дедлайн / Срочно', 'Frist / Dringend', '마감 / 긴급'],
  'Tanggal Mulai': ['Start Date', '开始日期', 'Fecha de Inicio', 'تاريخ البدء', 'Date de Début', 'Data de Início', 'Дата начала', 'Startdatum', '시작일'],
  'Tanggal Selesai': ['Completion Date', '完成日期', 'Fecha de Fin', 'تاريخ الانتهاء', 'Date de Fin', 'Data de Conclusão', 'Дата завершения', 'Enddatum', '완료일'],
  'Target Selesai': ['Target Date', '目标完成日', 'Fecha Objetivo', 'التاريخ المستهدف', 'Date Cible', 'Data Alvo', 'Плановый срок', 'Zieldatum', '목표 완료일'],
  'Estimasi Jam': ['Est. Hours', '预计工时', 'Horas Estimadas', 'الساعات المقدرة', 'Heures Estimées', 'Horas Estimadas', 'Оценка (ч)', 'Gesch. Stunden', '예상 시간'],
  'Jam Aktual': ['Actual Hours', '实际工时', 'Horas Reales', 'الساعات الفعلية', 'Heures Réelles', 'Horas Reais', 'Факт (ч)', 'Ist-Stunden', '실제 시간'],
  'To Do / Terjadwal': ['To Do / Scheduled', '待办 / 已排期', 'Por Hacer / Programado', 'قيد الانتظار / مجدول', 'À Faire / Planifié', 'A Fazer / Agendado', 'К выполнению', 'Offen / Geplant', '할 일 / 예정됨'],
  'Sembunyikan tugas yang sudah selesai': ['Hide completed tasks', '隐藏已完成任务', 'Ocultar tareas completadas', 'إخفاء المهام المكتملة', 'Masquer les tâches terminées', 'Ocultar tarefas concluídas', 'Скрыть завершённые задачи', 'Erledigte Aufgaben ausblenden', '완료된 작업 숨기기'],
  'Tidak ada tugas ditemukan.': ['No tasks found.', '未找到任务。', 'No se encontraron tareas.', 'لم يتم العثور على مهام.', 'Aucune tâche trouvée.', 'Nenhuma tarefa encontrada.', 'Задачи не найдены.', 'Keine Aufgaben gefunden.', '작업을 찾을 수 없습니다.'],
  'Memuat data Tugas dari Supabase...': ['Loading Tasks from Supabase...', '正在从 Supabase 加载任务...', 'Cargando tareas...', 'جارٍ تحميل المهام...', 'Chargement des tâches...', 'Carregando tarefas...', 'Загрузка задач...', 'Lade Aufgaben...', '작업 데이터를 불러오는 중...'],
  'Memuat data Tasks dari Supabase...': ['Loading Tasks from Supabase...', '正在从 Supabase 加载任务...', 'Cargando tareas...', 'جارٍ تحميل المهام...', 'Chargement des tâches...', 'Carregando tarefas...', 'Загрузка задач...', 'Lade Aufgaben...', '작업 데이터를 불러오는 중...'],

  // Calendar
  'Sinkronisasi jadwal rencana, tugas, dan tenggat waktu operasional': ['Sync operational plans, tasks, and deadlines', '同步运营计划、任务与截止日程', 'Sincroniza planes, tareas y plazos operativos', 'مزامنة الخطط والمهام والمواعيد النهائية التشغيلية', 'Synchronisez plans, tâches et échéances opérationnelles', 'Sincronize planos, tarefas e prazos operacionais', 'Синхронизация планов, задач и сроков', 'Synchronisieren Sie Pläne, Aufgaben & Fristen', '운영 계획, 작업 및 마감 일정을 동기화합니다'],
  'Agenda Terpilih': ['Selected Date Events', '所选日期日程', 'Eventos Seleccionados', 'فعاليات التاريخ المحدد', 'Événements Sélectionnés', 'Agenda Selecionada', 'События на дату', 'Ausgewählte Termine', '선택한 날짜 일정'],
  'Agenda Hari Ini (Present)': ['Today\'s Events (Present)', '今日日程（当前）', 'Eventos de Hoy', 'فعاليات اليوم', 'Événements du Jour', 'Agenda de Hoje', 'События на сегодня', 'Heutige Termine', '오늘 일정 (현재)'],
  'Deadline 7 Hari Ke Depan': ['Deadlines Next 7 Days', '未来 7 天截止', 'Plazos Próximos 7 Días', 'المواعيد خلال 7 أيام', 'Échéances 7 Prochains Jours', 'Prazos nos Próximos 7 Dias', 'Сроки на 7 дней', 'Fristen nächste 7 Tage', '향후 7일 마감 일정'],
  'Tambah Agenda': ['Add Event', '新增日程', 'Agregar Evento', 'إضافة فعالية', 'Ajouter un Événement', 'Adicionar Evento', 'Добавить событие', 'Termin hinzufügen', '일정 추가'],
  'Tambah Agenda Kalender': ['Add Calendar Event', '新增日历日程', 'Agregar Evento al Calendario', 'إضافة حدث للتقويم', 'Ajouter au Calendrier', 'Adicionar ao Calendário', 'Добавить в календарь', 'Kalendertermin hinzufügen', '캘린더 일정 추가'],
  'Detail Agenda': ['Event Details', '日程详情', 'Detalles del Evento', 'تفاصيل الفعالية', 'Détails de l\'Événement', 'Detalhes do Evento', 'Детали события', 'Termindetails', '일정 상세'],
  'Isi Tanggal': ['Add to Date', '添加到此日期', 'Agregar a Fecha', 'إضافة لهذا التاريخ', 'Ajouter à la Date', 'Adicionar à Data', 'Добавить на дату', 'Zu Datum hinzufügen', '날짜에 추가'],
  'Rencana': ['Plan', '计划', 'Plan', 'خطة', 'Plan', 'Plano', 'План', 'Plan', '계획'],
  'Rencana / Plan': ['Plan', '计划', 'Plan', 'خطة', 'Plan', 'Plano', 'План', 'Plan', '계획'],
  'Tugas / Task': ['Task', '任务', 'Tarea', 'مهمة', 'Tâche', 'Tarefa', 'Задача', 'Aufgabe', '작업'],
  'Tugas (Tasks Supabase)': ['Tasks (Supabase)', '任务 (Supabase)', 'Tareas (Supabase)', 'المهام (Supabase)', 'Tâches (Supabase)', 'Tarefas (Supabase)', 'Задачи (Supabase)', 'Aufgaben (Supabase)', '작업 (Supabase)'],
  'Jadwal, rapat, kegiatan': ['Schedule, meetings, activities', '日程、会议与活动', 'Horarios, reuniones y actividades', 'جداول واجتماعات وأنشطة', 'Planning, réunions, activités', 'Agenda, reuniões, atividades', 'Расписание, встречи, события', 'Zeitplan, Meetings, Aktivitäten', '일정, 회의, 활동'],
  'Batas akhir penting': ['Important deadlines', '重要截止期限', 'Fechas límite importantes', 'مواعيد نهائية هامة', 'Échéances importantes', 'Prazos importantes', 'Важные дедлайны', 'Wichtige Fristen', '중요 마감일'],
  'Sinkron ke Supabase Tasks': ['Sync to Supabase Tasks', '同步至 Supabase 任务', 'Sincronizar con Tareas', 'مزامنة مع مهام Supabase', 'Synchroniser avec Tâches', 'Sincronizar com Tarefas', 'Синхр. с задачами Supabase', 'Mit Supabase-Aufgaben sync.', 'Supabase 작업과 동기화'],
  'Sinkronisasi Supabase': ['Supabase Sync', 'Supabase 同步', 'Sincronización Supabase', 'مزامنة Supabase', 'Synchronisation Supabase', 'Sincronização Supabase', 'Синхронизация Supabase', 'Supabase-Sync', 'Supabase 동기화'],
  'Menyinkronkan Tasks...': ['Syncing Tasks...', '正在同步任务...', 'Sincronizando tareas...', 'جارٍ مزامنة المهام...', 'Synchronisation des tâches...', 'Sincronizando tarefas...', 'Синхронизация задач...', 'Synchronisiere Aufgaben...', '작업 동기화 중...'],
  'Belum ada agenda pada tanggal ini.': ['No events on this date.', '该日期暂无日程。', 'No hay eventos en esta fecha.', 'لا توجد فعاليات في هذا التاريخ.', 'Aucun événement à cette date.', 'Nenhum evento nesta data.', 'На эту дату событий нет.', 'Keine Termine an diesem Tag.', '이 날짜에 일정이 없습니다.'],
  'Judul': ['Title', '标题', 'Título', 'العنوان', 'Titre', 'Título', 'Заголовок', 'Titel', '제목'],
  'Tanggal / Tenggat': ['Date / Due Date', '日期 / 截止日', 'Fecha / Plazo', 'التاريخ / الموعد', 'Date / Échéance', 'Data / Prazo', 'Дата / Срок', 'Datum / Frist', '날짜 / 마감일'],
  'Waktu (Opsional)': ['Time (Optional)', '时间（可选）', 'Hora (Opcional)', 'الوقت (اختياري)', 'Heure (Optionnel)', 'Hora (Opcional)', 'Время (необяз.)', 'Uhrzeit (Optional)', '시간 (선택 사항)'],
});

// === KAMUS BATCH C: KOTAK MASUK (INBOX), ANALITIK BI STUDIO & PLACEHOLDER/TOOLTIP ===
Object.assign(ERP_I18N_ROWS, {
  // === INBOX ===
  'Ruang kerja komunikasi internal, diskusi dokumen ERP, notifikasi waktu nyata, & antrean persetujuan': [
    'Internal communication workspace, ERP document discussions, real-time alerts & approval queue',
    '内部沟通工作区、ERP 文档讨论、实时通知与审批队列',
    'Comunicación interna, discusiones de documentos ERP, alertas y cola de aprobaciones',
    'مساحة التواصل الداخلي ومناقشات مستندات ERP والتنبيهات الفورية وقائمة الموافقات',
    'Communication interne, discussions de documents ERP, alertes et file d\'approbation',
    'Comunicação interna, discussões de documentos ERP, alertas e fila de aprovação',
    'Внутренние коммуникации, обсуждения документов ERP, уведомления и согласования',
    'Interne Kommunikation, ERP-Dokumentendiskussionen, Echtzeit-Alarme & Genehmigungen',
    '내부 커뮤니케이션, ERP 문서 토론, 실시간 알림 및 승인 대기열 워크스페이스',
  ],
  'Kotak & Kategori': ['Folders & Categories', '文件夹与分类', 'Carpetas y Categorías', 'المجلدات والفئات', 'Dossiers et Catégories', 'Pastas e Categorias', 'Папки и категории', 'Ordner & Kategorien', '폴더 및 카테고리'],
  'Semua Pesan': ['All Messages', '全部消息', 'Todos los Mensajes', 'جميع الرسائل', 'Tous les Messages', 'Todas as Mensagens', 'Все сообщения', 'Alle Nachrichten', '모든 메시지'],
  'Menyebut Saya': ['Mentions', '提及我的', 'Menciones', 'الإشارات إليّ', 'Mentions', 'Menções', 'Упоминания', 'Erwähnungen', '나를 언급'],
  'Pesan Internal': ['Internal Messages', '内部消息', 'Mensajes Internos', 'رسائل داخلية', 'Messages Internes', 'Mensagens Internas', 'Внутренние сообщения', 'Interne Nachrichten', '내부 메시지'],
  'Diskusi Dokumen': ['Document Threads', '文档讨论', 'Discusión de Documentos', 'نقاشات المستندات', 'Discussions Documents', 'Discussões de Documentos', 'Обсуждения документов', 'Dokument-Diskussionen', '문서 토론'],
  'Terkirim': ['Sent', '已发送', 'Enviados', 'المرسل', 'Envoyés', 'Enviadas', 'Отправленные', 'Gesendet', '보낸편지함'],
  'Berbintang': ['Starred', '已加星标', 'Destacados', 'المميزة بنجمة', 'Suivis', 'Com Estrela', 'Избранные', 'Markiert', '별표 표시'],
  'Arsip / Selesai': ['Archived / Resolved', '归档 / 已完成', 'Archivados / Resueltos', 'الأرشيف / مكتمل', 'Archivés / Résolus', 'Arquivados / Resolvidos', 'Архив / Завершённые', 'Archiv / Erledigt', '보관 / 완료'],
  'Arsip': ['Archived', '归档', 'Archivo', 'الأرشيف', 'Archive', 'Arquivo', 'Архив', 'Archiv', '보관함'],
  'Filter Modul ERP': ['Filter ERP Modules', '筛选 ERP 模块', 'Filtrar Módulos ERP', 'تصفية وحدات ERP', 'Filtrer Modules ERP', 'Filtrar Módulos ERP', 'Фильтр модулей ERP', 'ERP-Module filtern', 'ERP 모듈 필터'],
  'Pesan Baru': ['New Message', '新消息', 'Nuevo Mensaje', 'رسالة جديدة', 'Nouveau Message', 'Nova Mensagem', 'Новое сообщение', 'Neue Nachricht', '새 메시지'],
  'Mulai Pesan Baru': ['Start New Message', '撰写新消息', 'Nuevo Mensaje', 'بدء رسالة جديدة', 'Nouveau Message', 'Nova Mensagem', 'Написать сообщение', 'Neue Nachricht verfassen', '새 메시지 작성'],
  'Mulai pesan baru': ['Start new message', '撰写新消息', 'Nuevo mensaje', 'بدء رسالة جديدة', 'Nouveau message', 'Nova mensagem', 'Новое сообщение', 'Neue Nachricht', '새 메시지 작성'],
  'Kirim Pesan': ['Send Message', '发送消息', 'Enviar Mensaje', 'إرسال الرسالة', 'Envoyer le Message', 'Enviar Mensagem', 'Отправить', 'Nachricht senden', '메시지 보내기'],
  'Tandai Dibaca': ['Mark as Read', '标记为已读', 'Marcar como Leído', 'تحديد كمقروء', 'Marquer comme Lu', 'Marcar como Lido', 'Отметить прочитанным', 'Als gelesen markieren', '읽음으로 표시'],
  'Tandai Belum Dibaca': ['Mark as Unread', '标记为未读', 'Marcar como No Leído', 'تحديد كغير مقروء', 'Marquer comme Non Lu', 'Marcar como Não Lido', 'Отметить непрочитанным', 'Als ungelesen markieren', '읽지 않음으로 표시'],
  'Bintangi': ['Star', '加星标', 'Destacar', 'إضافة نجمة', 'Suivre', 'Favoritar', 'В избранное', 'Markieren', '별표'],
  'Arsipkan': ['Archive', '归档', 'Archivar', 'أرشفة', 'Archiver', 'Arquivar', 'В архив', 'Archivieren', '보관'],
  'Pilih percakapan untuk mulai membaca': ['Select a conversation to start reading', '选择一个对话开始阅读', 'Selecciona una conversación para leer', 'اختر محادثة لبدء القراءة', 'Sélectionnez une conversation pour lire', 'Selecione uma conversa para ler', 'Выберите диалог для чтения', 'Wählen Sie eine Unterhaltung zum Lesen', '대화를 선택하여 읽기를 시작하세요'],
  'Klik salah satu thread di panel tengah untuk membuka riwayat pesan kronologis, konteks dokumen ERP, atau tindakan persetujuan langsung.': [
    'Click any thread in the center panel to open chronological message history, ERP document context, or direct approval actions.',
    '点击中间面板中的任意会话以查看时间线消息记录、ERP 文档上下文或直接审批操作。',
    'Haz clic en cualquier hilo del panel central para ver el historial, contexto ERP o aprobar.',
    'انقر على أي محادثة في اللوحة الوسطى لفتح سجل الرسائل وسياق مستندات ERP أو الموافقة المباشرة.',
    'Cliquez sur un fil au centre pour ouvrir l\'historique, le contexte ERP ou les actions d\'approbation.',
    'Clique em um tópico no painel central para abrir o histórico, contexto ERP ou aprovações.',
    'Выберите ветку в центре, чтобы открыть переписку, контекст документа ERP или согласование.',
    'Klicken Sie auf einen Thread in der Mitte für Verlauf, ERP-Kontext oder Genehmigungen.',
    '가운데 패널에서 스레드를 클릭하면 시간순 대화 기록, ERP 문서 컨텍스트 또는 즉시 승인 작업을 열 수 있습니다.',
  ],
  'Muat Lebih Banyak Percakapan': ['Load More Conversations', '加载更多对话', 'Cargar Más Conversaciones', 'تحميل المزيد من المحادثات', 'Charger Plus de Conversations', 'Carregar Mais Conversas', 'Загрузить ещё диалоги', 'Mehr Unterhaltungen laden', '대화 더 불러오기'],
  'Memuat percakapan...': ['Loading conversations...', '正在加载对话...', 'Cargando conversaciones...', 'جارٍ تحميل المحادثات...', 'Chargement des conversations...', 'Carregando conversas...', 'Загрузка диалогов...', 'Lade Unterhaltungen...', '대화를 불러오는 중...'],
  'Tidak ada percakapan': ['No conversations', '暂无对话', 'Sin conversaciones', 'لا توجد محادثات', 'Aucune conversation', 'Nenhuma conversa', 'Нет диалогов', 'Keine Unterhaltungen', '대화가 없습니다'],
  'Konteks Dokumen ERP': ['ERP Document Context', 'ERP 文档上下文', 'Contexto de Documento ERP', 'سياق مستند ERP', 'Contexte Document ERP', 'Contexto do Documento ERP', 'Контекст документа ERP', 'ERP-Dokumentkontext', 'ERP 문서 컨텍스트'],
  'Pratinjau Dokumen ERP': ['ERP Document Preview', 'ERP 文档预览', 'Vista Previa ERP', 'معاينة مستند ERP', 'Aperçu Document ERP', 'Prévia do Documento ERP', 'Просмотр документа ERP', 'ERP-Dokumentvorschau', 'ERP 문서 미리보기'],
  'Buka di Modul ERP': ['Open in ERP Module', '在 ERP 模块中打开', 'Abrir en Módulo ERP', 'فتح في وحدة ERP', 'Ouvrir dans le Module ERP', 'Abrir no Módulo ERP', 'Открыть в модуле ERP', 'Im ERP-Modul öffnen', 'ERP 모듈에서 열기'],
  'Buka Modul': ['Open Module', '打开模块', 'Abrir Módulo', 'فتح الوحدة', 'Ouvrir le Module', 'Abrir Módulo', 'Открыть модуль', 'Modul öffnen', '모듈 열기'],
  'Catatan Internal': ['Internal Note', '内部备注', 'Nota Interna', 'ملاحظة داخلية', 'Note Interne', 'Nota Interna', 'Внутренняя заметка', 'Interne Notiz', '내부 메모'],
  'Tim & Diskusi': ['Team & Discussion', '团队讨论', 'Equipo y Discusión', 'الفريق والنقاش', 'Équipe et Discussion', 'Equipe e Discussão', 'Команда и обсуждения', 'Team & Diskussion', '팀 및 토론'],
  'Tim & Diskusi (Pesan Internal)': ['Team & Discussion (Internal)', '团队讨论（内部消息）', 'Equipo y Discusión (Interno)', 'الفريق والنقاش (رسالة داخلية)', 'Équipe (Message Interne)', 'Equipe (Mensagem Interna)', 'Команда (Внутреннее)', 'Team & Diskussion (Intern)', '팀 및 토론 (내부 메시지)'],
  'Peringatan ERP': ['ERP Alerts', 'ERP 预警', 'Alertas ERP', 'تنبيهات ERP', 'Alertes ERP', 'Alertas ERP', 'Оповещения ERP', 'ERP-Warnungen', 'ERP 알림'],
  'Hanya yang memiliki lampiran': ['Only with attachments', '仅含附件', 'Solo con adjuntos', 'التي تحتوي على مرفقات فقط', 'Avec pièces jointes uniquement', 'Apenas com anexos', 'Только с вложениями', 'Nur mit Anhängen', '첨부파일 포함만'],
  'Kepada (Pengguna / Tim / Departemen)': ['To (User / Team / Department)', '收件人（用户 / 团队 / 部门）', 'Para (Usuario / Equipo / Depto.)', 'إلى (مستخدم / فريق / قسم)', 'À (Utilisateur / Équipe / Service)', 'Para (Usuário / Equipe / Depto.)', 'Кому (Сотрудник / Команда / Отдел)', 'An (Benutzer / Team / Abteilung)', '받는 사람 (사용자 / 팀 / 부서)'],
  'Subjek': ['Subject', '主题', 'Asunto', 'الموضوع', 'Objet', 'Assunto', 'Тема', 'Betreff', '제목'],
  'Isi Pesan': ['Message Body', '消息正文', 'Mensaje', 'نص الرسالة', 'Message', 'Mensagem', 'Текст сообщения', 'Nachrichtentext', '메시지 내용'],
  'Tautkan Modul ERP (Opsional)': ['Link ERP Module (Optional)', '关联 ERP 模块（可选）', 'Vincular Módulo ERP (Opcional)', 'ربط وحدة ERP (اختياري)', 'Lier Module ERP (Optionnel)', 'Vincular Módulo ERP (Opcional)', 'Привязать модуль ERP (необяз.)', 'ERP-Modul verknüpfen (Optional)', 'ERP 모듈 연결 (선택 사항)'],
  'Nomor Dokumen / Ref ID (Opsional)': ['Document No. / Ref ID (Optional)', '文档编号 / 参考 ID（可选）', 'N.º Documento / Ref (Opcional)', 'رقم المستند / المرجع (اختياري)', 'N° Document / Réf (Optionnel)', 'N.º Documento / Ref (Opcional)', '№ документа / Ссылка (необяз.)', 'Dokumentnr. / Ref-ID (Optional)', '문서 번호 / 참조 ID (선택 사항)'],
  'Nominal Persetujuan (Rp, Opsional)': ['Approval Amount (Optional)', '审批金额（可选）', 'Monto de Aprobación (Opcional)', 'مبلغ الموافقة (اختياري)', 'Montant d\'Approbation (Opt.)', 'Valor de Aprovação (Opcional)', 'Сумма согласования (необяз.)', 'Genehmigungsbetrag (Optional)', '승인 금액 (선택 사항)'],
  'Lampirkan File (Maks 5 MB)': ['Attach File (Max 5 MB)', '添加附件（最大 5 MB）', 'Adjuntar Archivo (Máx. 5 MB)', 'إرفاق ملف (بحد أقصى 5 ميجا)', 'Joindre un Fichier (Max 5 Mo)', 'Anexar Arquivo (Máx. 5 MB)', 'Прикрепить файл (макс. 5 МБ)', 'Datei anhängen (Max. 5 MB)', '파일 첨부 (최대 5 MB)'],
  'Mendukung Gambar, PDF, Word, Excel, CSV, TXT': ['Supports Images, PDF, Word, Excel, CSV, TXT', '支持图片、PDF、Word、Excel、CSV、TXT', 'Admite Imágenes, PDF, Word, Excel, CSV, TXT', 'يدعم الصور وPDF وWord وExcel وCSV وTXT', 'Prend en charge Images, PDF, Word, Excel, CSV, TXT', 'Suporta Imagens, PDF, Word, Excel, CSV, TXT', 'Поддержка изображений, PDF, Word, Excel, CSV, TXT', 'Unterstützt Bilder, PDF, Word, Excel, CSV, TXT', '이미지, PDF, Word, Excel, CSV, TXT 지원'],
  'Konfirmasi Persetujuan': ['Confirm Approval', '确认审批', 'Confirmar Aprobación', 'تأكيد الموافقة', 'Confirmer l\'Approbation', 'Confirmar Aprovação', 'Подтверждение согласования', 'Genehmigung bestätigen', '승인 확인'],
  'Persetujuan Disetujui (Approved)': ['Approval Granted (Approved)', '审批已通过 (Approved)', 'Aprobación Concedida', 'تمت الموافقة (معتمد)', 'Approbation Accordée', 'Aprovação Concedida', 'Согласование одобрено', 'Genehmigung erteilt', '승인 완료 (Approved)'],
  'Persetujuan Ditolak (Rejected)': ['Approval Rejected', '审批已拒绝 (Rejected)', 'Aprobación Rechazada', 'تم رفض الموافقة', 'Approbation Rejetée', 'Aprovação Rejeitada', 'Согласование отклонено', 'Genehmigung abgelehnt', '승인 반려 (Rejected)'],
  'Belum ditugaskan': ['Unassigned', '未分配', 'Sin asignar', 'غير معيّن', 'Non assigné', 'Não atribuído', 'Не назначено', 'Nicht zugewiesen', '미배정'],
  'PIC Ditugaskan': ['Assigned PIC', '已指派负责人', 'Responsable Asignado', 'المسؤول المعيّن', 'Responsable Assigné', 'Responsável Atribuído', 'Назначенный отв.', 'Zugewiesener PIC', '배정된 담당자'],
  'Membalas': ['Replying to', '正在回复', 'Respondiendo a', 'الرد على', 'Réponse à', 'Respondendo a', 'Ответ на', 'Antwort auf', '답장 대상'],
  'No. Dokumen': ['Document No.', '文档编号', 'N.º Documento', 'رقم المستند', 'N° Document', 'N.º Documento', '№ документа', 'Dokumentnr.', '문서 번호'],
  'Nominal': ['Amount', '金额', 'Monto', 'المبلغ', 'Montant', 'Valor', 'Сумма', 'Betrag', '금액'],
  'Nilai Nominal': ['Nominal Value', '票面金额', 'Valor Nominal', 'القيمة الاسمية', 'Valeur Nominale', 'Valor Nominal', 'Сумма', 'Nominalwert', '금액'],
  'Enter untuk kirim • Shift+Enter baris baru': ['Enter to send • Shift+Enter for new line', 'Enter 发送 • Shift+Enter 换行', 'Enter para enviar • Shift+Enter nueva línea', 'Enter للإرسال • Shift+Enter سطر جديد', 'Entrée pour envoyer • Maj+Entrée nouvelle ligne', 'Enter para enviar • Shift+Enter nova linha', 'Enter — отправить • Shift+Enter — новая строка', 'Enter zum Senden • Shift+Enter neue Zeile', 'Enter로 전송 • Shift+Enter로 줄바꿈'],
  'Pintasan Papan Ketik Kotak Masuk': ['Inbox Keyboard Shortcuts', '收件箱快捷键', 'Atajos de Teclado', 'اختصارات لوحة المفاتيح', 'Raccourcis Clavier', 'Atalhos de Teclado', 'Горячие клавиши', 'Tastaturkürzel', '받은편지함 단축키'],
  'Pindah ke thread berikutnya / sebelumnya': ['Move to next / previous thread', '切换下一条 / 上一条会话', 'Ir al hilo siguiente / anterior', 'الانتقال للمحادثة التالية / السابقة', 'Fil suivant / précédent', 'Ir para tópico seguinte / anterior', 'Следующая / предыдущая ветка', 'Nächster / vorheriger Thread', '다음 / 이전 스레드로 이동'],
  'Fokus ke composer balasan': ['Focus reply composer', '聚焦回复输入框', 'Enfocar redactor de respuesta', 'التركيز على مربع الرد', 'Focus sur la réponse', 'Focar no campo de resposta', 'Перейти к ответу', 'Antwortfeld fokussieren', '답장 입력창으로 이동'],
  'Fokus ke kolom pencarian': ['Focus search bar', '聚焦搜索框', 'Enfocar búsqueda', 'التركيز على البحث', 'Focus sur la recherche', 'Focar na busca', 'Перейти к поиску', 'Suchfeld fokussieren', '검색창으로 이동'],
  'Kirim balasan dari composer': ['Send reply from composer', '发送回复', 'Enviar respuesta', 'إرسال الرد', 'Envoyer la réponse', 'Enviar resposta', 'Отправить ответ', 'Antwort senden', '답장 보내기'],
  'Baris baru di composer': ['New line in composer', '换行', 'Nueva línea', 'سطر جديد', 'Nouvelle ligne', 'Nova linha', 'Новая строка', 'Neue Zeile', '줄바꿈'],
  'Tutup modal atau batalkan kutipan': ['Close modal or cancel quote', '关闭弹窗或取消引用', 'Cerrar ventana o cancelar cita', 'إغلاق النافذة أو إلغاء الاقتباس', 'Fermer ou annuler la citation', 'Fechar ou cancelar citação', 'Закрыть окно или отменить цитату', 'Modal schließen oder Zitat abbrechen', '창 닫기 또는 인용 취소'],
  'Juga kirim salinan masuk ke': ['Also send an incoming copy to', '同时发送副本至', 'Enviar también una copia a', 'إرسال نسخة واردة أيضاً إلى', 'Envoyer aussi une copie vers', 'Também enviar cópia para', 'Также отправить копию во', 'Kopie ebenfalls senden an', '수신 사본도 함께 전송:'],
  '(counter sidebar naik real-time)': ['(sidebar counter updates in real-time)', '（侧边栏计数实时更新）', '(el contador se actualiza en tiempo real)', '(عداد الشريط الجانبي يتحدث فوراً)', '(compteur mis à jour en temps réel)', '(contador atualizado em tempo real)', '(счётчик обновится в реальном времени)', '(Zähler aktualisiert in Echtzeit)', '(사이드바 카운터 실시간 증가)'],
  'Peran Anda tidak memiliki izin Approval untuk modul ini': ['Your role does not have Approval permission for this module', '您的角色没有此模块的审批权限', 'Tu rol no tiene permiso de aprobación', 'دورك لا يملك صلاحية الموافقة لهذه الوحدة', 'Votre rôle n\'a pas le droit d\'approbation', 'Seu cargo não tem permissão de aprovação', 'У вашей роли нет прав согласования', 'Ihre Rolle hat keine Genehmigungsrechte', '귀하의 역할에는 이 모듈의 승인 권한이 없습니다'],

  // === ANALYTICS BI STUDIO ===
  'Eksplorasi grafik interaktif satu data per visualisasi, tersinkronisasi penuh dengan seluruh 20 tabel ERP di Supabase': [
    'Explore interactive single-metric charts, fully synced with all 20 ERP tables in Supabase',
    '探索单数据交互式图表，与 Supabase 中全部 20 张 ERP 数据表实时同步',
    'Explora gráficos interactivos sincronizados con las 20 tablas ERP en Supabase',
    'استكشف الرسوم البيانية التفاعلية المتزامنة بالكامل مع جميع جداول ERP العشرين في Supabase',
    'Explorez des graphiques interactifs synchronisés avec les 20 tables ERP de Supabase',
    'Explore gráficos interativos sincronizados com todas as 20 tabelas ERP no Supabase',
    'Интерактивные графики, полностью синхронизированные со всеми 20 таблицами ERP в Supabase',
    'Interaktive Diagramme, vollständig synchronisiert mit allen 20 ERP-Tabellen in Supabase',
    'Supabase의 모든 20개 ERP 테이블과 실시간 동기화된 인터랙티브 차트를 탐색하세요',
  ],
  'Mulai Cepat': ['Getting Started', '快速开始', 'Primeros Pasos', 'البدء السريع', 'Démarrage Rapide', 'Primeiros Passos', 'Начало работы', 'Erste Schritte', '시작하기'],
  'Sumber Data & Kolom': ['Data Sources & Fields', '数据源与字段', 'Fuentes y Campos', 'مصادر البيانات والحقول', 'Sources et Champs', 'Fontes e Campos', 'Источники и поля', 'Datenquellen & Felder', '데이터 소스 및 필드'],
  'Tampilan Tersimpan': ['Saved Views', '已保存视图', 'Vistas Guardadas', 'العروض المحفوظة', 'Vues Enregistrées', 'Vistas Salvas', 'Сохранённые виды', 'Gespeicherte Ansichten', '저장된 보기'],
  '+ Grafik Kustom': ['+ Custom Chart', '+ 自定义图表', '+ Gráfico Personalizado', '+ رسم بياني مخصص', '+ Graphique Perso', '+ Gráfico Personalizado', '+ Свой график', '+ Eigenes Diagramm', '+ 사용자 지정 차트'],
  'Data Langsung': ['Live Data', '实时数据', 'Datos en Vivo', 'بيانات مباشرة', 'Données en Direct', 'Dados ao Vivo', 'Живые данные', 'Live-Daten', '실시간 데이터'],
  'Selamat Datang di Studio Analitik ERP': ['Welcome to ERP Analytics Studio', '欢迎使用 ERP 分析工作室', 'Bienvenido a ERP Analytics Studio', 'مرحباً بك في استوديو تحليلات ERP', 'Bienvenue dans ERP Analytics Studio', 'Bem-vindo ao ERP Analytics Studio', 'Добро пожаловать в ERP Analytics Studio', 'Willkommen im ERP Analytics Studio', 'ERP 분석 스튜디오에 오신 것을 환영합니다'],
  'Memuat Analitik...': ['Loading Analytics...', '正在加载分析...', 'Cargando Analítica...', 'جارٍ تحميل التحليلات...', 'Chargement de l\'Analytique...', 'Carregando Análises...', 'Загрузка аналитики...', 'Lade Analytik...', '분석을 불러오는 중...'],
  'Menghubungkan ke data live Supabase': ['Connecting to live Supabase data', '正在连接 Supabase 实时数据', 'Conectando con datos en vivo', 'جارٍ الاتصال ببيانات Supabase المباشرة', 'Connexion aux données en direct', 'Conectando aos dados ao vivo', 'Подключение к живым данным Supabase', 'Verbinde mit Supabase Live-Daten', 'Supabase 실시간 데이터에 연결 중'],
  'Mengambil data live dari Supabase...': ['Fetching live data from Supabase...', '正在从 Supabase 获取实时数据...', 'Obteniendo datos en vivo...', 'جارٍ جلب البيانات المباشرة...', 'Récupération des données en direct...', 'Buscando dados ao vivo...', 'Загрузка живых данных из Supabase...', 'Lade Live-Daten aus Supabase...', 'Supabase에서 실시간 데이터를 가져오는 중...'],
  'Rincian Data Grafik': ['Chart Data Breakdown', '图表数据明细', 'Desglose de Datos', 'تفاصيل بيانات الرسم البياني', 'Détail des Données', 'Detalhamento dos Dados', 'Таблица данных графика', 'Diagrammdaten-Details', '차트 데이터 세부 내역'],
  'Nilai': ['Value', '数值', 'Valor', 'القيمة', 'Valeur', 'Valor', 'Значение', 'Wert', '값'],
  'Proporsi': ['Share', '占比', 'Proporción', 'النسبة', 'Part', 'Proporção', 'Доля', 'Anteil', '비율'],
  'Filter & Pengaturan Data': ['Data Filter & Settings', '数据筛选与设置', 'Filtros y Ajustes', 'تصفية وإعدادات البيانات', 'Filtres et Paramètres', 'Filtros e Configurações', 'Фильтры и настройки', 'Datenfilter & Einstellungen', '데이터 필터 및 설정'],
  'Filter Cabang / Lokasi': ['Branch / Location Filter', '分支 / 地点筛选', 'Filtro de Sucursal', 'تصفية الفرع / الموقع', 'Filtre Agence / Lieu', 'Filtro de Filial', 'Фильтр филиала', 'Filialfilter', '지점 / 위치 필터'],
  'Batas Kategori Ditampilkan': ['Max Categories Shown', '最大显示分类数', 'Límite de Categorías', 'حد الفئات المعروضة', 'Limite de Catégories', 'Limite de Categorias', 'Лимит категорий', 'Max. Kategorien', '표시 카테고리 제한'],
  'Mode Agregasi': ['Aggregation Mode', '聚合方式', 'Modo de Agregación', 'وضع التجميع', 'Mode d\'Agrégation', 'Modo de Agregação', 'Режим агрегации', 'Aggregationsmodus', '집계 방식'],
  'Otomatis (Sesuai Metrik)': ['Auto (By Metric)', '自动（按指标）', 'Automático (Según Métrica)', 'تلقائي (حسب المؤشر)', 'Automatique (Selon Métrique)', 'Automático (Por Métrica)', 'Авто (по метрике)', 'Automatisch (Nach Kennzahl)', '자동 (지표 기준)'],
  'Hitung Baris': ['Row Count', '行数计数', 'Contar Filas', 'عد الصفوف', 'Nombre de Lignes', 'Contagem de Linhas', 'Количество строк', 'Zeilenanzahl', '행 개수'],
  'Jumlah Total': ['Total Sum', '总和', 'Suma Total', 'المجموع الكلي', 'Somme Totale', 'Soma Total', 'Сумма', 'Gesamtsumme', '총합'],
  'Rata-rata': ['Average', '平均值', 'Promedio', 'المتوسط', 'Moyenne', 'Média', 'Среднее', 'Durchschnitt', '평균'],
  'Tampilkan persentase (%) di legenda': ['Show percentage (%) in legend', '在图例中显示百分比 (%)', 'Mostrar porcentaje (%) en leyenda', 'إظهار النسبة (%) في وسيلة الإيضاح', 'Afficher les pourcentages (%) dans la légende', 'Exibir porcentagem (%) na legenda', 'Показывать проценты (%) в легенде', 'Prozent (%) in Legende anzeigen', '범례에 백분율(%) 표시'],
  'Buat Grafik Kustom dari Data ERP': ['Create Custom Chart from ERP Data', '基于 ERP 数据创建自定义图表', 'Crear Gráfico Personalizado', 'إنشاء رسم بياني مخصص', 'Créer un Graphique Personnalisé', 'Criar Gráfico Personalizado', 'Создать свой график из ERP', 'Eigenes Diagramm erstellen', 'ERP 데이터로 사용자 지정 차트 만들기'],
  'Sumber Tabel Supabase': ['Supabase Table Source', 'Supabase 数据表源', 'Tabla Fuente Supabase', 'جدول مصدر Supabase', 'Table Source Supabase', 'Tabela Fonte Supabase', 'Таблица Supabase', 'Supabase-Tabelle', 'Supabase 테이블 소스'],
  'Judul Grafik': ['Chart Title', '图表标题', 'Título del Gráfico', 'عنوان الرسم البياني', 'Titre du Graphique', 'Título do Gráfico', 'Название графика', 'Diagrammtitel', '차트 제목'],
  'Kelompokkan Berdasarkan (Sumbu X / Irisan)': ['Group By (X-Axis / Slices)', '分组依据（X 轴 / 扇区）', 'Agrupar por (Eje X)', 'تجميع حسب (المحور السيني)', 'Grouper par (Axe X / Parts)', 'Agrupar por (Eixo X)', 'Группировка (Ось X)', 'Gruppieren nach (X-Achse)', '그룹화 기준 (X축 / 조각)'],
  'Agregasi': ['Aggregation', '聚合方式', 'Agregación', 'التجميع', 'Agrégation', 'Agregação', 'Агрегация', 'Aggregation', '집계'],
  'Jumlah Baris (Count)': ['Row Count (Count)', '行数统计 (Count)', 'Conteo de Filas', 'عدد الصفوف (Count)', 'Nombre de Lignes', 'Contagem de Linhas', 'Количество строк', 'Zeilenanzahl', '행 수 (Count)'],
  'Total Nilai (Sum)': ['Total Value (Sum)', '数值总和 (Sum)', 'Suma Total', 'إجمالي القيمة (Sum)', 'Somme Totale', 'Soma Total', 'Сумма значений', 'Gesamtsumme', '합계 (Sum)'],
  'Kolom Nilai Numerik': ['Numeric Value Column', '数值列', 'Columna Numérica', 'عمود القيمة الرقمية', 'Colonne Numérique', 'Coluna Numérica', 'Числовой столбец', 'Numerische Spalte', '숫자 값 열'],
  'Tipe Grafik Awal': ['Initial Chart Type', '初始图表类型', 'Tipo de Gráfico Inicial', 'نوع الرسم البياني الأولي', 'Type de Graphique Initial', 'Tipo de Gráfico Inicial', 'Начальный тип графика', 'Anfangs-Diagrammtyp', '초기 차트 유형'],
  'Grafik Lingkaran (Pie)': ['Pie Chart', '饼图', 'Gráfico Circular (Pie)', 'رسم دائري (Pie)', 'Camembert (Pie)', 'Gráfico de Pizza', 'Круговая диаграмма', 'Kreisdiagramm', '원형 차트 (Pie)'],
  'Grafik Donat': ['Doughnut Chart', '环形图', 'Gráfico de Dona', 'رسم حلقي', 'Graphique Anneau', 'Gráfico de Rosca', 'Кольцевая диаграмма', 'Ringdiagramm', '도넛 차트'],
  'Batang Vertikal': ['Vertical Bar', '垂直柱状图', 'Barras Verticales', 'أعمدة رأسية', 'Barres Verticales', 'Barras Verticais', 'Вертикальные столбцы', 'Vertikale Balken', '세로 막대'],
  'Batang Horizontal': ['Horizontal Bar', '水平条形图', 'Barras Horizontales', 'أعمدة أفقية', 'Barres Horizontales', 'Barras Horizontais', 'Горизонтальные столбцы', 'Horizontale Balken', '가로 막대'],
  'Grafik Garis': ['Line Chart', '折线图', 'Gráfico de Líneas', 'رسم خطي', 'Graphique Linéaire', 'Gráfico de Linhas', 'Линейный график', 'Liniendiagramm', '선형 차트'],
  'Grafik Area': ['Area Chart', '面积图', 'Gráfico de Área', 'رسم مساحي', 'Graphique en Aires', 'Gráfico de Área', 'График с областями', 'Flächendiagramm', '영역 차트'],
  'Area Polar': ['Polar Area', '极坐标图', 'Área Polar', 'منطقة قطبية', 'Aire Polaire', 'Área Polar', 'Полярная диаграмма', 'Polarbereich', '극좌표 영역'],
  'Tampilkan Grafik': ['Show Chart', '显示图表', 'Mostrar Gráfico', 'عرض الرسم البياني', 'Afficher le Graphique', 'Exibir Gráfico', 'Показать график', 'Diagramm anzeigen', '차트 표시'],
  'Panduan Studio Analitik': ['Analytics Studio Guide', '分析工作室指南', 'Guía de Analytics Studio', 'دليل استوديو التحليلات', 'Guide Analytics Studio', 'Guia do Analytics Studio', 'Руководство BI-студии', 'Analytics Studio Leitfaden', '분석 스튜디오 가이드'],
  'Belum ada tampilan grafik tersimpan.': ['No saved chart views yet.', '暂无已保存的图表视图。', 'Aún no hay vistas guardadas.', 'لا توجد عروض محفوظة بعد.', 'Aucune vue enregistrée.', 'Nenhuma vista salva ainda.', 'Нет сохранённых графиков.', 'Noch keine gespeicherten Ansichten.', '저장된 차트 보기가 없습니다.'],
  'Klasik Korporat': ['Corporate Classic', '经典商务', 'Clásico Corporativo', 'كلاسيكي مؤسسي', 'Classique Entreprise', 'Clássico Corporativo', 'Корпоративная классика', 'Corporate Klassisch', '기업 클래식'],
  'Biru Samudra ERP': ['ERP Ocean Blue', 'ERP 海洋蓝', 'Azul Océano ERP', 'أزرق محيطي ERP', 'Bleu Océan ERP', 'Azul Oceano ERP', 'Синий океан ERP', 'ERP Ozeanblau', 'ERP 오션 블루'],
  'Cerah Analitik': ['Vibrant Analytics', '活力分析', 'Analítica Vibrante', 'تحليلات مشرقة', 'Analytique Vive', 'Analítica Vibrante', 'Яркая аналитика', 'Lebhafte Analytik', '선명한 분석'],
  'Hijau Zamrud': ['Emerald Green', '翡翠绿', 'Verde Esmeralda', 'أخضر زمردي', 'Vert Émeraude', 'Verde Esmeralda', 'Изумрудный', 'Smaragdgrün', '에메랄드 그린'],
  'Hangat Eksekutif': ['Warm Executive', '暖色高管', 'Cálido Ejecutivo', 'دافئ تنفيذي', 'Chaleureux Direction', 'Executivo Quente', 'Тёплый деловой', 'Warm Executive', '따뜻한 이그제큐티브'],
  'Satu Data, Satu Grafik Fokus:': ['One Metric, One Focused Chart:', '单数据聚焦图表：', 'Un Dato, Un Gráfico:', 'بيان واحد، رسم مركز:', 'Une Donnée, Un Graphique :', 'Um Dado, Um Gráfico:', 'Одна метрика — один график:', 'Ein Datensatz, ein Fokus:', '단일 데이터 집중 차트:'],
  'Multi-Tab:': ['Multi-Tab:', '多标签页：', 'Multipestaña:', 'تبويبات متعددة:', 'Multi-Onglets :', 'Multi-Abas:', 'Многовкладочность:', 'Multi-Tab:', '멀티 탭:'],
  'Ubah Tipe Grafik & Warna:': ['Change Chart Type & Colors:', '切换图表类型与配色：', 'Cambiar Tipo y Colores:', 'تغيير النوع والألوان:', 'Changer Type et Couleurs :', 'Alterar Tipo e Cores:', 'Смена типа и палитры:', 'Typ & Farben ändern:', '차트 유형 및 색상 변경:'],
  'Interaksi Legenda:': ['Legend Interaction:', '图例交互：', 'Interacción de Leyenda:', 'التفاعل مع وسيلة الإيضاح:', 'Interaction Légende :', 'Interação na Legenda:', 'Интерактивная легенда:', 'Legenden-Interaktion:', '범례 상호작용:'],
  'Ekspor & Simpan:': ['Export & Save:', '导出与保存：', 'Exportar y Guardar:', 'تصدير وحفظ:', 'Exporter et Enregistrer :', 'Exportar e Salvar:', 'Экспорт и сохранение:', 'Exportieren & Speichern:', '내보내기 및 저장:'],
  'Pilih salah satu dari': ['Choose one of the', '从下方选择任一', 'Elige una de las', 'اختر واحداً من', 'Choisissez l\'une des', 'Escolha uma das', 'Выберите один из', 'Wählen Sie eine der', '아래에서 선택하세요:'],
  'sumber data ERP tersinkronisasi live dari Supabase': ['live-synced ERP data sources from Supabase', '个与 Supabase 实时同步的 ERP 数据源', 'fuentes ERP sincronizadas con Supabase', 'مصدر بيانات ERP متزامن مباشرة مع Supabase', 'sources ERP synchronisées en direct avec Supabase', 'fontes de dados ERP sincronizadas ao vivo', 'источников данных ERP из Supabase', 'live synchronisierte ERP-Datenquellen', 'Supabase 실시간 동기화 ERP 데이터 소스'],
  'di bawah ini (atau dari daftar data di sebelah kiri) untuk membuka grafik interaktif tunggal yang tersinkronisasi dengan Supabase.': [
    'below (or from the data list on the left) to open a live interactive chart synced with Supabase.',
    '（或从左侧数据列表中选择）以打开与 Supabase 同步的交互式图表。',
    'abajo (o desde la lista izquierda) para abrir un gráfico interactivo en vivo.',
    'أدناه (أو من القائمة اليسرى) لفتح رسم بياني تفاعلي مباشر متزامن مع Supabase.',
    'ci-dessous (ou depuis la liste à gauche) pour ouvrir un graphique interactif en direct.',
    'abaixo (ou da lista à esquerda) para abrir um gráfico interativo ao vivo.',
    'ниже (или из списка слева), чтобы открыть интерактивный график из Supabase.',
    'unten (oder links aus der Liste), um ein interaktives Live-Diagramm zu öffnen.',
    '아래(또는 왼쪽 목록)에서 항목을 선택하여 Supabase와 동기화된 단일 인터랙티브 차트를 여세요.',
  ],

  // === SEARCH PLACEHOLDERS & COMMON TOOLTIPS ===
  'Cari data, modul, pelanggan, invoice, risiko...': ['Search data, modules, customers, invoices, risks...', '搜索数据、模块、客户、发票、风险...', 'Buscar datos, módulos, clientes, facturas, riesgos...', 'ابحث في البيانات والوحدات والعملاء والفواتير والمخاطر...', 'Rechercher données, modules, clients, factures, risques...', 'Pesquisar dados, módulos, clientes, faturas, riscos...', 'Поиск данных, модулей, клиентов, счетов, рисков...', 'Daten, Module, Kunden, Rechnungen, Risiken suchen...', '데이터, 모듈, 고객, 청구서, 리스크 검색...'],
  'Cari pengaturan (mis. PPN, 2FA, invoice, backup, COA)...': ['Search settings (e.g. tax, 2FA, invoice, backup, COA)...', '搜索设置（例如税率、2FA、发票、备份、科目表）...', 'Buscar configuración (p. ej. impuestos, 2FA, facturas)...', 'ابحث في الإعدادات (مثل الضرائب، 2FA، الفواتير)...', 'Rechercher paramètres (ex. TVA, 2FA, facture, sauvegarde)...', 'Pesquisar configurações (ex. impostos, 2FA, fatura, backup)...', 'Поиск настроек (напр. НДС, 2FA, счета, резервная копия)...', 'Einstellungen suchen (z. B. Steuer, 2FA, Rechnung, Backup)...', '설정 검색 (예: 세금, 2FA, 청구서, 백업, 계정과목)...'],
  'Cari Data / Grafik...': ['Search Data / Charts...', '搜索数据 / 图表...', 'Buscar Datos / Gráficos...', 'ابحث عن البيانات / الرسوم البيانية...', 'Rechercher Données / Graphiques...', 'Pesquisar Dados / Gráficos...', 'Поиск данных / графиков...', 'Daten / Diagramme suchen...', '데이터 / 차트 검색...'],
  'Cari subjek, pesan, pengirim, atau no. dokumen... (/)': ['Search subject, message, sender, or doc no... (/)', '搜索主题、内容、发件人或单据号... (/)', 'Buscar asunto, mensaje, remitente o doc... (/)', 'ابحث في الموضوع أو الرسالة أو المرسل أو رقم المستند... (/)', 'Rechercher objet, message, expéditeur ou réf... (/)', 'Pesquisar assunto, mensagem, remetente ou doc... (/)', 'Поиск темы, сообщения, отправителя или дока... (/)', 'Betreff, Nachricht, Absender oder Dok.-Nr. suchen... (/)', '제목, 메시지, 발신자 또는 문서 번호 검색... (/)'],
  'Cari nama / ID / jabatan...': ['Search name / ID / job title...', '搜索姓名 / 编号 / 职位...', 'Buscar nombre / ID / cargo...', 'ابحث بالاسم أو المعرف أو المسمى...', 'Rechercher nom / ID / poste...', 'Pesquisar nome / ID / cargo...', 'Поиск имени / ID / должности...', 'Name / ID / Position suchen...', '이름 / ID / 직책 검색...'],
  'Cari nama / ID...': ['Search name / ID...', '搜索姓名 / 编号...', 'Buscar nombre / ID...', 'ابحث بالاسم / المعرف...', 'Rechercher nom / ID...', 'Pesquisar nome / ID...', 'Поиск имени / ID...', 'Name / ID suchen...', '이름 / ID 검색...'],
  'Cari nama / posisi / ID...': ['Search name / position / ID...', '搜索姓名 / 职位 / 编号...', 'Buscar nombre / puesto / ID...', 'ابحث بالاسم / الوظيفة / المعرف...', 'Rechercher nom / poste / ID...', 'Pesquisar nome / cargo / ID...', 'Поиск имени / вакансии / ID...', 'Name / Position / ID suchen...', '이름 / 직무 / ID 검색...'],
  'Cari proyek, pelanggan, kategori, atau manajer...': ['Search project, customer, category, or manager...', '搜索项目、客户、类别或经理...', 'Buscar proyecto, cliente, categoría o gerente...', 'ابحث عن مشروع أو عميل أو فئة أو مدير...', 'Rechercher projet, client, catégorie ou chef...', 'Pesquisar projeto, cliente, categoria ou gerente...', 'Поиск проекта, клиента, категории или менеджера...', 'Projekt, Kunde, Kategorie oder Manager suchen...', '프로젝트, 고객, 카테고리 또는 관리자 검색...'],
  'Cari ID transaksi, akun, pihak terkait...': ['Search transaction ID, account, counterparty...', '搜索交易编号、科目、往来方...', 'Buscar ID transacción, cuenta, contraparte...', 'ابحث برقم المعاملة أو الحساب أو الطرف المقابل...', 'Rechercher ID transaction, compte, tiers...', 'Pesquisar ID transação, conta, contraparte...', 'Поиск ID операции, счёта, контрагента...', 'Transaktions-ID, Konto, Gegenpartei suchen...', '거래 ID, 계정, 거래처 검색...'],
  'Cari pesanan, invoice, pelanggan...': ['Search order, invoice, customer...', '搜索订单、发票、客户...', 'Buscar pedido, factura, cliente...', 'ابحث عن طلب أو فاتورة أو عميل...', 'Rechercher commande, facture, client...', 'Pesquisar pedido, fatura, cliente...', 'Поиск заказа, счёта, клиента...', 'Auftrag, Rechnung, Kunde suchen...', '주문, 청구서, 고객 검색...'],
  'Cari PO, vendor, produk...': ['Search PO, vendor, product...', '搜索采购单、供应商、产品...', 'Buscar OC, proveedor, producto...', 'ابحث عن أمر شراء أو مورد أو منتج...', 'Rechercher BC, fournisseur, produit...', 'Pesquisar PC, fornecedor, produto...', 'Поиск заказа, поставщика, товара...', 'PO, Lieferant, Produkt suchen...', 'PO, 공급업체, 제품 검색...'],
  'Cari SKU, produk, kategori...': ['Search SKU, product, category...', '搜索 SKU、产品、类别...', 'Buscar SKU, producto, categoría...', 'ابحث بـ SKU أو المنتج أو الفئة...', 'Rechercher SKU, produit, catégorie...', 'Pesquisar SKU, produto, categoria...', 'Поиск SKU, товара, категории...', 'SKU, Produkt, Kategorie suchen...', 'SKU, 제품, 카테고리 검색...'],
  'Cari ID, nama perusahaan, industri, PIC, kota...': ['Search ID, company name, industry, contact, city...', '搜索编号、公司名、行业、联系人、城市...', 'Buscar ID, empresa, industria, contacto, ciudad...', 'ابحث بالمعرف أو الشركة أو الصناعة أو المدينة...', 'Rechercher ID, entreprise, secteur, contact, ville...', 'Pesquisar ID, empresa, setor, contato, cidade...', 'Поиск ID, компании, отрасли, контакта, города...', 'ID, Firma, Branche, Kontakt, Stadt suchen...', 'ID, 회사명, 산업, 담당자, 도시 검색...'],
  'Cari ID, perusahaan, kontak, sales rep, sumber, SKU...': ['Search ID, company, contact, sales rep, source, SKU...', '搜索编号、公司、联系人、销售、来源、SKU...', 'Buscar ID, empresa, contacto, vendedor, fuente...', 'ابحث بالمعرف أو الشركة أو مندوب المبيعات...', 'Rechercher ID, entreprise, contact, commercial...', 'Pesquisar ID, empresa, contato, vendedor, SKU...', 'Поиск ID, компании, менеджера, источника, SKU...', 'ID, Firma, Kontakt, Vertriebler, SKU suchen...', 'ID, 회사, 연락처, 영업 담당자, SKU 검색...'],
  'Cari ID tiket, pelanggan, kategori, agen, produk...': ['Search ticket ID, customer, category, agent, product...', '搜索工单号、客户、类别、客服、产品...', 'Buscar ID ticket, cliente, categoría, agente...', 'ابحث برقم التذكرة أو العميل أو الفئة أو الوكيل...', 'Rechercher ID ticket, client, catégorie, agent...', 'Pesquisar ID chamado, cliente, categoria, agente...', 'Поиск ID заявки, клиента, категории, агента...', 'Ticket-ID, Kunde, Kategorie, Agent suchen...', '티켓 ID, 고객, 카테고리, 담당자, 제품 검색...'],
  'Cari ID, judul, penanggung jawab, modul, label...': ['Search ID, title, assignee, module, tags...', '搜索编号、标题、负责人、模块、标签...', 'Buscar ID, título, responsable, módulo, etiquetas...', 'ابحث بالمعرف أو العنوان أو المكلف أو الوحدة...', 'Rechercher ID, titre, assigné, module, tags...', 'Pesquisar ID, título, responsável, módulo, tags...', 'Поиск ID, названия, исполнителя, модуля, тегов...', 'ID, Titel, Zuständiger, Modul, Tags suchen...', 'ID, 제목, 담당자, 모듈, 태그 검색...'],
  'Cari rencana, tugas, deadline...': ['Search plans, tasks, deadlines...', '搜索计划、任务、截止日期...', 'Buscar planes, tareas, plazos...', 'ابحث عن الخطط والمهام والمواعيد...', 'Rechercher plans, tâches, échéances...', 'Pesquisar planos, tarefas, prazos...', 'Поиск планов, задач, сроков...', 'Pläne, Aufgaben, Fristen suchen...', '계획, 작업, 마감일 검색...'],
  'Cari risiko...': ['Search risks...', '搜索风险...', 'Buscar riesgos...', 'ابحث عن المخاطر...', 'Rechercher risques...', 'Pesquisar riscos...', 'Поиск рисков...', 'Risiken suchen...', '리스크 검색...'],
  'Cari insiden...': ['Search incidents...', '搜索事件...', 'Buscar incidentes...', 'ابحث عن الحوادث...', 'Rechercher incidents...', 'Pesquisar incidentes...', 'Поиск инцидентов...', 'Vorfälle suchen...', '사건 검색...'],
  'Cari aksi mitigasi...': ['Search mitigation actions...', '搜索缓解措施...', 'Buscar acciones de mitigación...', 'ابحث عن إجراءات التخفيف...', 'Rechercher atténuations...', 'Pesquisar mitigações...', 'Поиск мер снижения...', 'Maßnahmen suchen...', '완화 조치 검색...'],
  'Cari metrik KRI...': ['Search KRI metrics...', '搜索 KRI 指标...', 'Buscar métricas KRI...', 'ابحث عن مؤشرات KRI...', 'Rechercher indicateurs KRI...', 'Pesquisar métricas KRI...', 'Поиск метрик KRI...', 'KRI-Kennzahlen suchen...', 'KRI 지표 검색...'],
  'Cari audit kepatuhan...': ['Search compliance audits...', '搜索合规审计...', 'Buscar auditorías...', 'ابحث عن تدقيق الامتثال...', 'Rechercher audits...', 'Pesquisar auditorias...', 'Поиск аудитов...', 'Audits suchen...', '규정 준수 감사 검색...'],
  'Cari pengguna, aksi, detail...': ['Search user, action, details...', '搜索用户、操作、详情...', 'Buscar usuario, acción, detalles...', 'ابحث عن مستخدم أو إجراء أو تفاصيل...', 'Rechercher utilisateur, action, détails...', 'Pesquisar usuário, ação, detalhes...', 'Поиск пользователя, действия, деталей...', 'Benutzer, Aktion, Details suchen...', '사용자, 작업, 상세 내역 검색...'],
  'Cari data...': ['Search data...', '搜索数据...', 'Buscar datos...', 'ابحث في البيانات...', 'Rechercher des données...', 'Pesquisar dados...', 'Поиск данных...', 'Daten suchen...', '데이터 검색...'],
  'Periode Sebelumnya': ['Previous Period', '上一周期', 'Período Anterior', 'الفترة السابقة', 'Période Précédente', 'Período Anterior', 'Предыдущий период', 'Vorheriger Zeitraum', '이전 기간'],
  'Periode Berikutnya': ['Next Period', '下一周期', 'Período Siguiente', 'الفترة التالية', 'Période Suivante', 'Próximo Período', 'Следующий период', 'Nächster Zeitraum', '다음 기간'],
  'Unduh PNG': ['Download PNG', '下载 PNG', 'Descargar PNG', 'تنزيل PNG', 'Télécharger PNG', 'Baixar PNG', 'Скачать PNG', 'PNG herunterladen', 'PNG 다운로드'],
  'Simpan ke Penanda': ['Save Bookmark', '添加书签', 'Guardar Marcador', 'حفظ في العلامات', 'Ajouter aux Favoris', 'Salvar Favorito', 'В закладки', 'Lesezeichen speichern', '북마크 저장'],
  'Hapus Bookmark': ['Remove Bookmark', '移除书签', 'Quitar Marcador', 'إزالة العلامة', 'Retirer des Favoris', 'Remover Favorito', 'Удалить закладку', 'Lesezeichen entfernen', '북마크 제거'],
  'Tutup Tab': ['Close Tab', '关闭标签页', 'Cerrar Pestaña', 'إغلاق التبويب', 'Fermer l\'Onglet', 'Fechar Aba', 'Закрыть вкладку', 'Tab schließen', '탭 닫기'],
  'Buat Tab Baru': ['New Tab', '新建标签页', 'Nueva Pestaña', 'تبويب جديد', 'Nouvel Onglet', 'Nova Aba', 'Новая вкладка', 'Neuer Tab', '새 탭'],
  'Palet Warna': ['Color Palette', '配色方案', 'Paleta de Colores', 'لوحة الألوان', 'Palette de Couleurs', 'Paleta de Cores', 'Цветовая палитра', 'Farbpalette', '색상 팔레트'],
  'Filter Data': ['Filter Data', '筛选数据', 'Filtrar Datos', 'تصفية البيانات', 'Filtrer les Données', 'Filtrar Dados', 'Фильтр данных', 'Daten filtern', '데이터 필터'],
  'Urutkan Data': ['Sort Data', '排序数据', 'Ordenar Datos', 'ترتيب البيانات', 'Trier les Données', 'Ordenar Dados', 'Сортировка данных', 'Daten sortieren', '데이터 정렬'],
  'Tabel Rincian': ['Detail Table', '明细表', 'Tabla Detallada', 'جدول التفاصيل', 'Tableau Détaillé', 'Tabela Detalhada', 'Таблица деталей', 'Detailtabelle', '상세 테이블'],
  'Toggle Legenda': ['Toggle Legend', '切换图例', 'Alternar Leyenda', 'تبديل وسيلة الإيضاح', 'Afficher/Masquer Légende', 'Alternar Legenda', 'Переключить легенду', 'Legende umschalten', '범례 전환'],
  'Panduan': ['Guide', '指南', 'Guía', 'الدليل', 'Guide', 'Guia', 'Справка', 'Leitfaden', '가이드'],
});

// === KAMUS BATCH D: PENGATURAN (9 KATEGORI), PROFIL PRIBADI & TOAST ===
Object.assign(ERP_I18N_ROWS, {
  // Settings Sidebar Categories & Subtitles
  'Profil & Umum': ['Profile & General', '企业资料与常规', 'Perfil y General', 'الملف العام والشركة', 'Profil et Général', 'Perfil e Geral', 'Профиль и общие', 'Profil & Allgemein', '회사 프로필 및 일반'],
  'Profil Pribadi': ['Personal Profile', '个人资料', 'Perfil Personal', 'الملف الشخصي', 'Profil Personnel', 'Perfil Pessoal', 'Личный профиль', 'Persönliches Profil', '개인 프로필'],
  'Preferensi Client': ['Client Preferences', '客户端偏好设置', 'Preferencias del Cliente', 'تفضيلات العميل', 'Préférences Client', 'Preferências do Cliente', 'Настройки клиента', 'Client-Einstellungen', '클라이언트 환경설정'],
  'Pengguna & Keamanan': ['Users & Security', '用户与安全', 'Usuarios y Seguridad', 'المستخدمون والأمان', 'Utilisateurs et Sécurité', 'Usuários e Segurança', 'Пользователи и безопасность', 'Benutzer & Sicherheit', '사용자 및 보안'],
  'Konfigurasi Modul': ['Module Configuration', '模块配置', 'Configuración de Módulos', 'إعدادات الوحدات', 'Configuration des Modules', 'Configuração de Módulos', 'Настройка модулей', 'Modulkonfiguration', '모듈 설정'],
  'Penomoran & Template': ['Numbering & Templates', '编号与模板', 'Numeración y Plantillas', 'الترقيم والقوالب', 'Numérotation et Modèles', 'Numeração e Modelos', 'Нумерация и шаблоны', 'Nummerierung & Vorlagen', '문서 번호 및 템플릿'],
  'Alur Kerja & Notifikasi': ['Workflow & Notifications', '工作流与通知', 'Flujo y Notificaciones', 'سير العمل والإشعارات', 'Flux et Notifications', 'Fluxo e Notificações', 'Процессы и уведомления', 'Workflow & Benachrichtigungen', '워크플로 및 알림'],
  'Integrasi, API & Data': ['Integrations, API & Data', '集成、API 与数据', 'Integraciones, API y Datos', 'التكامل والبيانات وAPI', 'Intégrations, API et Données', 'Integrações, API e Dados', 'Интеграции, API и данные', 'Integrationen, API & Daten', '연동, API 및 데이터'],
  'Log Sistem & Lisensi': ['System Logs & License', '系统日志与许可', 'Registros y Licencia', 'سجلات النظام والترخيص', 'Journaux et Licence', 'Logs e Licença', 'Журналы и лицензия', 'Systemprotokolle & Lizenz', '시스템 로그 및 라이선스'],
  'Entitas, cabang, kurs & tahun buku': ['Entity, branches, rates & fiscal year', '企业主体、分支、汇率与财年', 'Entidad, sucursales, tasas y año fiscal', 'الكيان والفروع والأسعار والسنة المالية', 'Entité, filiales, taux et exercice', 'Entidade, filiais, taxas e ano fiscal', 'Юрлица, филиалы, курсы и фин. год', 'Firma, Filialen, Kurse & Geschäftsjahr', '법인, 지점, 환율 및 회계연도'],
  'Avatar, kontak, sandi & sesi': ['Avatar, contacts, password & sessions', '头像、联系方式、密码与会话', 'Avatar, contacto, contraseña y sesiones', 'الصورة وجهات الاتصال وكلمة المرور والجلسات', 'Avatar, contacts, mot de passe et sessions', 'Avatar, contatos, senha e sessões', 'Аватар, контакты, пароль и сессии', 'Avatar, Kontakte, Passwort & Sitzungen', '아바타, 연락처, 비밀번호 및 세션'],
  'Bahasa, tema & tata letak pribadi': ['Personal language, theme & layout', '个人语言、主题与布局', 'Idioma, tema y diseño personal', 'اللغة والمظهر والتخطيط الشخصي', 'Langue, thème et mise en page', 'Idioma, tema e layout pessoal', 'Язык, тема и макет', 'Sprache, Design & Layout', '개인 언어, 테마 및 레이아웃'],
  'Akun, matriks RBAC, 2FA, SSO': ['Accounts, RBAC matrix, 2FA, SSO', '账户、RBAC 权限矩阵、2FA、SSO', 'Cuentas, matriz RBAC, 2FA, SSO', 'الحسابات وصلاحيات RBAC و2FA وSSO', 'Comptes, matrice RBAC, 2FA, SSO', 'Contas, matriz RBAC, 2FA, SSO', 'Аккаунты, матрица RBAC, 2FA, SSO', 'Konten, RBAC-Matrix, 2FA, SSO', '계정, RBAC 매트릭스, 2FA, SSO'],
  'Keuangan, Penjualan, Gudang, SDM': ['Finance, Sales, Warehouse, HR', '财务、销售、仓库、人事', 'Finanzas, Ventas, Almacén, RR. HH.', 'المالية والمبيعات والمستودع والموارد البشرية', 'Finances, Ventes, Entrepôt, RH', 'Finanças, Vendas, Armazém, RH', 'Финансы, продажи, склад, кадры', 'Finanzen, Vertrieb, Lager, Personal', '재무, 영업, 창고, 인사'],
  'Nomor otomatis, PDF & email': ['Auto numbering, PDF & email', '自动编号、PDF 与邮件模板', 'Numeración automática, PDF y correo', 'الترقيم التلقائي وPDF والبريد الإلكتروني', 'Numérotation auto, PDF et e-mail', 'Numeração automática, PDF e e-mail', 'Автонумерация, PDF и email', 'Autonummerierung, PDF & E-Mail', '자동 번호, PDF 및 이메일'],
  'Persetujuan, peringatan, jadwal': ['Approvals, alerts & schedules', '审批、告警与定时任务', 'Aprobaciones, alertas y programación', 'الموافقات والتنبيهات والجداول', 'Approbations, alertes et tâches', 'Aprovações, alertas e agendamentos', 'Согласования, оповещения и расписание', 'Genehmigungen, Hinweise & Zeitpläne', '승인, 알림 및 예약 작업'],
  'API key, impor/ekspor, backup': ['API keys, import/export & backup', 'API 密钥、导入导出与备份', 'Claves API, importar/exportar y respaldo', 'مفاتيح API والاستيراد والتصدير والنسخ الاحتياطي', 'Clés API, import/export et sauvegarde', 'Chaves API, importar/exportar e backup', 'API-ключи, импорт/экспорт, резервное копирование', 'API-Schlüssel, Import/Export & Backup', 'API 키, 가져오기/내보내기 및 백업'],
  'Jejak audit, sinkronisasi, modul': ['Audit trail, sync & modules', '审计日志、同步与模块管理', 'Auditoría, sincronización y módulos', 'سجل التدقيق والمزامنة والوحدات', 'Journal d\'audit, synchro et modules', 'Auditoria, sincronização e módulos', 'Журнал аудита, синхронизация и модули', 'Audit-Protokoll, Sync & Module', '감사 로그, 동기화 및 모듈'],
  'Kelola identitas perusahaan, hak akses RBAC, konfigurasi modul aktif, penomoran otomatis, dan audit sistem': [
    'Manage company identity, RBAC permissions, active modules, auto numbering, and system audit logs',
    '管理企业信息、RBAC 权限、活跃模块配置、自动编号及系统审计日志',
    'Administra la identidad de la empresa, permisos RBAC, módulos activos, numeración y auditoría',
    'إدارة هوية الشركة وصلاحيات RBAC وإعدادات الوحدات والترقيم التلقائي وسجلات التدقيق',
    'Gérez l\'identité de l\'entreprise, les droits RBAC, les modules actifs, la numérotation et l\'audit',
    'Gerencie identidade da empresa, permissões RBAC, módulos ativos, numeração e auditoria',
    'Управление данными компании, правами RBAC, модулями, нумерацией и журналом аудита',
    'Verwalten Sie Unternehmensdaten, RBAC-Rechte, aktive Module, Nummernkreise und Audit-Logs',
    '회사 정보, RBAC 권한, 활성 모듈 설정, 자동 문서 번호 및 시스템 감사 로그를 관리합니다',
  ],

  // Settings: Client Preferences (including split <p> fragments!)
  'Pengaturan pribadi untuk bahasa dan tampilan antarmuka ERP pada akun Anda. Perubahan di kategori ini hanya berlaku untuk akun': [
    'Personal language and interface display settings for your account. Changes here apply only to account',
    '您的账户专属语言和界面显示设置。此分类中的更改仅适用于账户',
    'Ajustes personales de idioma e interfaz para tu cuenta. Los cambios aquí solo aplican a la cuenta',
    'إعدادات شخصية للغة ومظهر واجهة النظام لحسابك. التغييرات هنا تنطبق فقط على حساب',
    'Paramètres personnels de langue et d\'interface. Les modifications ici s\'appliquent uniquement au compte',
    'Configurações pessoais de idioma e interface. As alterações aqui aplicam-se apenas à conta',
    'Личные настройки языка и интерфейса ERP. Изменения действуют только для аккаунта',
    'Persönliche Sprach- und Oberflächeneinstellungen. Änderungen gelten nur für Konto',
    '귀하 계정의 개인 언어 및 인터페이스 설정입니다. 이 변경사항은 다음 계정에만 적용됩니다:',
  ],
  ', tidak mengubah tampilan pengguna lain, dan tidak dicatat ke Log Aktivitas.': [
    ', do not affect other users, and are not recorded in the Activity Log.',
    '，不会影响其他用户，且不会记入活动日志。',
    ', no afectan a otros usuarios y no se registran en el historial.',
    '، ولا تؤثر على المستخدمين الآخرين، ولا تُسجَّل في سجل النشاط.',
    ', n\'affectent pas les autres utilisateurs et ne sont pas journalisées.',
    ', não afetam outros usuários e não são registradas no Log de Atividades.',
    ', не влияют на других пользователей и не попадают в журнал аудита.',
    ', beeinflussen keine anderen Nutzer und werden nicht protokolliert.',
    ' — 다른 사용자에게 영향을 주지 않으며 활동 로그에 기록되지 않습니다.',
  ],
  'Bahasa Antarmuka (Khusus Client)': ['Interface Language (Client Only)', '界面语言（仅客户端）', 'Idioma de la Interfaz (Solo Cliente)', 'لغة الواجهة (للعميل فقط)', 'Langue de l\'Interface (Client)', 'Idioma da Interface (Cliente)', 'Язык интерфейса (Клиент)', 'Oberflächensprache (Client)', '인터페이스 언어 (클라이언트 전용)'],
  'Pilih bahasa tampilan antarmuka ERP untuk akun Anda. Perubahan langsung berlaku tanpa memengaruhi pengguna lain.': [
    'Choose the ERP interface language for your account. Changes apply immediately without affecting other users.',
    '为您的账户选择 ERP 界面显示语言。更改立即生效，且不影响其他用户。',
    'Elige el idioma de la interfaz ERP para tu cuenta. Se aplica de inmediato sin afectar a otros usuarios.',
    'اختر لغة واجهة النظام لحسابك. يتم تطبيق التغيير فوراً دون التأثير على المستخدمين الآخرين.',
    'Choisissez la langue de l\'interface ERP pour votre compte. Appliqué immédiatement sans affecter les autres utilisateurs.',
    'Escolha o idioma da interface ERP para sua conta. Aplica-se imediatamente sem afetar outros usuários.',
    'Выберите язык интерфейса ERP для вашего аккаунта. Изменения применяются сразу и не влияют на других пользователей.',
    'Wählen Sie die ERP-Sprache für Ihr Konto. Änderungen gelten sofort ohne Auswirkung auf andere Benutzer.',
    '계정의 ERP 인터페이스 언어를 선택하세요. 다른 사용자에게 영향을 주지 않고 즉시 적용됩니다.',
  ],
  'Preferensi Tampilan & Antarmuka (Khusus Client)': ['Display & Interface Preferences (Client Only)', '显示与界面偏好（仅客户端）', 'Preferencias de Pantalla (Solo Cliente)', 'تفضيلات العرض والواجهة (للعميل فقط)', 'Préférences d\'Affichage (Client)', 'Preferências de Exibição (Cliente)', 'Настройки отображения (Клиент)', 'Anzeigeeinstellungen (Client)', '화면 및 인터페이스 설정 (클라이언트 전용)'],
  'Atur mode terang/gelap, kepadatan tata letak, dan ukuran sidebar untuk ruang kerja pribadi Anda.': ['Configure light/dark mode, layout density, and sidebar size for your personal workspace.', '为您的个人工作区设置浅色/深色模式、布局密度和侧边栏大小。', 'Configura el modo claro/oscuro, la densidad del diseño y la barra lateral.', 'اضبط الوضع الفاتح/الداكن وكثافة التخطيط وحجم الشريط الجانبي لمساحة عملك.', 'Réglez le mode clair/sombre, la densité et la barre latérale pour votre espace.', 'Configure modo claro/escuro, densidade do layout e barra lateral.', 'Настройте светлую/тёмную тему, плотность макета и размер боковой панели.', 'Stellen Sie Hell-/Dunkelmodus, Layout-Dichte und Seitenleiste persönlich ein.', '개인 워크스페이스의 라이트/다크 모드, 레이아웃 밀도, 사이드바 크기를 설정합니다.'],
  'Mode Terang': ['Light Mode', '浅色模式', 'Modo Claro', 'الوضع الفاتح', 'Mode Clair', 'Modo Claro', 'Светлая тема', 'Heller Modus', '라이트 모드'],
  'Mode Gelap': ['Dark Mode', '深色模式', 'Modo Oscuro', 'الوضع الداكن', 'Mode Sombre', 'Modo Escuro', 'Тёмная тема', 'Dunkler Modus', '다크 모드'],
  'Bersih & cerah untuk ruang kerja terang': ['Clean & bright for well-lit workspaces', '清晰明亮，适合光线充足的工作环境', 'Limpio y brillante para espacios iluminados', 'نظيف ومشرق لمساحات العمل المضيئة', 'Clair et lumineux pour les espaces éclairés', 'Limpo e claro para ambientes iluminados', 'Светлый и чёткий для ярких помещений', 'Klar und hell für helle Arbeitsbereiche', '밝은 작업 공간에 적합한 깔끔한 테마'],
  'Nyaman di mata saat bekerja di cahaya redup': ['Easy on the eyes in low-light environments', '在暗光环境下呵护双眼', 'Cómodo para la vista con poca luz', 'مريح للعين في الإضاءة الخافتة', 'Confortable pour les yeux en faible lumière', 'Confortável para os olhos em pouca luz', 'Комфортно для глаз при слабом освещении', 'Augenschonend bei wenig Licht', '어두운 환경에서 눈의 피로를 줄여줍니다'],
  'Kepadatan Tata Letak': ['Layout Density', '布局密度', 'Densidad de Diseño', 'كثافة التخطيط', 'Densité de Mise en Page', 'Densidade do Layout', 'Плотность макета', 'Layout-Dichte', '레이아웃 밀도'],
  'Mode Sidebar Desktop': ['Desktop Sidebar Mode', '桌面侧边栏模式', 'Modo de Barra Lateral', 'وضع الشريط الجانبي', 'Mode Barre Latérale', 'Modo da Barra Lateral', 'Режим боковой панели', 'Seitenleisten-Modus', '사이드바 모드'],
  'Nyaman (Standard)': ['Comfortable (Standard)', '舒适（标准）', 'Cómodo (Estándar)', 'مريح (قياسي)', 'Confortable (Standard)', 'Confortável (Padrão)', 'Комфортный (стандарт)', 'Komfortabel (Standard)', '편안함 (기본)'],
  'Ringkas (Compact — lebih banyak data per layar)': ['Compact (More data per screen)', '紧凑（每屏显示更多数据）', 'Compacto (Más datos por pantalla)', 'مضغوط (بيانات أكثر في الشاشة)', 'Compact (Plus de données par écran)', 'Compacto (Mais dados por tela)', 'Компактный (больше данных на экране)', 'Kompakt (Mehr Daten pro Bildschirm)', '컴팩트 (한 화면에 더 많은 데이터)'],
  'Penuh (Ikon + Label)': ['Expanded (Icon + Label)', '完整（图标 + 标签）', 'Expandida (Icono + Etiqueta)', 'كامل (أيقونة + تسمية)', 'Complet (Icône + Libellé)', 'Expandida (Ícone + Rótulo)', 'Полный (иконка + текст)', 'Vollständig (Symbol + Text)', '확장됨 (아이콘 + 텍스트)'],
  'Ringkas (Ikon Saja)': ['Compact (Icon Only)', '精简（仅图标）', 'Compacta (Solo Icono)', 'مضغوط (أيقونة فقط)', 'Compact (Icône Seule)', 'Compacta (Apenas Ícone)', 'Свёрнутый (только иконки)', 'Kompakt (Nur Symbole)', '축소됨 (아이콘만)'],
  'Khusus Akun Ini': ['This Account Only', '仅限此账户', 'Solo Esta Cuenta', 'لهذا الحساب فقط', 'Ce Compte Uniquement', 'Apenas Esta Conta', 'Только этот аккаунт', 'Nur dieses Konto', '이 계정 전용'],
  'Reset Preferensi': ['Reset Preferences', '重置偏好', 'Restablecer', 'إعادة الضبط', 'Réinitialiser', 'Redefinir', 'Сбросить', 'Zurücksetzen', '설정 초기화'],
  'Simpan Preferensi Client': ['Save Client Preferences', '保存客户端偏好', 'Guardar Preferencias', 'حفظ تفضيلات العميل', 'Enregistrer les Préférences', 'Salvar Preferências', 'Сохранить настройки', 'Client-Einstellungen speichern', '클라이언트 설정 저장'],

  // Settings: All Other Category Headings & Cards
  'Akses Dibatasi': ['Access Restricted', '访问受限', 'Acceso Restringido', 'الوصول مقيد', 'Accès Restreint', 'Acesso Restrito', 'Доступ ограничен', 'Zugriff eingeschränkt', '접근 제한됨'],
  'hanya dapat diakses oleh peran': ['can only be accessed by roles', '仅限以下角色访问：', 'solo es accesible para los roles', 'لا يمكن الوصول إليها إلا بواسطة', 'est uniquement accessible aux rôles', 'só pode ser acessada pelos perfis', 'доступна только ролям', 'ist nur zugänglich für die Rollen', '다음 역할만 접근할 수 있습니다:'],
  'sesuai kebijakan hak akses (RBAC).': ['according to access control policy (RBAC).', '（根据 RBAC 权限策略）。', 'según la política RBAC.', 'وفقاً لسياسة الصلاحيات (RBAC).', 'selon la politique RBAC.', 'conforme a política RBAC.', 'согласно политике доступа (RBAC).', 'gemäß RBAC-Zugriffsrichtlinie.', '(RBAC 권한 정책 기준).'],
  'Profil Perusahaan & Konfigurasi Umum': ['Company Profile & General Config', '企业资料与常规配置', 'Perfil de Empresa y General', 'ملف الشركة والإعدادات العامة', 'Profil Entreprise et Général', 'Perfil da Empresa e Geral', 'Профиль компании и общие настройки', 'Unternehmensprofil & Allgemein', '회사 프로필 및 일반 설정'],
  'Identitas legal, struktur cabang/gudang, mata uang & tahun buku, serta preferensi antarmuka.': ['Legal identity, branch/warehouse structure, currencies & fiscal year.', '法定身份、分支/仓库结构、货币与财年及界面配置。', 'Identidad legal, sucursales, monedas y año fiscal.', 'الهوية القانونية والفروع والعملات والسنة المالية.', 'Identité légale, agences, devises et exercice fiscal.', 'Identidade legal, filiais, moedas e ano fiscal.', 'Юридические данные, филиалы, валюты и финансовый год.', 'Rechtsidentität, Filialen, Währungen & Geschäftsjahr.', '법인 정보, 지점/창고 구조, 통화 및 회계연도를 설정합니다.'],
  'Data Entitas Perusahaan': ['Company Entity Details', '企业实体资料', 'Datos de la Entidad', 'بيانات كيان الشركة', 'Données de l\'Entité', 'Dados da Entidade', 'Данные юридического лица', 'Unternehmensdaten', '법인 정보'],
  'Logo Perusahaan': ['Company Logo', '公司标志', 'Logotipo de Empresa', 'شعار الشركة', 'Logo de l\'Entreprise', 'Logo da Empresa', 'Логотип компании', 'Firmenlogo', '회사 로고'],
  'Nama Legal Perusahaan': ['Company Legal Name', '公司法定名称', 'Razón Social', 'الاسم القانوني للشركة', 'Raison Sociale', 'Razão Social', 'Юридическое название', 'Rechtlicher Firmenname', '법인명'],
  'Nama Tampilan Sidebar': ['Sidebar Display Name', '侧边栏显示名称', 'Nombre en Barra Lateral', 'اسم العرض في الشريط الجانبي', 'Nom dans la Barre Latérale', 'Nome na Barra Lateral', 'Название в боковой панели', 'Anzeigename Seitenleiste', '사이드바 표시 이름'],
  'NPWP / ID Pajak': ['Tax ID / NPWP', '税号 / NPWP', 'ID Fiscal', 'الرقم الضريبي', 'N° Fiscal', 'CNPJ / ID Fiscal', 'ИНН / Налоговый ID', 'Steuernummer', '사업자등록번호'],
  'Email Resmi': ['Official Email', '官方邮箱', 'Correo Oficial', 'البريد الرسمي', 'E-mail Officiel', 'E-mail Oficial', 'Официальный email', 'Offizielle E-Mail', '공식 이메일'],
  'Nomor Telepon': ['Phone Number', '联系电话', 'Número de Teléfono', 'رقم الهاتف', 'Numéro de Téléphone', 'Número de Telefone', 'Номер телефона', 'Telefonnummer', '전화번호'],
  'Alamat Kantor Pusat': ['Head Office Address', '总部地址', 'Dirección de Sede', 'عنوان المقر الرئيسي', 'Adresse du Siège', 'Endereço da Matriz', 'Адрес головного офиса', 'Hauptsitzadresse', '본사 주소'],
  'Cabang, Gudang & Departemen': ['Branches, Warehouses & Departments', '分支、仓库与部门', 'Sucursales, Almacenes y Deptos.', 'الفروع والمستودعات والأقسام', 'Agences, Entrepôts et Services', 'Filiais, Armazéns e Deptos.', 'Филиалы, склады и отделы', 'Filialen, Lager & Abteilungen', '지점, 창고 및 부서'],
  'Mode Multi-Company (Opsional)': ['Multi-Company Mode (Optional)', '多公司模式（可选）', 'Modo Multiempresa (Opcional)', 'وضع تعدد الشركات (اختياري)', 'Mode Multi-Sociétés (Optionnel)', 'Modo Multi-Empresas (Opcional)', 'Мультикомпания (необяз.)', 'Multi-Company-Modus (Optional)', '멀티 컴퍼니 모드 (선택)'],
  'Lokalisasi & Finansial Dasar': ['Localization & Base Financials', '本地化与基础财务', 'Localización y Finanzas Base', 'التوطين والمالية الأساسية', 'Localisation et Finances', 'Localização e Finanças Base', 'Локализация и финансы', 'Lokalisierung & Basisfinanzen', '지역화 및 기본 재무'],
  'Mata Uang Utama': ['Base Currency', '主货币', 'Moneda Principal', 'العملة الأساسية', 'Devise Principale', 'Moeda Principal', 'Основная валюта', 'Basiswährung', '기준 통화'],
  'Bahasa Antarmuka': ['Interface Language', '界面语言', 'Idioma de Interfaz', 'لغة الواجهة', 'Langue de l\'Interface', 'Idioma da Interface', 'Язык интерфейса', 'Oberflächensprache', '인터페이스 언어'],
  'Zona Waktu': ['Time Zone', '时区', 'Zona Horaria', 'المنطقة الزمنية', 'Fuseau Horaire', 'Fuso Horário', 'Часовой пояс', 'Zeitzone', '시간대'],
  'Format Tanggal': ['Date Format', '日期格式', 'Formato de Fecha', 'تنسيق التاريخ', 'Format de Date', 'Formato de Data', 'Формат даты', 'Datumsformat', '날짜 형식'],
  'Format Angka': ['Number Format', '数字格式', 'Formato de Número', 'تنسيق الأرقام', 'Format Numérique', 'Formato Numérico', 'Формат чисел', 'Zahlenformat', '숫자 형식'],
  'Awal Tahun Buku (Fiscal Year)': ['Fiscal Year Start', '财年起始月', 'Inicio del Año Fiscal', 'بداية السنة المالية', 'Début de l\'Exercice', 'Início do Ano Fiscal', 'Начало фин. года', 'Beginn Geschäftsjahr', '회계연도 시작월'],
  'Daftar Mata Uang Asing & Kurs Aktif': ['Foreign Currencies & Active Rates', '外币与当前汇率', 'Divisas y Tasas Activas', 'العملات الأجنبية وأسعار الصرف', 'Devises Étrangères et Taux', 'Moedas Estrangeiras e Taxas', 'Иностранные валюты и курсы', 'Fremdwährungen & Kurse', '외화 및 적용 환율 목록'],
  'Manajemen Pengguna, Peran & Keamanan': ['Users, Roles & Security Management', '用户、角色与安全管理', 'Gestión de Usuarios, Roles y Seguridad', 'إدارة المستخدمين والأدوار والأمان', 'Utilisateurs, Rôles et Sécurité', 'Usuários, Cargos e Segurança', 'Пользователи, роли и безопасность', 'Benutzer-, Rollen- & Sicherheitsverwaltung', '사용자, 역할 및 보안 관리'],
  'Tambah Akun': ['Add Account', '添加账户', 'Agregar Cuenta', 'إضافة حساب', 'Ajouter un Compte', 'Adicionar Conta', 'Добавить аккаунт', 'Konto hinzufügen', '계정 추가'],
  'Peran & Matriks Hak Akses (RBAC)': ['Roles & Permission Matrix (RBAC)', '角色与权限矩阵 (RBAC)', 'Roles y Matriz de Permisos', 'الأدوار ومصفوفة الصلاحيات', 'Rôles et Matrice RBAC', 'Perfis e Matriz de Acesso', 'Роли и матрица прав (RBAC)', 'Rollen & Rechtematrix (RBAC)', '역할 및 권한 매트릭스 (RBAC)'],
  'Keamanan Sistem & Akses': ['System & Access Security', '系统与访问安全', 'Seguridad del Sistema y Acceso', 'أمان النظام والوصول', 'Sécurité du Système et Accès', 'Segurança do Sistema e Acesso', 'Безопасность системы и доступа', 'System- & Zugriffssicherheit', '시스템 및 접근 보안'],
  'Autentikasi Dua Faktor (2FA / TOTP)': ['Two-Factor Authentication (2FA / TOTP)', '双因素认证 (2FA / TOTP)', 'Autenticación de Dos Factores (2FA)', 'المصادقة الثنائية (2FA)', 'Authentification Double Facteur (2FA)', 'Autenticação em Dois Fatores (2FA)', 'Двухфакторная аутентификация (2FA)', 'Zwei-Faktor-Authentifizierung (2FA)', '2단계 인증 (2FA / TOTP)'],
  'Pembatasan Alamat IP (IP Whitelist)': ['IP Address Restriction (Whitelist)', 'IP 地址白名单限制', 'Restricción de IP (Lista Blanca)', 'تقييد عناوين IP المسموحة', 'Restriction d\'Adresses IP', 'Restrição de IP (Whitelist)', 'Ограничение по IP-адресам', 'IP-Beschränkung (Whitelist)', 'IP 주소 제한 (화이트리스트)'],
  'Single Sign-On (SSO — SAML 2.0 / OAuth2)': ['Single Sign-On (SSO — SAML 2.0 / OAuth2)', '单点登录 (SSO — SAML 2.0 / OAuth2)', 'Inicio de Sesión Único (SSO)', 'تسجيل الدخول الموحد (SSO)', 'Authentification Unique (SSO)', 'Login Único (SSO)', 'Единый вход (SSO)', 'Single Sign-On (SSO)', '통합 인증 (SSO)'],
  'Konfigurasi Spesifik per Modul': ['Module-Specific Configuration', '各模块专项配置', 'Configuración por Módulo', 'إعدادات الوحدات المخصصة', 'Configuration par Module', 'Configuração por Módulo', 'Настройка модулей', 'Modulspezifische Konfiguration', '모듈별 상세 설정'],
  'Keuangan & Akuntansi (Modul Finance)': ['Finance & Accounting', '财务与会计模块', 'Finanzas y Contabilidad', 'المالية والمحاسبة', 'Finances et Comptabilité', 'Finanças e Contabilidade', 'Финансы и бухгалтерия', 'Finanzen & Buchhaltung', '재무 및 회계'],
  'Penjualan & Pembelian (Sales & Purchasing)': ['Sales & Purchasing', '销售与采购模块', 'Ventas y Compras', 'المبيعات والمشتريات', 'Ventes et Achats', 'Vendas e Compras', 'Продажи и закупки', 'Vertrieb & Einkauf', '영업 및 구매'],
  'Inventaris & Gudang (Modul Inventory)': ['Inventory & Warehouse', '库存与仓库模块', 'Inventario y Almacén', 'المخزون والمستودعات', 'Inventaire et Entrepôt', 'Estoque e Armazém', 'Склад и инвентарь', 'Lager & Inventar', '재고 및 창고'],
  'HR & Payroll (Employees, Attendance, Payroll, Hiring)': ['HR & Payroll', '人力资源与薪资', 'RR. HH. y Nómina', 'الموارد البشرية والرواتب', 'RH et Paie', 'RH e Folha de Pagamento', 'Кадры и зарплата (HR)', 'Personal & Gehalt (HR)', '인사 및 급여 (HR)'],
  'Penomoran Dokumen & Template': ['Document Numbering & Templates', '文档编号与模板', 'Numeración y Plantillas', 'ترقيم المستندات والقوالب', 'Numérotation et Modèles', 'Numeração e Modelos', 'Нумерация документов и шаблоны', 'Dokumentnummern & Vorlagen', '문서 번호 및 템플릿'],
  'Penomoran Otomatis (Document Sequences)': ['Auto Numbering (Document Sequences)', '自动编号规则', 'Numeración Automática', 'الترقيم التلقائي للمستندات', 'Numérotation Automatique', 'Numeração Automática', 'Автонумерация документов', 'Automatische Nummernkreise', '자동 문서 번호 규칙'],
  'Template Cetak / PDF': ['Print / PDF Templates', '打印 / PDF 模板', 'Plantillas de Impresión / PDF', 'قوالب الطباعة وPDF', 'Modèles d\'Impression / PDF', 'Modelos de Impressão / PDF', 'Шаблоны печати / PDF', 'Druck- / PDF-Vorlagen', '인쇄 / PDF 템플릿'],
  'Template Komunikasi Otomatis': ['Automated Communication Templates', '自动通信模板', 'Plantillas de Comunicación', 'قوالب المراسلات التلقائية', 'Modèles de Communication', 'Modelos de Comunicação', 'Шаблоны рассылок', 'Kommunikationsvorlagen', '자동 알림 템플릿'],
  'Alur Kerja, Persetujuan & Notifikasi': ['Workflows, Approvals & Notifications', '工作流、审批与通知', 'Flujos, Aprobaciones y Notificaciones', 'سير العمل والموافقات والإشعارات', 'Flux, Approbations et Notifications', 'Fluxos, Aprovações e Notificações', 'Процессы, согласования и уведомления', 'Workflows, Genehmigungen & Alarme', '워크플로, 승인 및 알림'],
  'Alur Persetujuan Berjenjang (Approval Workflow)': ['Multi-Level Approval Workflow', '多级审批工作流', 'Flujo de Aprobación Escalonado', 'سير عمل الموافقات المتدرج', 'Flux d\'Approbation Multi-Niveaux', 'Fluxo de Aprovação em Níveis', 'Многоуровневое согласование', 'Mehrstufiger Genehmigungsworkflow', '다단계 승인 워크플로'],
  'Notifikasi & Peringatan': ['Notifications & Alerts', '通知与告警', 'Notificaciones y Alertas', 'الإشعارات والتنبيهات', 'Notifications et Alertes', 'Notificações e Alertas', 'Уведомления и оповещения', 'Benachrichtigungen & Warnungen', '알림 및 경고'],
  'Tugas Terjadwal (Scheduled Jobs)': ['Scheduled Jobs', '定时自动化任务', 'Tareas Programadas', 'المهام المجدولة', 'Tâches Planifiées', 'Tarefas Agendadas', 'Запланированные задачи', 'Geplante Aufgaben', '예약 작업'],
  'Integrasi, API & Manajemen Data': ['Integrations, API & Data Management', '集成、API 与数据管理', 'Integraciones, API y Gestión de Datos', 'التكامل وواجهة API وإدارة البيانات', 'Intégrations, API et Données', 'Integrações, API e Dados', 'Интеграции, API и данные', 'Integrationen, API & Datenverwaltung', '연동, API 및 데이터 관리'],
  'Manajemen API Key & Webhook': ['API Keys & Webhooks', 'API 密钥与 Webhook 管理', 'Gestión de API Keys y Webhooks', 'إدارة مفاتيح API وWebhooks', 'Clés API et Webhooks', 'Chaves API e Webhooks', 'API-ключи и вебхуки', 'API-Schlüssel & Webhooks', 'API 키 및 웹훅 관리'],
  'Konektor Pihak Ketiga': ['Third-Party Connectors', '第三方连接器', 'Conectores de Terceros', 'موصلات الطرف الثالث', 'Connecteurs Tiers', 'Conectores de Terceiros', 'Сторонние интеграции', 'Drittanbieter-Konnektoren', '서드파티 커넥터'],
  'Impor & Ekspor Data Master': ['Import & Export Master Data', '主数据导入与导出', 'Importar y Exportar Datos', 'استيراد وتصدير البيانات', 'Import et Export de Données', 'Importar e Exportar Dados', 'Импорт и экспорт данных', 'Stammdaten-Import & Export', '마스터 데이터 가져오기/내보내기'],
  'Cadangan Database (Backup) & Retensi Data': ['Database Backup & Data Retention', '数据库备份与数据保留', 'Respaldo y Retención de Datos', 'النسخ الاحتياطي والاحتفاظ بالبيانات', 'Sauvegarde et Rétention', 'Backup e Retenção de Dados', 'Резервное копирование и хранение', 'Datenbank-Backup & Aufbewahrung', '데이터베이스 백업 및 보관'],
  'Log Sistem, Modul & Langganan': ['System Logs, Modules & Subscription', '系统日志、模块与订阅', 'Registros, Módulos y Suscripción', 'سجلات النظام والوحدات والاشتراك', 'Journaux, Modules et Abonnement', 'Logs, Módulos e Assinatura', 'Системные логи, модули и подписка', 'Systemprotokolle, Module & Abo', '시스템 로그, 모듈 및 구독'],
  'Audit Trail & Log Aktivitas': ['Audit Trail & Activity Log', '审计追踪与活动日志', 'Auditoría y Registro de Actividad', 'سجل التدقيق والنشاط', 'Journal d\'Audit et Activité', 'Auditoria e Log de Atividades', 'Журнал аудита и активности', 'Audit-Trail & Aktivitätslog', '감사 추적 및 활동 로그'],
  'Status Sinkronisasi & Log Teknis': ['Sync Status & Technical Logs', '同步状态与技术日志', 'Estado de Sincronización y Logs', 'حالة المزامنة والسجلات التقنية', 'Synchronisation et Journaux', 'Sincronização e Logs Técnicos', 'Синхронизация и тех. логи', 'Sync-Status & Technik-Logs', '동기화 상태 및 기술 로그'],
  'Manajemen Modul & Ringkasan Langganan': ['Module Management & Subscription', '模块管理与订阅概览', 'Gestión de Módulos y Suscripción', 'إدارة الوحدات وملخص الاشتراك', 'Modules et Abonnement', 'Módulos e Assinatura', 'Модули и подписка', 'Module & Abonnement', '모듈 관리 및 구독 요약'],
  'Cek Sinkronisasi': ['Check Sync', '检查同步', 'Verificar Sincronización', 'فحص المزامنة', 'Vérifier la Synchro', 'Verificar Sincronização', 'Проверить синхр.', 'Sync prüfen', '동기화 확인'],
  'Bersihkan Log': ['Clear Logs', '清空日志', 'Limpiar Registros', 'مسح السجلات', 'Vider les Journaux', 'Limpar Logs', 'Очистить логи', 'Logs leeren', '로그 지우기'],
  'Paket Langganan': ['Subscription Plan', '订阅套餐', 'Plan de Suscripción', 'باقة الاشتراك', 'Forfait d\'Abonnement', 'Plano de Assinatura', 'Тарифный план', 'Abo-Paket', '구독 플랜'],
  'Kuota Pengguna Aktif': ['Active User Quota', '活跃用户配额', 'Cuota de Usuarios', 'حصة المستخدمين', 'Quota Utilisateurs', 'Cota de Usuários', 'Квота пользователей', 'Benutzerkontingent', '활성 사용자 할당량'],
  'Penyimpanan Cloud': ['Cloud Storage', '云存储空间', 'Almacenamiento Nube', 'التخزين السحابي', 'Stockage Cloud', 'Armazenamento Nuvem', 'Облачное хранилище', 'Cloud-Speicher', '클라우드 스토리지'],
  'Waktu': ['Time', '时间', 'Hora', 'الوقت', 'Heure', 'Hora', 'Время', 'Zeit', '시간'],
  'Pengguna': ['User', '用户', 'Usuario', 'المستخدم', 'Utilisateur', 'Usuário', 'Пользователь', 'Benutzer', '사용자'],
  'Peran': ['Role', '角色', 'Rol', 'الدور', 'Rôle', 'Cargo', 'Роль', 'Rolle', '역할'],
  'Modul': ['Module', '模块', 'Módulo', 'الوحدة', 'Module', 'Módulo', 'Модуль', 'Modul', '모듈'],
  'Aktivitas': ['Activity', '活动', 'Actividad', 'النشاط', 'Activité', 'Atividade', 'Активность', 'Aktivität', '활동'],
  'Detail Perubahan': ['Change Details', '变更详情', 'Detalle de Cambios', 'تفاصيل التغيير', 'Détails des Modifications', 'Detalhes da Alteração', 'Детали изменений', 'Änderungsdetails', '변경 상세'],

  // Settings: Personal Profile
  'Profil Pribadi & Keamanan Akun': ['Personal Profile & Account Security', '个人资料与账户安全', 'Perfil Personal y Seguridad', 'الملف الشخصي وأمان الحساب', 'Profil Personnel et Sécurité', 'Perfil Pessoal e Segurança', 'Личный профиль и безопасность', 'Persönliches Profil & Sicherheit', '개인 프로필 및 계정 보안'],
  'Kelola foto profil, identitas tampilan, email kerja & pemulihan, nomor telepon, kata sandi, serta perangkat yang sedang login.': [
    'Manage profile photo, display identity, work & recovery email, phone number, password, and signed-in devices.',
    '管理头像、显示名称、工作与备用邮箱、手机号、密码及已登录设备。',
    'Gestiona tu foto, nombre visible, correos, teléfono, contraseña y sesiones activas.',
    'إدارة صورة الملف الشخصي والاسم والبريد الإلكتروني ورقم الهاتف وكلمة المرور والأجهزة المتصلة.',
    'Gérez votre photo, nom d\'affichage, e-mails, téléphone, mot de passe et appareils connectés.',
    'Gerencie foto, nome de exibição, e-mails, telefone, senha e dispositivos conectados.',
    'Управление фото, именем, почтой, телефоном, паролем и активными устройствами.',
    'Verwalten Sie Profilbild, Anzeigename, E-Mails, Telefon, Passwort und aktive Geräte.',
    '프로필 사진, 표시 이름, 업무/복구 이메일, 전화번호, 비밀번호 및 로그인 기기를 관리합니다.',
  ],
  'Foto Profil / Avatar': ['Profile Photo / Avatar', '个人头像', 'Foto de Perfil / Avatar', 'صورة الملف الشخصي', 'Photo de Profil / Avatar', 'Foto de Perfil / Avatar', 'Фото профиля / Аватар', 'Profilbild / Avatar', '프로필 사진 / 아바타'],
  'Nama Tampilan & Nama Legal': ['Display Name & Legal Name', '显示名称与法定姓名', 'Nombre Visible y Legal', 'اسم العرض والاسم القانوني', 'Nom d\'Affichage et Nom Légal', 'Nome de Exibição e Legal', 'Отображаемое и официальное имя', 'Anzeige- & Rechtlicher Name', '표시 이름 및 법적 성명'],
  'Nama Tampilan': ['Display Name', '显示名称', 'Nombre Visible', 'اسم العرض', 'Nom d\'Affichage', 'Nome de Exibição', 'Отображаемое имя', 'Anzeigename', '표시 이름'],
  'Nama Legal (Resmi HR/Admin)': ['Legal Name (Official HR/Admin)', '法定姓名（HR/管理员管理）', 'Nombre Legal (Oficial RR. HH.)', 'الاسم القانوني (الموارد البشرية)', 'Nom Légal (Officiel RH)', 'Nome Legal (Oficial RH)', 'Официальное имя (HR)', 'Amtlicher Name (HR)', '법적 성명 (인사팀 관리)'],
  'Email Kerja & Email Pemulihan': ['Work Email & Recovery Email', '工作邮箱与备用邮箱', 'Correo Laboral y Recuperación', 'البريد الوظيفي وبريد الاسترداد', 'E-mail Pro et Récupération', 'E-mail Corporativo e Recuperação', 'Рабочая и резервная почта', 'Dienst- & Wiederherstellungs-E-Mail', '업무 이메일 및 복구 이메일'],
  'Email Kerja (Login Utama)': ['Work Email (Primary Login)', '工作邮箱（主登录）', 'Correo Laboral (Principal)', 'البريد الوظيفي (الدخول الرئيسي)', 'E-mail Professionnel', 'E-mail Corporativo', 'Рабочий Email (основной)', 'Dienstliche E-Mail (Login)', '업무용 이메일 (기본 로그인)'],
  'Email Pemulihan': ['Recovery Email', '备用恢复邮箱', 'Correo de Recuperación', 'بريد الاسترداد', 'E-mail de Récupération', 'E-mail de Recuperação', 'Резервный Email', 'Wiederherstellungs-E-Mail', '복구 이메일'],
  'Nomor Telepon / WhatsApp': ['Phone Number / WhatsApp', '手机号 / WhatsApp', 'Teléfono / WhatsApp', 'رقم الهاتف / واتساب', 'Téléphone / WhatsApp', 'Telefone / WhatsApp', 'Телефон / WhatsApp', 'Telefon / WhatsApp', '전화번호 / WhatsApp'],
  'Tampilkan di Direktori Kontak Internal': ['Show in Internal Contact Directory', '在内部通讯录中显示', 'Mostrar en Directorio Interno', 'إظهار في دليل جهات الاتصال الداخلي', 'Afficher dans l\'Annuaire Interne', 'Exibir no Diretório Interno', 'Показывать во внутреннем справочнике', 'Im internen Verzeichnis anzeigen', '사내 연락처 디렉토리에 표시'],
  'Ubah Kata Sandi': ['Change Password', '修改密码', 'Cambiar Contraseña', 'تغيير كلمة المرور', 'Changer le Mot de Passe', 'Alterar Senha', 'Сменить пароль', 'Passwort ändern', '비밀번호 변경'],
  'Kata Sandi Saat Ini': ['Current Password', '当前密码', 'Contraseña Actual', 'كلمة المرور الحالية', 'Mot de Passe Actuel', 'Senha Atual', 'Текущий пароль', 'Aktuelles Passwort', '현재 비밀번호'],
  'Kata Sandi Baru': ['New Password', '新密码', 'Nueva Contraseña', 'كلمة المرور الجديدة', 'Nouveau Mot de Passe', 'Nova Senha', 'Новый пароль', 'Neues Passwort', '새 비밀번호'],
  'Konfirmasi Kata Sandi Baru': ['Confirm New Password', '确认新密码', 'Confirmar Nueva Contraseña', 'تأكيد كلمة المرور الجديدة', 'Confirmer le Mot de Passe', 'Confirmar Nova Senha', 'Подтвердите новый пароль', 'Neues Passwort bestätigen', '새 비밀번호 확인'],
  'Kekuatan kata sandi': ['Password strength', '密码强度', 'Fortaleza de contraseña', 'قوة كلمة المرور', 'Force du mot de passe', 'Força da senha', 'Надёжность пароля', 'Passwortstärke', '비밀번호 강도'],
  'Min. 8 karakter': ['Min. 8 chars', '至少 8 位', 'Mín. 8 caracteres', '8 أحرف على الأقل', 'Min. 8 caractères', 'Mín. 8 caracteres', 'Мин. 8 символов', 'Min. 8 Zeichen', '최소 8자'],
  'Huruf besar': ['Uppercase', '大写字母', 'Mayúscula', 'حرف كبير', 'Majuscule', 'Maiúscula', 'Заглавная', 'Großbuchstabe', '대문자'],
  'Huruf kecil': ['Lowercase', '小写字母', 'Minúscula', 'حرف صغير', 'Minuscule', 'Minúscula', 'Строчная', 'Kleinbuchstabe', '소문자'],
  'Angka': ['Number', '数字', 'Número', 'رقم', 'Chiffre', 'Número', 'Цифра', 'Zahl', '숫자'],
  'Simbol': ['Symbol', '符号', 'Símbolo', 'رمز', 'Symbole', 'Símbolo', 'Символ', 'Symbol', '기호'],
  'Manajemen Sesi Aktif': ['Active Session Management', '活跃会话管理', 'Gestión de Sesiones Activas', 'إدارة الجلسات النشطة', 'Gestion des Sessions Actives', 'Gestão de Sessões Ativas', 'Активные сессии', 'Aktive Sitzungen', '활성 세션 관리'],
  'Sesi Ini': ['This Session', '当前会话', 'Esta Sesión', 'هذه الجلسة', 'Cette Session', 'Esta Sessão', 'Текущая сессия', 'Diese Sitzung', '현재 세션'],
  'Keluarkan semua perangkat lain': ['Sign out all other devices', '注销其他所有设备', 'Cerrar en otros dispositivos', 'تسجيل الخروج من الأجهزة الأخرى', 'Déconnecter les autres appareils', 'Desconectar outros dispositivos', 'Выйти со всех других устройств', 'Alle anderen Geräte abmelden', '다른 모든 기기에서 로그아웃'],
  'Verifikasi': ['Verify', '验证', 'Verificar', 'تحقق', 'Vérifier', 'Verificar', 'Подтвердить', 'Verifizieren', '인증'],
  'Kirim Ulang': ['Resend', '重新发送', 'Reenviar', 'إعادة الإرسال', 'Renvoyer', 'Reenviar', 'Отправить снова', 'Erneut senden', '재전송'],
  'Belum diatur': ['Not set', '未设置', 'Sin configurar', 'غير محدد', 'Non défini', 'Não definido', 'Не задано', 'Nicht festgelegt', '미설정'],
  'Belum diisi': ['Not filled', '未填写', 'Sin completar', 'غير مملوء', 'Non renseigné', 'Não preenchido', 'Не заполнено', 'Nicht ausgefüllt', '미입력'],

  // Common Toasts
  'Preferensi client disimpan khusus untuk akun Anda.': ['Client preferences saved exclusively for your account.', '已专为您的账户保存客户端偏好设置。', 'Preferencias de cliente guardadas para tu cuenta.', 'تم حفظ تفضيلات العميل لحسابك فقط.', 'Préférences client enregistrées pour votre compte.', 'Preferências do cliente salvas para sua conta.', 'Настройки клиента сохранены для вашего аккаунта.', 'Client-Einstellungen für Ihr Konto gespeichert.', '귀하의 계정 전용으로 클라이언트 환경설정이 저장되었습니다.'],
  'Preferensi client dikembalikan ke bawaan.': ['Client preferences restored to default.', '客户端偏好设置已恢复默认。', 'Preferencias de cliente restablecidas.', 'تمت استعادة تفضيلات العميل للافتراضي.', 'Préférences client réinitialisées.', 'Preferências restauradas ao padrão.', 'Настройки клиента сброшены.', 'Client-Einstellungen zurückgesetzt.', '클라이언트 환경설정이 기본값으로 초기화되었습니다.'],
  'Perubahan Belum Disimpan': ['Unsaved Changes', '未保存的更改', 'Cambios Sin Guardar', 'تغييرات غير محفوظة', 'Modifications Non Enregistrées', 'Alterações Não Salvas', 'Несохранённые изменения', 'Ungespeicherte Änderungen', '저장되지 않은 변경사항'],
  'Anda memiliki perubahan pengaturan yang belum disimpan. Simpan perubahan sebelum meninggalkan halaman ini?': [
    'You have unsaved settings changes. Save changes before leaving this page?',
    '您有尚未保存的设置更改。离开此页面前是否保存更改？',
    'Tienes cambios de configuración sin guardar. ¿Guardar antes de salir?',
    'لديك تغييرات إعدادات غير محفوظة. هل تريد حفظها قبل مغادرة هذه الصفحة؟',
    'Vous avez des modifications non enregistrées. Enregistrer avant de quitter ?',
    'Você tem alterações não salvas. Deseja salvar antes de sair desta página?',
    'У вас есть несохранённые изменения настроек. Сохранить перед выходом?',
    'Sie haben ungespeicherte Änderungen. Vor dem Verlassen speichern?',
    '저장되지 않은 설정 변경사항이 있습니다. 페이지를 떠나기 전에 저장하시겠습니까?',
  ],
  'Data berhasil ditambahkan!': ['Record added successfully!', '数据添加成功！', '¡Registro agregado!', 'تمت إضافة السجل بنجاح!', 'Enregistrement ajouté !', 'Registro adicionado com sucesso!', 'Запись добавлена!', 'Datensatz hinzugefügt!', '데이터가 추가되었습니다!'],
  'Data berhasil diperbarui!': ['Record updated successfully!', '数据更新成功！', '¡Registro actualizado!', 'تم تحديث السجل بنجاح!', 'Enregistrement mis à jour !', 'Registro atualizado com sucesso!', 'Запись обновлена!', 'Datensatz aktualisiert!', '데이터가 수정되었습니다!'],
  'Data berhasil dihapus.': ['Record deleted successfully.', '数据已删除。', 'Registro eliminado.', 'تم حذف السجل.', 'Enregistrement supprimé.', 'Registro excluído.', 'Запись удалена.', 'Datensatz gelöscht.', '데이터가 삭제되었습니다.'],
  'Semua notifikasi Inbox ditandai sudah dibaca': ['All Inbox notifications marked as read', '所有收件箱通知已标为已读', 'Todas las notificaciones marcadas como leídas', 'تم تحديد جميع إشعارات الوارد كمقروءة', 'Toutes les notifications marquées comme lues', 'Todas as notificações marcadas como lidas', 'Все уведомления отмечены прочитанными', 'Alle Benachrichtigungen als gelesen markiert', '모든 받은편지함 알림을 읽음으로 표시했습니다'],
  'Semua notifikasi sudah terbaca': ['All notifications are already read', '所有通知均已阅读', 'Todas las notificaciones ya están leídas', 'جميع الإشعارات مقروءة بالفعل', 'Toutes les notifications sont déjà lues', 'Todas as notificações já foram lidas', 'Все уведомления уже прочитаны', 'Alle Benachrichtigungen bereits gelesen', '모든 알림을 이미 읽었습니다'],
  'Grafik berhasil diunduh sebagai PNG.': ['Chart downloaded as PNG.', '图表已下载为 PNG。', 'Gráfico descargado como PNG.', 'تم تنزيل الرسم البياني بصيغة PNG.', 'Graphique téléchargé en PNG.', 'Gráfico baixado em PNG.', 'График скачан в PNG.', 'Diagramm als PNG heruntergeladen.', '차트가 PNG로 다운로드되었습니다.'],
  'Grafik & rincian data berhasil diunduh sebagai PNG.': ['Chart & data breakdown downloaded as PNG.', '图表与数据明细已下载为 PNG。', 'Gráfico y desglose descargados en PNG.', 'تم تنزيل الرسم البياني والتفاصيل بصيغة PNG.', 'Graphique et détail téléchargés en PNG.', 'Gráfico e detalhamento baixados em PNG.', 'График и таблица скачаны в PNG.', 'Diagramm & Details als PNG heruntergeladen.', '차트 및 데이터 세부 내역이 PNG로 다운로드되었습니다.'],
  'Grafik & rincian data berhasil diunduh sebagai PDF.': ['Chart & data breakdown downloaded as PDF.', '图表与数据明细已下载为 PDF。', 'Gráfico y desglose descargados en PDF.', 'تم تنزيل الرسم البياني والتفاصيل بصيغة PDF.', 'Graphique et détail téléchargés en PDF.', 'Gráfico e detalhamento baixados em PDF.', 'График и таблица скачаны в PDF.', 'Diagramm & Details als PDF heruntergeladen.', '차트 및 데이터 세부 내역이 PDF로 다운로드되었습니다.'],
  'Unduh Grafik (PNG / PDF)': ['Download Chart (PNG / PDF)', '下载图表 (PNG / PDF)', 'Descargar Gráfico (PNG / PDF)', 'تنزيل الرسم البياني (PNG / PDF)', 'Télécharger le Graphique (PNG / PDF)', 'Baixar Gráfico (PNG / PDF)', 'Скачать график (PNG / PDF)', 'Diagramm herunterladen (PNG / PDF)', '차트 다운로드 (PNG / PDF)'],
  'Unduh': ['Download', '下载', 'Descargar', 'تنزيل', 'Télécharger', 'Baixar', 'Скачать', 'Herunterladen', '다운로드'],
  'Gambar PNG': ['PNG Image', 'PNG 图片', 'Imagen PNG', 'صورة PNG', 'Image PNG', 'Imagem PNG', 'Изображение PNG', 'PNG-Bild', 'PNG 이미지'],
  'Unduh grafik & rincian data PNG': ['Download chart & data breakdown PNG', '下载图表与数据明细 PNG', 'Descargar gráfico y desglose PNG', 'تنزيل الرسم وتفاصيل البيانات PNG', 'Télécharger graphique et détail PNG', 'Baixar gráfico e dados em PNG', 'Скачать график и таблицу в PNG', 'Diagramm & Details als PNG laden', '차트 및 데이터 내역 PNG 다운로드'],
  'Dokumen PDF': ['PDF Document', 'PDF 文档', 'Documento PDF', 'مستند PDF', 'Document PDF', 'Documento PDF', 'Документ PDF', 'PDF-Dokument', 'PDF 문서'],
  'Unduh grafik & rincian data PDF': ['Download chart & data breakdown PDF', '下载图表与数据明细 PDF', 'Descargar gráfico y desglose PDF', 'تنزيل الرسم وتفاصيل البيانات PDF', 'Télécharger graphique et détail PDF', 'Baixar gráfico e dados em PDF', 'Скачать график и таблицу в PDF', 'Diagramm & Details als PDF laden', '차트 및 데이터 내역 PDF 다운로드'],
  'Mengekspor Seluruh Grafik & Rincian Data': ['Exporting All Charts & Data Breakdown', '正在导出全部图表与数据明细', 'Exportando Todos los Gráficos y Datos', 'جارٍ تصدير جميع الرسوم والبيانات', 'Exportation de Tous les Graphiques', 'Exportando Todos os Gráficos e Dados', 'Экспорт всех графиков и таблиц', 'Exportiere alle Diagramme & Details', '모든 차트 및 데이터 내역 내보내는 중'],
  'Ekspor seluruh grafik data beserta rincian data ke dalam satu file PDF': ['Export all data charts and breakdowns into one PDF file', '将所有数据图表和明细导出为一个 PDF 文件', 'Exportar todos los gráficos y datos en un solo PDF', 'تصدير جميع الرسوم وتفاصيل البيانات في ملف PDF واحد', 'Exporter tous les graphiques et détails en un seul PDF', 'Exportar todos os gráficos e dados em um único PDF', 'Экспортировать все графики и таблицы в один PDF', 'Alle Diagramme & Details in eine PDF-Datei exportieren', '모든 데이터 차트와 세부 내역을 하나의 PDF 파일로 내보내기'],
  'Ekspor seluruh grafik dibatalkan.': ['Full chart export cancelled.', '已取消全部图表导出。', 'Exportación cancelada.', 'تم إلغاء تصدير الرسوم.', 'Exportation annulée.', 'Exportação cancelada.', 'Экспорт графиков отменён.', 'Export abgebrochen.', '전체 차트 내보내기가 취소되었습니다.'],
  'Data agregasi berhasil diekspor ke CSV.': ['Aggregated data exported to CSV.', '聚合数据已导出为 CSV。', 'Datos exportados a CSV.', 'تم تصدير البيانات إلى CSV.', 'Données exportées en CSV.', 'Dados exportados para CSV.', 'Данные экспортированы в CSV.', 'Daten als CSV exportiert.', '집계 데이터가 CSV로 내보내졌습니다.'],
  'Bookmark dihapus.': ['Bookmark removed.', '书签已移除。', 'Marcador eliminado.', 'تمت إزالة العلامة.', 'Favori supprimé.', 'Favorito removido.', 'Закладка удалена.', 'Lesezeichen entfernt.', '북마크가 삭제되었습니다.'],
});

// === KAMUS BATCH E: DETAIL FORM PENGATURAN, PROFIL PRIBADI & ISTILAH ANALITIK ===
Object.assign(ERP_I18N_ROWS, {
  // Settings sub-labels, table headers & buttons
  'Informasi resmi perusahaan untuk sidebar, laporan, dan kop dokumen.': ['Official company details for sidebar, reports, and letterheads.', '用于侧边栏、报表和文档抬头的企业官方信息。', 'Datos oficiales de la empresa para barra lateral, informes y membretes.', 'البيانات الرسمية للشركة للشريط الجانبي والتقارير وترويسات المستندات.', 'Informations officielles de l\'entreprise pour la barre latérale et les documents.', 'Dados oficiais da empresa para barra lateral, relatórios e cabeçalhos.', 'Официальные данные компании для меню, отчётов и бланков.', 'Offizielle Unternehmensdaten für Seitenleiste, Berichte & Briefköpfe.', '사이드바, 보고서 및 문서 헤더에 표시되는 공식 회사 정보입니다.'],
  'Perubahan nama & logo langsung diperbarui di sidebar.': ['Name & logo changes update immediately in the sidebar.', '名称和标志更改将立即同步到侧边栏。', 'Los cambios de nombre y logotipo se actualizan al instante.', 'يتم تحديث الاسم والشعار فوراً في الشريط الجانبي.', 'Le nom et le logo sont mis à jour immédiatement.', 'Alterações de nome e logo são atualizadas na hora.', 'Изменения названия и логотипа сразу отображаются в меню.', 'Name & Logo werden sofort in der Seitenleiste aktualisiert.', '이름과 로고 변경사항은 사이드바에 즉시 반영됩니다.'],
  'Format PNG/JPG/SVG, maks. 1 MB. Akan langsung tampil di sidebar & template cetak.': ['PNG/JPG/SVG format, max 1 MB. Displays immediately in sidebar & print templates.', 'PNG/JPG/SVG 格式，最大 1 MB。将立即显示在侧边栏和打印模板中。', 'Formato PNG/JPG/SVG, máx. 1 MB. Se muestra en barra lateral y PDF.', 'صيغة PNG/JPG/SVG بحد أقصى 1 ميجا. يظهر فوراً في الشريط الجانبي والطباعة.', 'Format PNG/JPG/SVG, max 1 Mo. Affiché dans le menu et les PDF.', 'Formato PNG/JPG/SVG, máx. 1 MB. Exibido na barra lateral e PDF.', 'Формат PNG/JPG/SVG, до 1 МБ. Отображается в меню и шаблонах.', 'PNG/JPG/SVG, max. 1 MB. Sofort in Seitenleiste & Druckvorlagen sichtbar.', 'PNG/JPG/SVG 형식, 최대 1MB. 사이드바 및 인쇄 템플릿에 즉시 표시됩니다.'],
  'Unit operasional yang digunakan di modul Karyawan, Inventaris, Penjualan, dan Proyek.': ['Operational units used across Employees, Inventory, Sales, and Projects.', '用于员工、库存、销售和项目模块的运营单位。', 'Unidades operativas usadas en Empleados, Inventario, Ventas y Proyectos.', 'الوحدات التشغيلية المستخدمة في الموظفين والمخزون والمبيعات والمشاريع.', 'Unités opérationnelles utilisées dans Employés, Stock, Ventes et Projets.', 'Unidades operacionais usadas em Funcionários, Estoque, Vendas e Projetos.', 'Подразделения, используемые в модулях Кадры, Склад, Продажи и Проекты.', 'Betriebseinheiten für Mitarbeiter, Lager, Vertrieb und Projekte.', '직원, 재고, 영업 및 프로젝트 모듈에서 사용하는 운영 단위입니다.'],
  'Aktifkan jika grup perusahaan mengelola lebih dari satu entitas legal/NPWP dalam satu ERP.': ['Enable if your group manages multiple legal entities/Tax IDs in one ERP.', '若集团在一个 ERP 中管理多个法人实体/税号，请启用此项。', 'Actívalo si gestionas varias entidades legales en un solo ERP.', 'فعّل هذا الخيار إذا كانت مجموعتك تدير أكثر من كيان قانوني في نفس النظام.', 'Activez si votre groupe gère plusieurs entités légales dans cet ERP.', 'Ative se o grupo gerencia múltiplas entidades legais no mesmo ERP.', 'Включите, если группа управляет несколькими юрлицами в одной ERP.', 'Aktivieren, wenn mehrere Rechtseinheiten im selben ERP verwaltet werden.', '하나의 ERP에서 여러 법인/사업자를 관리하는 경우 활성화하세요.'],
  'Belum ada entitas tambahan terdaftar.': ['No additional entities registered yet.', '尚未注册其他实体。', 'Aún no hay entidades adicionales.', 'لا توجد كيانات إضافية مسجلة بعد.', 'Aucune entité supplémentaire enregistrée.', 'Nenhuma entidade adicional cadastrada.', 'Дополнительные юрлица не зарегистрированы.', 'Noch keine weiteren Einheiten registriert.', '등록된 추가 법인이 없습니다.'],
  'Mata uang utama, daftar kurs asing, bahasa, zona waktu, format angka, dan periode tahun buku.': ['Base currency, foreign exchange rates, language, time zone, number format, and fiscal year.', '主货币、外币汇率表、语言、时区、数字格式与财年周期。', 'Moneda principal, tasas de cambio, idioma, zona horaria y año fiscal.', 'العملة الأساسية وأسعار الصرف واللغة والمنطقة الزمنية والسنة المالية.', 'Devise principale, taux de change, langue, fuseau horaire et exercice.', 'Moeda principal, taxas de câmbio, idioma, fuso horário e ano fiscal.', 'Основная валюта, курсы, язык, часовой пояс и финансовый год.', 'Basiswährung, Wechselkurse, Sprache, Zeitzone & Geschäftsjahr.', '기준 통화, 외화 환율, 언어, 시간대, 숫자 형식 및 회계연도를 설정합니다.'],
  'Berlaku untuk format laporan, pajak, dan transaksi multi-mata uang.': ['Applies to report formats, taxes, and multi-currency transactions.', '适用于报表格式、税务及多币种交易。', 'Aplica a informes, impuestos y transacciones multidivisa.', 'ينطبق على تنسيق التقارير والضرائب والمعاملات متعددة العملات.', 'S\'applique aux rapports, taxes et transactions multi-devises.', 'Aplica-se a relatórios, impostos e transações multimoeda.', 'Применяется к отчётам, налогам и мультивалютным операциям.', 'Gilt für Berichte, Steuern und Fremdwährungstransaktionen.', '보고서 형식, 세금 및 다중 통화 거래에 적용됩니다.'],
  'Kelola akun pengguna, matriks izin granular (RBAC) per modul aktif, serta kebijakan keamanan sistem.': ['Manage user accounts, granular RBAC permissions per module, and security policies.', '管理用户账户、各活跃模块的细粒度 RBAC 权限矩阵及系统安全策略。', 'Gestiona usuarios, matriz de permisos RBAC y políticas de seguridad.', 'إدارة حسابات المستخدمين ومصفوفة الصلاحيات وسياسات الأمان.', 'Gérez les comptes, la matrice RBAC et les politiques de sécurité.', 'Gerencie usuários, matriz de permissões RBAC e políticas de segurança.', 'Управление пользователями, матрицей прав RBAC и политиками безопасности.', 'Verwalten Sie Konten, RBAC-Rechte und Sicherheitsrichtlinien.', '사용자 계정, 모듈별 세분화된 RBAC 권한 매트릭스 및 보안 정책을 관리합니다.'],
  'Tambah, ubah peran, nonaktifkan akun, atau kirim tautan reset kata sandi.': ['Add, change roles, deactivate accounts, or send password reset links.', '添加、修改角色、停用账户或发送密码重置链接。', 'Agrega, cambia roles, desactiva cuentas o envía enlaces de restablecimiento.', 'إضافة أو تعديل الأدوار أو تعطيل الحسابات أو إرسال رابط إعادة تعيين كلمة المرور.', 'Ajoutez, changez de rôle, désactivez ou réinitialisez le mot de passe.', 'Adicione, altere cargos, desative contas ou envie redefinição de senha.', 'Добавление, смена ролей, деактивация и сброс паролей.', 'Konten hinzufügen, Rollen ändern, deaktivieren oder Passwort zurücksetzen.', '계정 추가, 역할 변경, 비활성화 또는 비밀번호 재설정 링크를 전송합니다.'],
  'Atur izin granular (View, Create, Edit, Delete, Approve) untuk setiap modul yang aktif.': ['Configure granular permissions (View, Create, Edit, Delete, Approve) per active module.', '为每个活跃模块设置细粒度权限（查看、创建、编辑、删除、审批）。', 'Configura permisos granulares (Ver, Crear, Editar, Eliminar, Aprobar).', 'ضبط الصلاحيات الدقيقة (عرض، إنشاء، تعديل، حذف، موافقة) لكل وحدة نشطة.', 'Définissez les droits (Voir, Créer, Modifier, Supprimer, Approuver) par module.', 'Defina permissões (Ver, Criar, Editar, Excluir, Aprovar) por módulo.', 'Настройте права (Просмотр, Создание, Правка, Удаление, Согласование).', 'Definieren Sie feingranulare Rechte pro aktivem Modul.', '각 활성 모듈에 대한 세부 권한(조회, 생성, 수정, 삭제, 승인)을 설정합니다.'],
  'Kebijakan kata sandi, 2FA, timeout sesi otomatis, pembatasan IP, dan integrasi SSO.': ['Password policies, 2FA, automatic session timeout, IP restriction, and SSO integration.', '密码策略、2FA、自动会话超时、IP 限制与 SSO 集成。', 'Políticas de contraseña, 2FA, tiempo de sesión, restricción IP y SSO.', 'سياسات كلمة المرور و2FA ومهلة الجلسة وتقييد IP وتكامل SSO.', 'Politiques de mot de passe, 2FA, expiration de session, IP et SSO.', 'Políticas de senha, 2FA, tempo limite de sessão, restrição de IP e SSO.', 'Политика паролей, 2FA, таймаут сессий, IP-фильтр и SSO.', 'Passwortrichtlinien, 2FA, Sitzungs-Timeout, IP-Schutz & SSO.', '비밀번호 정책, 2FA, 자동 세션 만료, IP 제한 및 SSO 연동을 설정합니다.'],
  'Sesuaikan aturan bisnis untuk modul-modul yang sedang aktif di ERP Anda.': ['Customize business rules for the active modules in your ERP.', '为您当前启用的 ERP 模块自定义业务规则。', 'Personaliza las reglas de negocio de los módulos activos.', 'خصص قواعد العمل للوحدات النشطة حالياً في نظام ERP.', 'Personnalisez les règles métier des modules actifs.', 'Personalize as regras de negócio dos módulos ativos.', 'Настройте бизнес-правила для активных модулей ERP.', 'Passen Sie Geschäftsregeln für aktive ERP-Module an.', '활성화된 ERP 모듈의 비즈니스 규칙을 맞춤 설정합니다.'],
  'Pola penomoran otomatis dengan pratinjau langsung, tata letak cetak/PDF, serta template pesan dinamis.': ['Auto-numbering sequences with live preview, print/PDF layouts, and dynamic templates.', '带实时预览的自动编号规则、打印/PDF 布局及动态消息模板。', 'Secuencias automáticas con vista previa, diseño PDF y plantillas de mensajes.', 'ترقيم تلقائي مع معاينة فورية وتخطيط PDF وقوالب رسائل ديناميكية.', 'Numérotation auto avec aperçu, mise en page PDF et modèles dynamiques.', 'Numeração automática com prévia, layout PDF e modelos dinâmicos.', 'Автонумерация с предпросмотром, шаблоны PDF и динамических писем.', 'Automatische Nummernkreise, PDF-Layouts und dynamische Vorlagen.', '실시간 미리보기가 지원되는 자동 번호, PDF 레이아웃 및 동적 메시지 템플릿을 설정합니다.'],
  'Aturan approval berjenjang, saluran notifikasi dalam aplikasi/email, dan tugas terjadwal otomatis.': ['Tiered approval rules, in-app/email notification channels, and automated scheduled jobs.', '多级审批规则、应用内/邮件通知渠道与自动定时任务。', 'Reglas de aprobación escalonada, canales de notificación y tareas programadas.', 'قواعد الموافقة المتدرجة وقنوات الإشعارات والمهام المجدولة تلقائياً.', 'Règles d\'approbation, canaux de notification et tâches planifiées.', 'Regras de aprovação, canais de notificação e tarefas agendadas.', 'Правила согласования, каналы уведомлений и расписание задач.', 'Genehmigungsregeln, Benachrichtigungskanäle & geplante Aufgaben.', '다단계 승인 규칙, 앱/이메일 알림 채널 및 자동 예약 작업을 설정합니다.'],
  'Kelola API key, webhook, konektor pihak ketiga, bulk import CSV, ekspor data, serta cadangan database.': ['Manage API keys, webhooks, third-party connectors, bulk CSV import, export, and backups.', '管理 API 密钥、Webhook、第三方连接器、CSV 批量导入、数据导出与备份。', 'Gestiona claves API, webhooks, conectores, importación CSV y respaldos.', 'إدارة مفاتيح API وWebhooks والموصلات والاستيراد والتصدير والنسخ الاحتياطي.', 'Gérez clés API, webhooks, connecteurs, import CSV, export et sauvegardes.', 'Gerencie chaves API, webhooks, conectores, importação CSV e backups.', 'Управление API-ключами, вебхуками, интеграциями, импортом CSV и бэкапами.', 'Verwalten Sie API-Keys, Webhooks, Konnektoren, CSV-Import & Backups.', 'API 키, 웹훅, 서드파티 커넥터, CSV 대량 가져오기, 내보내기 및 백업을 관리합니다.'],
  'Audit trail aktivitas pengguna, status sinkronisasi antar-modul Supabase, aktivasi modul, dan kuota lisensi.': ['User activity audit trail, Supabase module sync status, module toggles, and license quota.', '用户活动审计追踪、Supabase 模块同步状态、模块开关与许可配额。', 'Auditoría de actividad, estado de sincronización, módulos y licencias.', 'سجل نشاط المستخدمين وحالة مزامنة الوحدات وتفعيل الوحدات وحصص الترخيص.', 'Journal d\'audit, état de synchro Supabase, modules et quotas.', 'Auditoria de atividades, sincronização Supabase, módulos e licenças.', 'Журнал аудита, синхронизация модулей Supabase, активация и квоты.', 'Audit-Log, Supabase-Sync-Status, Modulverwaltung & Lizenzkontingent.', '사용자 활동 감사 로그, Supabase 모듈 동기화 상태, 모듈 활성화 및 라이선스를 관리합니다.'],
  'Nama & Kota': ['Name & City', '名称与城市', 'Nombre y Ciudad', 'الاسم والمدينة', 'Nom et Ville', 'Nome e Cidade', 'Название и город', 'Name & Stadt', '이름 및 도시'],
  'Jenis': ['Type', '类型', 'Tipo', 'النوع', 'Type', 'Tipo', 'Тип', 'Typ', '유형'],
  'Kode': ['Code', '代码', 'Código', 'الرمز', 'Code', 'Código', 'Код', 'Code', '코드'],
  'Mata Uang': ['Currency', '货币', 'Moneda', 'العملة', 'Devise', 'Moeda', 'Валюта', 'Währung', '통화'],
  'Nama Mata Uang': ['Currency Name', '货币名称', 'Nombre de Moneda', 'اسم العملة', 'Nom de la Devise', 'Nome da Moeda', 'Название валюты', 'Währungsname', '통화명'],
  'Kode (ISO)': ['ISO Code', 'ISO 代码', 'Código ISO', 'رمز ISO', 'Code ISO', 'Código ISO', 'Код ISO', 'ISO-Code', 'ISO 코드'],
  'Peran Bawaan (Full Access)': ['Default Role (Full Access)', '默认角色（全部权限）', 'Rol Predeterminado (Acceso Total)', 'الدور الافتراضي (صلاحية كاملة)', 'Rôle par Défaut (Accès Complet)', 'Cargo Padrão (Acesso Total)', 'Базовая роль (Полный доступ)', 'Standardrolle (Vollzugriff)', '기본 역할 (전체 권한)'],
  'Panjang Min. Kata Sandi': ['Min. Password Length', '密码最小长度', 'Longitud Mín. Contraseña', 'الحد الأدنى لطول كلمة المرور', 'Longueur Min. Mot de Passe', 'Tamanho Mín. da Senha', 'Мин. длина пароля', 'Min. Passwortlänge', '최소 비밀번호 길이'],
  'Masa Berlaku Sandi (Hari)': ['Password Expiry (Days)', '密码有效期（天）', 'Caducidad de Contraseña (Días)', 'صلاحية كلمة المرور (أيام)', 'Expiration du Mot de Passe (Jours)', 'Validade da Senha (Dias)', 'Срок действия пароля (дни)', 'Passwortablauf (Tage)', '비밀번호 만료 기간 (일)'],
  'Batas Waktu Sesi Otomatis (Menit)': ['Auto Session Timeout (Minutes)', '自动会话超时（分钟）', 'Tiempo Límite de Sesión (Min)', 'مهلة الجلسة التلقائية (دقائق)', 'Délai d\'Expiration Session (Min)', 'Tempo Limite de Sessão (Min)', 'Таймаут сессии (мин)', 'Sitzungs-Timeout (Minuten)', '자동 세션 만료 (분)'],
  'Kompleksitas Kata Sandi (Huruf Besar & Angka)': ['Password Complexity (Uppercase & Numbers)', '密码复杂度（大写字母与数字）', 'Complejidad de Contraseña', 'تعقيد كلمة المرور (أحرف كبيرة وأرقام)', 'Complexité du Mot de Passe', 'Complexidade da Senha', 'Сложность пароля (заглавные и цифры)', 'Passwortkomplexität', '비밀번호 복잡성 (대문자 및 숫자)'],
  'Pemetaan Chart of Accounts (COA)': ['Chart of Accounts (COA) Mapping', '会计科目表 (COA) 映射', 'Plan de Cuentas (COA)', 'مخطط الحسابات (COA)', 'Plan Comptable (COA)', 'Plano de Contas (COA)', 'План счетов (COA)', 'Kontenplan (COA)', '계정과목표 (COA) 매핑'],
  'Tarif PPN Default (%)': ['Default VAT Rate (%)', '默认增值税率 (%)', 'Tasa de IVA Predeterminada (%)', 'نسبة ضريبة القيمة المضافة (%)', 'Taux de TVA par Défaut (%)', 'Alíquota Padrão de Imposto (%)', 'Ставка НДС по умолч. (%)', 'Standard-MwSt.-Satz (%)', '기본 부가세율 (%)'],
  'Metode Penyusutan Aset': ['Asset Depreciation Method', '资产折旧方法', 'Método de Depreciación', 'طريقة إهلاك الأصول', 'Méthode d\'Amortissement', 'Método de Depreciação', 'Метод амортизации', 'Abschreibungsmethode', '자산 감가상각 방법'],
  'Penguncian Tutup Buku (Period Closing)': ['Period Closing Lock', '关账锁定', 'Cierre de Período', 'قفل إغلاق الفترة المحاسبية', 'Clôture de Période', 'Fechamento de Período', 'Закрытие периода', 'Periodenabschluss-Sperre', '회계 기간 마감 잠금'],
  'Daftar Harga (Pricelist Tier)': ['Pricelist Tiers', '价格表层级', 'Lista de Precios', 'قوائم الأسعار', 'Grille Tarifaire', 'Tabela de Preços', 'Прайс-листы', 'Preislisten-Stufen', '가격표 등급'],
  'Lokasi & Rak Penyimpanan': ['Storage Locations & Racks', '库位与货架', 'Ubicaciones y Estanterías', 'مواقع وأرفف التخزين', 'Emplacements et Rayons', 'Locais e Prateleiras', 'Места хранения и стеллажи', 'Lagerplätze & Regale', '보관 위치 및 선반'],
  'Metode Penilaian Stok': ['Inventory Valuation Method', '库存计价方法', 'Método de Valoración', 'طريقة تقييم المخزون', 'Méthode de Valorisation', 'Método de Avaliação de Estoque', 'Метод оценки запасов', 'Lagerbewertungsmethode', '재고 평가 방법'],
  'Dokumen': ['Document', '文档', 'Documento', 'المستند', 'Document', 'Documento', 'Документ', 'Dokument', '문서'],
  'Awalan': ['Prefix', '前缀', 'Prefijo', 'البادئة', 'Préfixe', 'Prefixo', 'Префикс', 'Präfix', '접두사'],
  'Pemisah': ['Separator', '分隔符', 'Separador', 'الفاصل', 'Séparateur', 'Separador', 'Разделитель', 'Trennzeichen', '구분자'],
  'Digit': ['Digits', '位数', 'Dígitos', 'الأرقام', 'Chiffres', 'Dígitos', 'Цифры', 'Stellen', '자릿수'],
  'No. Berikutnya': ['Next No.', '下一编号', 'Siguiente N.º', 'الرقم التالي', 'N° Suivant', 'Próx. N.º', 'След. номер', 'Nächste Nr.', '다음 번호'],
  'Live Preview': ['Live Preview', '实时预览', 'Vista Previa', 'معاينة مباشرة', 'Aperçu en Direct', 'Prévia ao Vivo', 'Предпросмотр', 'Live-Vorschau', '실시간 미리보기'],
  'Kop Surat / Header': ['Letterhead / Header', '信头 / 页眉', 'Membrete / Encabezado', 'الترويسة', 'En-tête', 'Cabeçalho', 'Бланк / Заголовок', 'Briefkopf / Kopfzeile', '문서 헤더'],
  'Tata Letak Dokumen': ['Document Layout', '文档布局', 'Diseño de Documento', 'تخطيط المستند', 'Mise en Page', 'Layout do Documento', 'Макет документа', 'Dokumentlayout', '문서 레이아웃'],
  'Tampilkan Logo': ['Show Logo', '显示标志', 'Mostrar Logotipo', 'إظهار الشعار', 'Afficher le Logo', 'Exibir Logo', 'Показать логотип', 'Logo anzeigen', '로고 표시'],
  'Catatan Syarat & Ketentuan': ['Terms & Conditions', '条款与条件', 'Términos y Condiciones', 'الشروط والأحكام', 'Conditions Générales', 'Termos e Condições', 'Условия и положения', 'AGB / Bedingungen', '이용 약관 및 조건'],
  'Jenis Dokumen': ['Document Type', '文档类型', 'Tipo de Documento', 'نوع المستند', 'Type de Document', 'Tipo de Documento', 'Тип документа', 'Dokumenttyp', '문서 유형'],
  'Rentang Nominal': ['Amount Range', '金额范围', 'Rango de Monto', 'نطاق المبلغ', 'Plage de Montant', 'Faixa de Valor', 'Диапазон сумм', 'Betragsbereich', '금액 범위'],
  'Approver': ['Approver', '审批人', 'Aprobador', 'المعتمد', 'Approbateur', 'Aprovador', 'Утверждающий', 'Genehmiger', '승인자'],
  'Tambah Aturan': ['Add Rule', '添加规则', 'Agregar Regla', 'إضافة قاعدة', 'Ajouter une Règle', 'Adicionar Regra', 'Добавить правило', 'Regel hinzufügen', '규칙 추가'],
  'Jenis Peringatan': ['Alert Type', '告警类型', 'Tipo de Alerta', 'نوع التنبيه', 'Type d\'Alerte', 'Tipo de Alerta', 'Тип оповещения', 'Warnungstyp', '알림 유형'],
  'Nama Tugas': ['Job Name', '任务名称', 'Nombre de Tarea', 'اسم المهمة', 'Nom de Tâche', 'Nome da Tarefa', 'Название задачи', 'Aufgabenname', '작업명'],
  'Frekuensi': ['Frequency', '频率', 'Frecuencia', 'التكرار', 'Fréquence', 'Frequência', 'Периодичность', 'Häufigkeit', '주기'],
  'Terakhir Jalan': ['Last Run', '上次运行', 'Última Ejecución', 'آخر تشغيل', 'Dernière Exécution', 'Última Execução', 'Последний запуск', 'Letzter Lauf', '최근 실행'],
  'Buat API Key': ['Create API Key', '创建 API 密钥', 'Crear Clave API', 'إنشاء مفتاح API', 'Créer une Clé API', 'Criar Chave API', 'Создать API-ключ', 'API-Key erstellen', 'API 키 생성'],
  'Tambah Webhook': ['Add Webhook', '添加 Webhook', 'Agregar Webhook', 'إضافة Webhook', 'Ajouter un Webhook', 'Adicionar Webhook', 'Добавить вебхук', 'Webhook hinzufügen', '웹훅 추가'],
  'Nama Kunci': ['Key Name', '密钥名称', 'Nombre de Clave', 'اسم المفتاح', 'Nom de la Clé', 'Nome da Chave', 'Имя ключа', 'Schlüsselname', '키 이름'],
  'Token API': ['API Token', 'API 令牌', 'Token API', 'رمز API', 'Jeton API', 'Token API', 'API-токен', 'API-Token', 'API 토큰'],
  'Dibuat': ['Created', '创建时间', 'Creado', 'تاريخ الإنشاء', 'Créé', 'Criado', 'Создано', 'Erstellt', '생성일'],
  'Impor Massal (CSV / Excel Export)': ['Bulk Import (CSV / Excel)', '批量导入 (CSV / Excel)', 'Importación Masiva (CSV)', 'الاستيراد الجماعي (CSV)', 'Import en Masse (CSV)', 'Importação em Massa (CSV)', 'Массовый импорт (CSV)', 'Massenimport (CSV)', '대량 가져오기 (CSV)'],
  'Ekspor Data Langsung': ['Direct Data Export', '直接数据导出', 'Exportar Datos', 'تصدير البيانات مباشرة', 'Export Direct de Données', 'Exportar Dados', 'Прямой экспорт данных', 'Direkter Datenexport', '직접 데이터 내보내기'],
  'Unggah ke Supabase': ['Upload to Supabase', '上传至 Supabase', 'Subir a Supabase', 'رفع إلى Supabase', 'Téléverser vers Supabase', 'Enviar ao Supabase', 'Загрузить в Supabase', 'Zu Supabase hochladen', 'Supabase에 업로드'],
  'Pilih File CSV': ['Choose CSV File', '选择 CSV 文件', 'Elegir Archivo CSV', 'اختر ملف CSV', 'Choisir Fichier CSV', 'Escolher Arquivo CSV', 'Выбрать CSV-файл', 'CSV-Datei wählen', 'CSV 파일 선택'],
  'Pilih Sumber Data': ['Select Data Source', '选择数据源', 'Seleccionar Fuente', 'اختر مصدر البيانات', 'Sélectionner la Source', 'Selecionar Fonte', 'Выберите источник', 'Datenquelle wählen', '데이터 소스 선택'],
  'Format Unduhan': ['Download Format', '下载格式', 'Formato de Descarga', 'صيغة التنزيل', 'Format de Téléchargement', 'Formato de Download', 'Формат скачивания', 'Download-Format', '다운로드 형식'],
  'Jadwal Backup Otomatis': ['Automated Backup Schedule', '自动备份计划', 'Horario de Respaldo', 'جدول النسخ الاحتياطي', 'Planification Sauvegarde', 'Agenda de Backup', 'Расписание резервного копирования', 'Autom. Backup-Plan', '자동 백업 일정'],
  'Cadangan Terjadwal Aktif': ['Scheduled Backup Active', '已启用定时备份', 'Respaldo Programado Activo', 'النسخ المجدول نشط', 'Sauvegarde Planifiée Active', 'Backup Agendado Ativo', 'Плановый бэкап активен', 'Geplantes Backup aktiv', '예약 백업 활성화됨'],
  'Retensi Data Transaksi (Tahun)': ['Transaction Retention (Years)', '交易数据保留（年）', 'Retención de Transacciones (Años)', 'الاحتفاظ بالمعاملات (سنوات)', 'Rétention Transactions (Ans)', 'Retenção de Transações (Anos)', 'Хранение транзакций (лет)', 'Aufbewahrung Transaktionen (Jahre)', '거래 데이터 보관 기간 (년)'],
  'Retensi Audit Log (Hari)': ['Audit Log Retention (Days)', '审计日志保留（天）', 'Retención de Auditoría (Días)', 'الاحتفاظ بسجل التدقيق (أيام)', 'Rétention Audit (Jours)', 'Retenção de Auditoria (Dias)', 'Хранение аудита (дней)', 'Aufbewahrung Audit-Log (Tage)', '감사 로그 보관 기간 (일)'],
  'Toggle Modul Aktif di Sidebar': ['Toggle Active Sidebar Modules', '侧边栏活跃模块开关', 'Activar Módulos en Barra Lateral', 'تفعيل وحدات الشريط الجانبي', 'Modules Actifs du Menu', 'Módulos Ativos na Barra Lateral', 'Активные модули в меню', 'Aktive Module in Seitenleiste', '사이드바 활성 모듈 전환'],
  'Tabel Supabase': ['Supabase Table', 'Supabase 数据表', 'Tabla Supabase', 'جدول Supabase', 'Table Supabase', 'Tabela Supabase', 'Таблица Supabase', 'Supabase-Tabelle', 'Supabase 테이블'],
  'Jumlah Baris': ['Row Count', '行数', 'Filas', 'عدد الصفوف', 'Nombre de Lignes', 'Qtd. de Linhas', 'Строк', 'Zeilen', '행 수'],
  'Latensi': ['Latency', '延迟', 'Latencia', 'زمن الاستجابة', 'Latence', 'Latência', 'Задержка', 'Latenz', '지연 시간'],
  'Modul Aktif': ['Active Modules', '活跃模块', 'Módulos Activos', 'الوحدات النشطة', 'Modules Actifs', 'Módulos Ativos', 'Активные модули', 'Aktive Module', '활성 모듈'],
  'Tidak ada catatan audit yang cocok.': ['No matching audit records.', '没有匹配的审计记录。', 'No hay registros de auditoría.', 'لا توجد سجلات تدقيق مطابقة.', 'Aucun journal d\'audit correspondant.', 'Nenhum registro de auditoria.', 'Подходящих записей аудита нет.', 'Keine passenden Audit-Einträge.', '일치하는 감사 기록이 없습니다.'],
  'Tambah Rak': ['Add Rack', '添加货架', 'Agregar Estante', 'إضافة رف', 'Ajouter un Rayon', 'Adicionar Prateleira', 'Добавить стеллаж', 'Regal hinzufügen', '선반 추가'],
  'Kode Rak': ['Rack Code', '货架编号', 'Código Estante', 'رمز الرف', 'Code Rayon', 'Código Prateleira', 'Код стеллажа', 'Regalcode', '선반 코드'],
  'Zona': ['Zone', '区域', 'Zona', 'المنطقة', 'Zone', 'Zona', 'Зона', 'Zone', '구역'],
  'Kapasitas': ['Capacity', '容量', 'Capacidad', 'السعة', 'Capacité', 'Capacidade', 'Вместимость', 'Kapazität', '수용량'],

  // Common unit & compositional nouns (used by recursive erpT rules for Analytics & forms!)
  'Hari': ['Days', '天', 'Días', 'أيام', 'Jours', 'Dias', 'Дни', 'Tage', '일'],
  'Jam': ['Hours', '小时', 'Horas', 'ساعات', 'Heures', 'Horas', 'Часы', 'Stunden', '시간'],
  'Menit': ['Minutes', '分钟', 'Minutos', 'دقائق', 'Minutes', 'Minutos', 'Минуты', 'Minuten', '분'],
  'Tahun': ['Years', '年', 'Años', 'سنوات', 'Ans', 'Anos', 'Лет', 'Jahre', '년'],
  'Unit': ['Units', '件', 'Unidades', 'وحدات', 'Unités', 'Unidades', 'Шт.', 'Einheiten', '단위'],
  'Agenda Kalender': ['Calendar Events', '日历日程', 'Eventos de Calendario', 'فعاليات التقويم', 'Événements Calendrier', 'Eventos do Calendário', 'События календаря', 'Kalendertermine', '캘린더 일정'],
  'Agenda Kustom': ['Custom Events', '自定义日程', 'Eventos Personalizados', 'فعاليات مخصصة', 'Événements Perso', 'Eventos Personalizados', 'Пользовательские события', 'Eigene Termine', '사용자 일정'],
  'Arus Kas Inflow vs Outflow': ['Cash Flow Inflow vs Outflow', '现金流入与流出对比', 'Flujo de Caja Entrada vs Salida', 'التدفق النقدي الداخل مقابل الخارج', 'Flux de Trésorerie Entrées vs Sorties', 'Fluxo de Caixa Entrada vs Saída', 'Приток и отток денежных средств', 'Cashflow Zufluss vs. Abfluss', '현금 유입 대비 유출'],
  'Beban Tugas': ['Task Workload', '任务负荷', 'Carga de Tareas', 'عبء المهام', 'Charge de Travail', 'Carga de Tarefas', 'Нагрузка по задачам', 'Aufgabenlast', '작업 부하'],
  'Volume Penjualan': ['Sales Volume', '销售额', 'Volumen de Ventas', 'حجم المبيعات', 'Volume des Ventes', 'Volume de Vendas', 'Объём продаж', 'Umsatzvolumen', '매출 규모'],
  'Volume Pesan': ['Message Volume', '消息量', 'Volumen de Mensajes', 'حجم الرسائل', 'Volume de Messages', 'Volume de Mensagens', 'Объём сообщений', 'Nachrichtenvolumen', '메시지 수'],
  'Nilai Pipeline': ['Pipeline Value', '商机金额', 'Valor de Embudo', 'قيمة المسار البيعي', 'Valeur Pipeline', 'Valor do Funil', 'Сумма воронки', 'Pipeline-Wert', '파이프라인 금액'],
  'Nilai PO': ['PO Value', '采购单金额', 'Valor de OC', 'قيمة أوامر الشراء', 'Valeur BC', 'Valor de PC', 'Сумма закупок', 'Bestellwert', 'PO 금액'],
  'Nilai Stok': ['Stock Value', '库存价值', 'Valor de Stock', 'قيمة المخزون', 'Valeur Stock', 'Valor de Estoque', 'Стоимость остатков', 'Lagerwert', '재고 금액'],
  'Nilai Invoice H2': ['H2 Invoice Value', '下半年开票额', 'Valor Factura H2', 'قيمة فواتير النصف الثاني', 'Facturation S2', 'Valor Faturado S2', 'Счета за 2-е полугодие', 'H2-Rechnungswert', '하반기 청구액'],
  'Penggajian Net': ['Net Payroll', '实发薪资', 'Nómina Neta', 'صافي الرواتب', 'Paie Nette', 'Folha Líquida', 'Чистая зарплата', 'Nettolöhne', '순 급여'],
  'Nominal Transaksi': ['Transaction Amount', '交易金额', 'Monto de Transacción', 'مبلغ المعاملة', 'Montant Transaction', 'Valor da Transação', 'Сумма операций', 'Transaktionsbetrag', '거래 금액'],
  'Sebaran Karyawan': ['Employee Distribution', '员工分布', 'Distribución de Empleados', 'توزيع الموظفين', 'Répartition Employés', 'Distribuição de Funcionários', 'Распределение сотрудников', 'Mitarbeiterverteilung', '직원 분포'],
  'Status Karyawan Aktif vs Nonaktif': ['Active vs Inactive Employees', '在职与离职员工状态', 'Empleados Activos vs Inactivos', 'الموظفون النشطون مقابل غير النشطين', 'Employés Actifs vs Inactifs', 'Funcionários Ativos vs Inativos', 'Активные и неактивные сотрудники', 'Aktive vs. inaktive Mitarbeiter', '재직 vs 비활성 직원'],
  'Kepatuhan SLA (Met vs Breached)': ['SLA Compliance (Met vs Breached)', 'SLA 达标与违约对比', 'Cumplimiento SLA (Cumplido vs Incumplido)', 'الالتزام بـ SLA (مطابق مقابل مخالف)', 'Respect SLA (Respecté vs Dépassé)', 'Conformidade SLA (Atendido vs Violado)', 'Соблюдение SLA (В срок vs Нарушено)', 'SLA-Erfüllung (Erfüllt vs. Verletzt)', 'SLA 준수 (준수 vs 위반)'],
  'Sumber Rekrutmen (Source)': ['Hiring Source', '招聘来源渠道', 'Fuente de Reclutamiento', 'مصادر التوظيف', 'Sources de Recrutement', 'Fontes de Recrutamento', 'Источники найма', 'Recruiting-Quellen', '채용 출처'],
  'Pipeline Kandidat': ['Candidate Pipeline', '候选人管道', 'Embudo de Candidatos', 'مسار المرشحين', 'Pipeline Candidats', 'Funil de Candidatos', 'Воронка кандидатов', 'Bewerber-Pipeline', '후보자 파이프라인'],
  'Total Log Kehadiran': ['Total Attendance Logs', '总考勤记录', 'Total Registros de Asistencia', 'إجمالي سجلات الحضور', 'Total Journaux de Présence', 'Total de Registros de Frequência', 'Всего отметок явки', 'Gesamte Anwesenheitslogs', '총 근태 기록'],
  'Total Tagihan': ['Total Billed', '开票总额', 'Total Facturado', 'إجمالي الفواتير', 'Total Facturé', 'Total Faturado', 'Всего выставлено', 'Gesamtabrechnung', '총 청구액'],
  'Bulan': ['Month', '月份', 'Mes', 'الشهر', 'Mois', 'Mês', 'Месяц', 'Monat', '월'],
  'Kategori Barang': ['Item Category', '商品类别', 'Categoría de Artículo', 'فئة الصنف', 'Catégorie d\'Article', 'Categoria de Item', 'Категория товара', 'Artikelkategorie', '품목 카테고리'],
  'Kategori Masalah': ['Issue Category', '问题类别', 'Categoría de Problema', 'فئة المشكلة', 'Catégorie de Problème', 'Categoria de Problema', 'Категория проблемы', 'Problemkategorie', '문제 카테고리'],
  'Channel Masuk': ['Inbound Channel', '接入渠道', 'Canal de Entrada', 'قناة الاستلام', 'Canal d\'Entrée', 'Canal de Entrada', 'Входящий канал', 'Eingangskanal', '유입 채널'],
  'Regulasi': ['Regulation', '法规', 'Regulación', 'اللوائح', 'Réglementation', 'Regulamento', 'Регламент', 'Vorschrift', '규제'],
  'Level Residual': ['Residual Level', '残余等级', 'Nivel Residual', 'المستوى المتبقي', 'Niveau Résiduel', 'Nível Residual', 'Остаточный уровень', 'Restrisikostufe', '잔여 등급'],
  'Status Kehadiran': ['Attendance Status', '考勤状态', 'Estado de Asistencia', 'حالة الحضور', 'Statut de Présence', 'Status de Frequência', 'Статус посещаемости', 'Anwesenheitsstatus', '근태 상태'],
  'Status Kandidat': ['Candidate Status', '候选人状态', 'Estado del Candidato', 'حالة المرشح', 'Statut Candidat', 'Status do Candidato', 'Статус кандидата', 'Bewerberstatus', '후보자 상태'],
  'Status Transaksi': ['Transaction Status', '交易状态', 'Estado de Transacción', 'حالة المعاملة', 'Statut Transaction', 'Status da Transação', 'Статус операции', 'Transaktionsstatus', '거래 상태'],
  'Status Stok Gudang': ['Warehouse Stock Status', '仓库库存状态', 'Estado de Stock', 'حالة مخزون المستودع', 'Statut Stock Entrepôt', 'Status do Estoque', 'Статус остатков', 'Lagerbestandsstatus', '창고 재고 상태'],
  'Tipe Kepegawaian': ['Employment Type', '雇佣类型', 'Tipo de Empleo', 'نوع التوظيف', 'Type d\'Emploi', 'Tipo de Emprego', 'Тип занятости', 'Beschäftigungsart', '고용 형태'],
  'Tier Pelanggan': ['Customer Tier', '客户等级', 'Nivel de Cliente', 'مستوى العميل', 'Niveau Client', 'Nível do Cliente', 'Уровень клиента', 'Kundenstufe', '고객 등급'],
  'Status KRI (R/A/G)': ['KRI Status (R/A/G)', 'KRI 状态 (红/黄/绿)', 'Estado KRI (R/Á/V)', 'حالة KRI (أحمر/أصفر/أخضر)', 'Statut KRI (R/A/V)', 'Status KRI (V/Â/G)', 'Статус KRI (К/Ж/З)', 'KRI-Status (R/G/G)', 'KRI 상태 (적/황/녹)'],
  'Status Fase Proyek': ['Project Phase Status', '项目阶段状态', 'Estado de Fase', 'حالة مرحلة المشروع', 'Statut Phase Projet', 'Status da Fase', 'Статус этапа проекта', 'Projektphasenstatus', '프로젝트 단계 상태'],
  'Status Purchase Order': ['Purchase Order Status', '采购单状态', 'Estado de Orden de Compra', 'حالة أمر الشراء', 'Statut Bon de Commande', 'Status do Pedido de Compra', 'Статус заказа поставщику', 'Bestellstatus', '구매 주문 상태'],
  'Status Pembayaran Sales Order': ['Sales Order Payment Status', '销售订单付款状态', 'Estado de Pago de Ventas', 'حالة دفع أوامر البيع', 'Statut Paiement Ventes', 'Status Pagamento Vendas', 'Статус оплаты продаж', 'Zahlungsstatus Verkauf', '판매 주문 결제 상태'],
  'Status Pembayaran Slip Gaji': ['Payslip Payment Status', '工资单发放状态', 'Estado de Pago de Nómina', 'حالة صرف الرواتب', 'Statut Paiement Paie', 'Status Pagamento Folha', 'Статус выплаты зарплат', 'Zahlungsstatus Lohn', '급여 명세서 지급 상태'],
  'Status Penanganan Insiden': ['Incident Handling Status', '事件处理状态', 'Estado de Incidentes', 'حالة معالجة الحوادث', 'Statut Traitement Incidents', 'Status de Incidentes', 'Статус обработки инцидентов', 'Vorfallsstatus', '사건 처리 상태'],
  'Status Persetujuan (Approval)': ['Approval Status', '审批状态', 'Estado de Aprobación', 'حالة الموافقة', 'Statut d\'Approbation', 'Status de Aprovação', 'Статус согласования', 'Genehmigungsstatus', '승인 상태'],
  'Status Remediasi Temuan Audit': ['Audit Finding Remediation Status', '审计发现整改状态', 'Estado de Remediación', 'حالة معالجة ملاحظات التدقيق', 'Statut Remédiation Audit', 'Status Remediação Auditoria', 'Статус устранения замечаний', 'Audit-Behebungsstatus', '감사 발견 사항 개선 상태'],
  'Status Pelanggaran (Breach Flag)': ['Breach Flag Status', '违规状态', 'Estado de Incumplimiento', 'حالة الخرق', 'Statut Violation', 'Status de Violação', 'Статус нарушений', 'Verstoßstatus', '위반 여부 상태'],
  'Status Ketepatan (Overdue vs Aman)': ['Timeliness Status (Overdue vs On Track)', '按时状态（逾期 vs 正常）', 'Puntualidad (Vencido vs En Plazo)', 'حالة الالتزام (متأخر مقابل منتظم)', 'Respect des Délais', 'Pontualidade (Atrasado vs Em Dia)', 'Соблюдение сроков', 'Termintreue', '기한 준수 상태 (지연 vs 정상)'],
});

// === KAMUS BATCH F: SISA FRASA PENGATURAN, PROFIL PRIBADI, ANALITIK, TOOLTIP & FRAGMEN ===
Object.assign(ERP_I18N_ROWS, {
  // Analytics guide & inline fragments
  'Klik ikon': ['Click the icon', '点击图标', 'Haz clic en el icono', 'انقر على الأيقونة', 'Cliquez sur l\'icône', 'Clique no ícone', 'Нажмите значок', 'Klicken Sie auf das Symbol', '아이콘을 클릭하세요:'],
  'Klik': ['Click', '点击', 'Haz clic en', 'انقر على', 'Cliquez sur', 'Clique em', 'Нажмите', 'Klicken Sie auf', '클릭:'],
  'di sisi kiri untuk membuka beberapa grafik sekaligus di tab terpisah tanpa kehilangan tampilan sebelumnya.': [
    'on the left to open multiple charts in separate tabs without losing your current view.',
    '以在独立标签页中同时打开多个图表而不丢失当前视图。',
    'a la izquierda para abrir varios gráficos en pestañas sin perder tu vista.',
    'على الجانب لفتح عدة رسوم بيانية في تبويبات منفصلة دون فقدان العرض الحالي.',
    'à gauche pour ouvrir plusieurs graphiques dans des onglets séparés.',
    'à esquerda para abrir vários gráficos em abas separadas sem perder a vista atual.',
    'слева, чтобы открыть несколько графиков в отдельных вкладках.',
    'links, um mehrere Diagramme in separaten Tabs zu öffnen.',
    '왼쪽에서 아이콘을 눌러 현재 보기를 유지한 채 여러 차트를 별도 탭으로 여세요.',
  ],
  'Gunakan toolbar atas untuk mengganti antara': ['Use the top toolbar to switch between', '使用顶部工具栏切换：', 'Usa la barra superior para cambiar entre', 'استخدم شريط الأدوات العلوي للتبديل بين', 'Utilisez la barre supérieure pour basculer entre', 'Use a barra superior para alternar entre', 'Используйте верхнюю панель для переключения между', 'Nutzen Sie die obere Leiste zum Wechseln zwischen', '상단 도구 모음에서 전환하세요:'],
  'serta palet warna secara instan.': ['and color palettes instantly.', '以及即时切换配色方案。', 'y paletas de colores al instante.', 'ولوحة الألوان فوراً.', 'et palettes de couleurs instantanément.', 'e paletas de cores instantaneamente.', 'и цветовыми палитрами мгновенно.', 'und Farbpaletten sofort.', '및 색상 팔레트를 즉시 변경하세요.'],
  'Klik sumber data atau metrik di panel kiri untuk langsung menampilkan 1 grafik besar interaktif dari data live Supabase.': [
    'Click any data source or metric on the left to immediately display a live interactive chart from Supabase.',
    '点击左侧任意数据源或指标，即可展示来自 Supabase 实时数据的交互式大图表。',
    'Haz clic en cualquier fuente o métrica a la izquierda para ver un gráfico interactivo en vivo.',
    'انقر على أي مصدر بيانات أو مؤشر لعرض رسم بياني تفاعلي مباشر من Supabase.',
    'Cliquez sur une source ou métrique à gauche pour afficher un graphique interactif en direct.',
    'Clique em qualquer fonte ou métrica à esquerda para exibir um gráfico interativo ao vivo.',
    'Выберите источник или метрику слева, чтобы открыть интерактивный график из Supabase.',
    'Klicken Sie links auf eine Datenquelle, um sofort ein Live-Diagramm anzuzeigen.',
    '왼쪽에서 데이터 소스나 지표를 클릭하면 Supabase 실시간 인터랙티브 차트가 즉시 표시됩니다.',
  ],
  'Klik item mana saja di legenda kanan untuk menyembunyikan/menampilkan irisan atau batang tersebut.': [
    'Click any item in the right legend to hide or show that slice or bar.',
    '点击右侧图例中的任意项以隐藏或显示对应扇区或柱条。',
    'Haz clic en cualquier elemento de la leyenda para ocultarlo o mostrarlo.',
    'انقر على أي عنصر في وسيلة الإيضاح لإخفاء أو إظهار الجزء المقابل.',
    'Cliquez sur un élément de la légende pour le masquer ou l\'afficher.',
    'Clique em qualquer item da legenda para ocultar ou exibir a fatia ou barra.',
    'Нажмите на элемент в легенде, чтобы скрыть или показать его.',
    'Klicken Sie auf ein Legendenelement, um es ein- oder auszublenden.',
    '오른쪽 범례 항목을 클릭하여 해당 조각이나 막대를 숨기거나 표시할 수 있습니다.',
  ],
  'Simpan konfigurasi grafik favorit ke Bookmark, unduh grafik PNG resolusi tinggi, atau ekspor tabel agregasi ke CSV.': [
    'Save favorite charts to Bookmarks, download high-res PNG charts, or export aggregated tables to CSV.',
    '将常用图表保存至书签、下载高清 PNG 图表或将聚合表导出为 CSV。',
    'Guarda gráficos en marcadores, descarga PNG en alta resolución o exporta a CSV.',
    'احفظ الرسوم المفضلة في العلامات أو نزّل صور PNG عالية الدقة أو صدّر الجدول إلى CSV.',
    'Enregistrez vos graphiques favoris, téléchargez en PNG HD ou exportez en CSV.',
    'Salve gráficos nos favoritos, baixe em PNG de alta resolução ou exporte para CSV.',
    'Сохраняйте графики в закладки, скачивайте PNG или экспортируйте сводную таблицу в CSV.',
    'Speichern Sie Diagramme als Lesezeichen, laden Sie PNG herunter oder exportieren Sie CSV.',
    '즐겨찾는 차트를 북마크에 저장하고 고해상도 PNG로 다운로드하거나 집계 테이블을 CSV로 내보내세요.',
  ],
  'di toolbar untuk menyimpan grafik favorit.': ['in the toolbar to save favorite charts.', '在工具栏中保存收藏图表。', 'en la barra para guardar gráficos favoritos.', 'في شريط الأدوات لحفظ الرسوم المفضلة.', 'dans la barre pour enregistrer vos favoris.', 'na barra para salvar gráficos favoritos.', 'на панели, чтобы сохранить график.', 'in der Symbolleiste zum Speichern.', '도구 모음에서 즐겨찾기 차트를 저장하세요.'],
  'Memuat kolom...': ['Loading fields...', '正在加载字段...', 'Cargando campos...', 'جارٍ تحميل الحقول...', 'Chargement des champs...', 'Carregando campos...', 'Загрузка полей...', 'Lade Felder...', '필드 불러오는 중...'],
  'Gagal memuat kolom': ['Failed to load fields', '加载字段失败', 'Error al cargar campos', 'فشل تحميل الحقول', 'Échec du chargement des champs', 'Falha ao carregar campos', 'Ошибка загрузки полей', 'Felder konnten nicht geladen werden', '필드를 불러오지 못했습니다'],
  'kelompok': ['groups', '分组', 'grupos', 'مجموعات', 'groupes', 'grupos', 'групп', 'Gruppen', '그룹'],
  'Langsung': ['Live', '实时', 'En Vivo', 'مباشر', 'Direct', 'Ao Vivo', 'Живые', 'Live', '실시간'],
  'Visual': ['Visual', '图表', 'Visual', 'مرئي', 'Visuel', 'Visual', 'График', 'Visuell', '차트'],
  'Juga simpan ke tabel': ['Also save to table', '同时保存到数据表', 'Guardar también en la tabla', 'حفظ أيضاً في جدول', 'Enregistrer aussi dans la table', 'Também salvar na tabela', 'Также сохранить в таблицу', 'Auch speichern in Tabelle', '테이블에도 함께 저장:'],
  'sebagai pesan': ['as message', '作为消息', 'como mensaje', 'كرسالة', 'comme message', 'como mensagem', 'как сообщение', 'als Nachricht', '메시지로'],
  'Mention pengguna / Referensi dokumen': ['Mention user / Document reference', '提及用户 / 文档参考', 'Mencionar usuario / Ref. documento', 'الإشارة لمستخدم / مرجع مستند', 'Mentionner / Réf. document', 'Mencionar usuário / Ref. documento', 'Упоминание / Ссылка на документ', 'Benutzer erwähnen / Dokument-Ref.', '사용자 멘션 / 문서 참조'],
  'Ringkasan lengkap dapat dibuka langsung pada halaman modul': ['Full details can be opened directly on the module page', '完整详情可直接在模块页面中打开', 'El resumen completo se puede abrir en la página del módulo', 'يمكن فتح الملخص الكامل مباشرة في صفحة الوحدة', 'Le résumé complet peut être ouvert dans le module', 'O resumo completo pode ser aberto na página do módulo', 'Полную информацию можно открыть на странице модуля', 'Vollständige Details direkt auf der Modulseite öffnen', '전체 요약은 모듈 페이지에서 바로 열 수 있습니다'],
  'Gagal memuat data. Periksa koneksi / RLS Supabase.': ['Failed to load data. Check Supabase connection / RLS.', '加载数据失败。请检查 Supabase 连接或 RLS 权限。', 'Error al cargar datos. Revisa conexión Supabase.', 'فشل تحميل البيانات. تحقق من اتصال Supabase.', 'Échec du chargement. Vérifiez Supabase / RLS.', 'Falha ao carregar dados. Verifique o Supabase.', 'Ошибка загрузки данных. Проверьте подключение Supabase.', 'Laden fehlgeschlagen. Supabase-Verbindung prüfen.', '데이터 로드 실패. Supabase 연결 / RLS를 확인하세요.'],
  'Gagal memuat data absensi.': ['Failed to load attendance data.', '加载考勤数据失败。', 'Error al cargar asistencia.', 'فشل تحميل بيانات الحضور.', 'Échec du chargement des présences.', 'Falha ao carregar frequência.', 'Ошибка загрузки посещаемости.', 'Anwesenheitsdaten konnten nicht geladen werden.', '근태 데이터를 불러오지 못했습니다.'],
  'Gagal memuat data rekrutmen.': ['Failed to load hiring data.', '加载招聘数据失败。', 'Error al cargar reclutamiento.', 'فشل تحميل بيانات التوظيف.', 'Échec du chargement du recrutement.', 'Falha ao carregar recrutamento.', 'Ошибка загрузки найма.', 'Recruiting-Daten konnten nicht geladen werden.', '채용 데이터를 불러오지 못했습니다.'],
  'Gagal memuat data penggajian.': ['Failed to load payroll data.', '加载薪资数据失败。', 'Error al cargar nómina.', 'فشل تحميل بيانات الرواتب.', 'Échec du chargement de la paie.', 'Falha ao carregar folha.', 'Ошибка загрузки зарплат.', 'Gehaltsdaten konnten nicht geladen werden.', '급여 데이터를 불러오지 못했습니다.'],
  'Gagal memuat data Inbox': ['Failed to load Inbox data', '加载收件箱数据失败', 'Error al cargar la Bandeja', 'فشل تحميل بيانات الوارد', 'Échec du chargement de la boîte', 'Falha ao carregar Caixa de Entrada', 'Ошибка загрузки входящих', 'Posteingang konnte nicht geladen werden', '받은편지함 데이터를 불러오지 못했습니다'],

  // Tooltips, placeholders & aria-labels
  'Agenda Tanggal Terpilih': ['Selected Date Events', '所选日期日程', 'Agenda de Fecha Seleccionada', 'فعاليات التاريخ المحدد', 'Agenda de la Date', 'Agenda da Data Selecionada', 'События выбранной даты', 'Termine des gewählten Datums', '선택한 날짜 일정'],
  'Alat Studio Analitik': ['Analytics Studio Tools', '分析工作室工具', 'Herramientas de Analítica', 'أدوات استوديو التحليلات', 'Outils Analytics Studio', 'Ferramentas de Análise', 'Инструменты BI-студии', 'Analytics-Werkzeuge', '분석 스튜디오 도구'],
  'Antrean Persetujuan': ['Approval Queue', '审批队列', 'Cola de Aprobaciones', 'قائمة الموافقات', 'File d\'Approbation', 'Fila de Aprovação', 'Очередь согласований', 'Genehmigungswarteschlange', '승인 대기열'],
  'Area Visualisasi Grafik': ['Chart Visualization Area', '图表可视化区域', 'Área de Gráfico', 'منطقة الرسم البياني', 'Zone de Graphique', 'Área do Gráfico', 'Область графика', 'Diagrammbereich', '차트 시각화 영역'],
  'Arsipkan / Tandai Selesai': ['Archive / Mark Resolved', '归档 / 标为已完成', 'Archivar / Marcar Resuelto', 'أرشفة / تحديد كمكتمل', 'Archiver / Résolu', 'Arquivar / Concluir', 'В архив / Решено', 'Archivieren / Erledigt', '보관 / 완료 표시'],
  'Berbintang / Disematkan': ['Starred / Pinned', '星标 / 置顶', 'Destacados / Fijados', 'مميز بنجمة / مثبت', 'Suivis / Épinglés', 'Com Estrela / Fixados', 'Избранные / Закреплённые', 'Markiert / Angepinnt', '별표 / 고정됨'],
  'Bintangi / Sematkan': ['Star / Pin', '星标 / 置顶', 'Destacar / Fijar', 'تمييز بنجمة / تثبيت', 'Suivre / Épingler', 'Favoritar / Fixar', 'В избранное / Закрепить', 'Markieren / Anpinnen', '별표 / 고정'],
  'Buat Tab Analitik Baru': ['Create New Analytics Tab', '新建分析标签页', 'Nueva Pestaña de Analítica', 'إنشاء تبويب تحليلات جديد', 'Nouvel Onglet Analytique', 'Nova Aba de Análise', 'Новая вкладка аналитики', 'Neuen Analytik-Tab erstellen', '새 분석 탭 만들기'],
  'Buka / Tutup Semua Folder Data': ['Expand / Collapse All Data Folders', '展开 / 折叠所有数据文件夹', 'Expandir / Contraer Carpetas', 'توسيع / طي جميع المجلدات', 'Déplier / Replier les Dossiers', 'Expandir / Recolher Pastas', 'Развернуть / свернуть папки', 'Alle Ordner auf-/zuklappen', '모든 데이터 폴더 열기/닫기'],
  'Buka atau Tutup Semua Folder': ['Expand or Collapse All Folders', '展开或折叠所有文件夹', 'Expandir o Contraer Carpetas', 'توسيع أو طي المجلدات', 'Déplier ou Replier les Dossiers', 'Expandir ou Recolher Pastas', 'Развернуть или свернуть папки', 'Alle Ordner umschalten', '모든 폴더 열기 또는 닫기'],
  'Buka halaman modul asal data ini': ['Open source module page', '打开数据所属模块页面', 'Abrir página del módulo fuente', 'فتح صفحة الوحدة المصدر', 'Ouvrir la page du module source', 'Abrir página do módulo de origem', 'Открыть страницу модуля', 'Quellmodul-Seite öffnen', '원본 모듈 페이지 열기'],
  'Cari karyawan, laporan...': ['Search employees, reports...', '搜索员工、报表...', 'Buscar empleados, informes...', 'ابحث عن الموظفين والتقارير...', 'Rechercher employés, rapports...', 'Pesquisar funcionários, relatórios...', 'Поиск сотрудников, отчётов...', 'Mitarbeiter, Berichte suchen...', '직원, 보고서 검색...'],
  'Cari pengaturan': ['Search settings', '搜索设置', 'Buscar configuración', 'ابحث في الإعدادات', 'Rechercher paramètres', 'Pesquisar configurações', 'Поиск настроек', 'Einstellungen suchen', '설정 검색'],
  'Cari proyek': ['Search projects', '搜索项目', 'Buscar proyectos', 'ابحث عن المشاريع', 'Rechercher projets', 'Pesquisar projetos', 'Поиск проектов', 'Projekte suchen', '프로젝트 검색'],
  'Ciutkan / Perluas Panel Kategori': ['Collapse / Expand Category Panel', '折叠 / 展开分类面板', 'Contraer / Expandir Panel', 'طي / توسيع لوحة الفئات', 'Réduire / Agrandir le Panneau', 'Recolher / Expandir Painel', 'Свернуть / развернуть панель', 'Kategorieleiste umschalten', '카테고리 패널 접기/펼치기'],
  'Ciutkan atau Perluas Panel Kategori': ['Collapse or Expand Category Panel', '折叠或展开分类面板', 'Contraer o Expandir Panel', 'طي أو توسيع لوحة الفئات', 'Réduire ou Agrandir le Panneau', 'Recolher ou Expandir Painel', 'Свернуть или развернуть панель', 'Kategorieleiste umschalten', '카테고리 패널 접기 또는 펼치기'],
  'Daftar Percakapan Inbox': ['Inbox Conversations', '收件箱对话列表', 'Lista de Conversaciones', 'قائمة محادثات الوارد', 'Liste des Conversations', 'Lista de Conversas', 'Список диалогов', 'Unterhaltungsliste', '받은편지함 대화 목록'],
  'Daftar Sumber Data & Grafik': ['Data Sources & Charts List', '数据源与图表列表', 'Fuentes de Datos y Gráficos', 'قائمة مصادر البيانات والرسوم', 'Sources et Graphiques', 'Fontes de Dados e Gráficos', 'Источники данных и графики', 'Datenquellen & Diagramme', '데이터 소스 및 차트 목록'],
  'Dari tanggal': ['From date', '起始日期', 'Desde fecha', 'من تاريخ', 'Date de début', 'Data inicial', 'С даты', 'Von Datum', '시작 날짜'],
  'Sampai tanggal': ['To date', '截止日期', 'Hasta fecha', 'إلى تاريخ', 'Date de fin', 'Data final', 'По дату', 'Bis Datum', '종료 날짜'],
  'Diskusi Terkait Dokumen ERP': ['ERP Document Discussions', 'ERP 文档讨论', 'Discusiones de Documentos', 'نقاشات مستندات ERP', 'Discussions de Documents', 'Discussões de Documentos', 'Обсуждения документов ERP', 'ERP-Dokumentdiskussionen', 'ERP 문서 관련 토론'],
  'Ekspor Data Agregasi ke CSV': ['Export Aggregated Data to CSV', '导出聚合数据为 CSV', 'Exportar Datos a CSV', 'تصدير البيانات إلى CSV', 'Exporter les Données en CSV', 'Exportar Dados para CSV', 'Экспорт сводки в CSV', 'Aggregierte Daten als CSV', '집계 데이터 CSV 내보내기'],
  'Filter bulan': ['Filter month', '按月筛选', 'Filtrar mes', 'تصفية الشهر', 'Filtrer par mois', 'Filtrar mês', 'Фильтр месяца', 'Monat filtern', '월 필터'],
  'Filter Cabang & Batas Item (Top N)': ['Branch Filter & Item Limit (Top N)', '分支筛选与数量限制 (Top N)', 'Filtro Sucursal y Límite', 'تصفية الفرع وحد العناصر', 'Filtre Agence et Limite', 'Filtro Filial e Limite', 'Фильтр филиала и лимит', 'Filialfilter & Limit (Top N)', '지점 필터 및 항목 제한 (Top N)'],
  'Filter jenis agenda': ['Filter event type', '筛选日程类型', 'Filtrar tipo de evento', 'تصفية نوع الفعالية', 'Filtrer type d\'événement', 'Filtrar tipo de evento', 'Фильтр типа события', 'Termintyp filtern', '일정 유형 필터'],
  'Filter kategori': ['Filter category', '筛选分类', 'Filtrar categoría', 'تصفية الفئة', 'Filtrer catégorie', 'Filtrar categoria', 'Фильтр категории', 'Kategorie filtern', '카테고리 필터'],
  'Filter Lanjutan': ['Advanced Filters', '高级筛选', 'Filtros Avanzados', 'فلاتر متقدمة', 'Filtres Avancés', 'Filtros Avançados', 'Расширенные фильтры', 'Erweiterte Filter', '고급 필터'],
  'Filter Lanjutan (Prioritas, Tanggal, Status, Lampiran)': ['Advanced Filters (Priority, Date, Status, Attachments)', '高级筛选（优先级、日期、状态、附件）', 'Filtros Avanzados (Prioridad, Fecha, Estado)', 'فلاتر متقدمة (الأولوية، التاريخ، الحالة، المرفقات)', 'Filtres Avancés (Priorité, Date, Statut)', 'Filtros Avançados (Prioridade, Data, Status)', 'Расширенные фильтры (Приоритет, Дата, Статус)', 'Erweiterte Filter (Priorität, Datum, Status)', '고급 필터 (우선순위, 날짜, 상태, 첨부파일)'],
  'Filter Prioritas': ['Priority Filter', '优先级筛选', 'Filtro de Prioridad', 'تصفية الأولوية', 'Filtre Priorité', 'Filtro de Prioridade', 'Фильтр приоритета', 'Prioritätsfilter', '우선순위 필터'],
  'Filter status': ['Filter status', '状态筛选', 'Filtrar estado', 'تصفية الحالة', 'Filtrer statut', 'Filtrar status', 'Фильтр статуса', 'Status filtern', '상태 필터'],
  'Filter Status Approval': ['Approval Status Filter', '审批状态筛选', 'Filtro Estado Aprobación', 'تصفية حالة الموافقة', 'Filtre Statut Approbation', 'Filtro Status Aprovação', 'Фильтр статуса согласования', 'Genehmigungsstatus-Filter', '승인 상태 필터'],
  'Filter Status Baca': ['Read Status Filter', '已读状态筛选', 'Filtro Estado Lectura', 'تصفية حالة القراءة', 'Filtre Statut Lecture', 'Filtro Status Leitura', 'Фильтр прочтения', 'Lesestatus-Filter', '읽음 상태 필터'],
  'Filter Sumber / Kategori': ['Source / Category Filter', '来源 / 分类筛选', 'Filtro Fuente / Categoría', 'تصفية المصدر / الفئة', 'Filtre Source / Catégorie', 'Filtro Fonte / Categoria', 'Фильтр источника / категории', 'Quellen- / Kategoriefilter', '출처 / 카테고리 필터'],
  'Filter Tipe Data': ['Data Type Filter', '数据类型筛选', 'Filtro Tipo de Dato', 'تصفية نوع البيانات', 'Filtre Type de Donnée', 'Filtro Tipo de Dado', 'Фильтр типа данных', 'Datentyp-Filter', '데이터 유형 필터'],
  'Grafik Tersimpan': ['Saved Charts', '已保存图表', 'Gráficos Guardados', 'الرسوم المحفوظة', 'Graphiques Enregistrés', 'Gráficos Salvos', 'Сохранённые графики', 'Gespeicherte Diagramme', '저장된 차트'],
  'Hari Absen': ['Absent Days', '缺勤天数', 'Días Ausentes', 'أيام الغياب', 'Jours d\'Absence', 'Dias de Falta', 'Дни отсутствия', 'Fehltage', '결근 일수'],
  'Hari Cuti': ['Leave Days', '休假天数', 'Días de Permiso', 'أيام الإجازة', 'Jours de Congé', 'Dias de Licença', 'Дни отпуска', 'Urlaubstage', '휴가 일수'],
  'Hari Terlambat': ['Late Days', '迟到天数', 'Días de Tardanza', 'أيام التأخير', 'Jours de Retard', 'Dias de Atraso', 'Дни опозданий', 'Verspätungstage', '지각 일수'],
  'Informasi Dokumen ERP Terkait': ['Related ERP Document Info', '关联 ERP 文档信息', 'Info de Documento ERP', 'معلومات مستند ERP المرتبط', 'Infos Document ERP Lié', 'Info do Documento ERP', 'Данные связанного документа ERP', 'Zugehörige ERP-Dokumentinfos', '관련 ERP 문서 정보'],
  'Kategori & Distribusi (Teks / A)': ['Category & Distribution (Text / A)', '分类与分布（文本 / A）', 'Categoría y Distribución', 'الفئة والتوزيع (نص)', 'Catégorie et Distribution', 'Categoria e Distribuição', 'Категории и распределение', 'Kategorie & Verteilung', '카테고리 및 분포 (텍스트 / A)'],
  'Kategori Pengaturan': ['Settings Categories', '设置分类', 'Categorías de Configuración', 'فئات الإعدادات', 'Catégories de Paramètres', 'Categorias de Configuração', 'Категории настроек', 'Einstellungskategorien', '설정 카테고리'],
  'Kelompokkan': ['Group By', '分组', 'Agrupar', 'تجميع', 'Grouper', 'Agrupar', 'Группировка', 'Gruppieren', '그룹화'],
  'Kembalikan pengaturan ke bawaan pabrik': ['Reset settings to factory defaults', '恢复出厂默认设置', 'Restablecer ajustes de fábrica', 'استعادة الإعدادات الافتراضية', 'Réinitialiser aux valeurs d\'usine', 'Restaurar padrões de fábrica', 'Сбросить настройки по умолчанию', 'Auf Werkseinstellungen zurücksetzen', '공장 기본값으로 재설정'],
  'Menunggu Persetujuan': ['Pending Approval', '待审批', 'Pendiente de Aprobación', 'بانتظار الموافقة', 'En Attente d\'Approbation', 'Aguardando Aprovação', 'Ожидает согласования', 'Ausstehende Genehmigung', '승인 대기 중'],
  'Menyebut Saya (@Mention)': ['Mentions (@Mention)', '提及我的 (@Mention)', 'Menciones (@Mention)', 'الإشارات (@Mention)', 'Mentions (@Mention)', 'Menções (@Mention)', 'Упоминания (@Mention)', 'Erwähnungen (@Mention)', '나를 언급 (@Mention)'],
  'Muat Ulang Data CRM': ['Refresh CRM Data', '刷新 CRM 数据', 'Actualizar Datos CRM', 'تحديث بيانات CRM', 'Actualiser Données CRM', 'Atualizar Dados CRM', 'Обновить данные CRM', 'CRM-Daten aktualisieren', 'CRM 데이터 새로고침'],
  'Muat Ulang Data Inbox': ['Refresh Inbox Data', '刷新收件箱数据', 'Actualizar Bandeja', 'تحديث بيانات الوارد', 'Actualiser la Boîte', 'Atualizar Caixa de Entrada', 'Обновить входящие', 'Posteingang aktualisieren', '받은편지함 데이터 새로고침'],
  'Muat Ulang Data Inbox dari Supabase': ['Refresh Inbox from Supabase', '从 Supabase 刷新收件箱', 'Actualizar Bandeja de Supabase', 'تحديث الوارد من Supabase', 'Actualiser depuis Supabase', 'Atualizar Entrada do Supabase', 'Обновить входящие из Supabase', 'Posteingang aus Supabase laden', 'Supabase에서 받은편지함 새로고침'],
  'Muat Ulang Data Tabel Aktif dari Supabase': ['Refresh Active Table from Supabase', '从 Supabase 刷新当前数据表', 'Actualizar Tabla Activa', 'تحديث الجدول النشط من Supabase', 'Actualiser la Table Active', 'Atualizar Tabela Ativa', 'Обновить активную таблицу', 'Aktive Tabelle aktualisieren', 'Supabase에서 활성 테이블 새로고침'],
  'Muat Ulang Data Tugas': ['Refresh Tasks Data', '刷新任务数据', 'Actualizar Tareas', 'تحديث بيانات المهام', 'Actualiser les Tâches', 'Atualizar Tarefas', 'Обновить задачи', 'Aufgaben aktualisieren', '작업 데이터 새로고침'],
  'Nilai Keuangan & Nominal (#)': ['Financial Values & Amounts (#)', '财务数值与金额 (#)', 'Valores Financieros (#)', 'القيم المالية والمبالغ (#)', 'Valeurs Financières (#)', 'Valores Financeiros (#)', 'Финансовые суммы (#)', 'Finanzwerte & Beträge (#)', '재무 값 및 금액 (#)'],
  'Panel Sumber Data': ['Data Sources Panel', '数据源面板', 'Panel de Fuentes', 'لوحة مصادر البيانات', 'Panneau Sources de Données', 'Painel de Fontes', 'Панель источников данных', 'Datenquellen-Panel', '데이터 소스 패널'],
  'Peran akun aktif saat ini': ['Current active account role', '当前活跃账户角色', 'Rol de cuenta activa', 'دور الحساب النشط حالياً', 'Rôle du compte actif', 'Cargo da conta ativa', 'Текущая роль аккаунта', 'Aktuelle Kontorolle', '현재 활성 계정 역할'],
  'Periode grafik': ['Chart period', '图表周期', 'Período del gráfico', 'فترة الرسم البياني', 'Période du graphique', 'Período do gráfico', 'Период графика', 'Diagrammzeitraum', '차트 기간'],
  'Pesan Belum Dibaca': ['Unread Messages', '未读消息', 'Mensajes No Leídos', 'رسائل غير مقروءة', 'Messages Non Lus', 'Mensagens Não Lidas', 'Непрочитанные сообщения', 'Ungelesene Nachrichten', '읽지 않은 메시지'],
  'Pesan Internal & Diskusi Tim': ['Internal Messages & Team Discussion', '内部消息与团队讨论', 'Mensajes Internos y Equipo', 'الرسائل الداخلية ونقاش الفريق', 'Messages Internes et Équipe', 'Mensagens Internas e Equipe', 'Внутренние сообщения и команда', 'Interne Nachrichten & Team', '내부 메시지 및 팀 토론'],
  'Pesan Terkirim': ['Sent Messages', '已发送消息', 'Mensajes Enviados', 'الرسائل المرسلة', 'Messages Envoyés', 'Mensagens Enviadas', 'Отправленные сообщения', 'Gesendete Nachrichten', '보낸 메시지'],
  'Pilih gudang': ['Select warehouse', '选择仓库', 'Seleccionar almacén', 'اختر المستودع', 'Choisir un entrepôt', 'Selecionar armazém', 'Выберите склад', 'Lager wählen', '창고 선택'],
  'Pilih semua thread yang tampil': ['Select all visible threads', '全选当前显示的会话', 'Seleccionar todos los hilos visibles', 'تحديد جميع المحادثات الظاهرة', 'Tout sélectionner', 'Selecionar todos os tópicos', 'Выбрать все видимые ветки', 'Alle sichtbaren Threads wählen', '표시된 모든 스레드 선택'],
  'Pilihan tampilan kalender': ['Calendar view options', '日历视图选项', 'Opciones de vista de calendario', 'خيارات عرض التقويم', 'Options d\'affichage calendrier', 'Opções de visão do calendário', 'Режим просмотра календаря', 'Kalenderansicht', '캘린더 보기 옵션'],
  'Pintasan Keyboard': ['Keyboard Shortcuts', '键盘快捷键', 'Atajos de Teclado', 'اختصارات لوحة المفاتيح', 'Raccourcis Clavier', 'Atalhos de Teclado', 'Горячие клавиши', 'Tastaturkürzel', '키보드 단축키'],
  'Pintasan Papan Ketik (?)': ['Keyboard Shortcuts (?)', '键盘快捷键 (?)', 'Atajos de Teclado (?)', 'اختصارات لوحة المفاتيح (?)', 'Raccourcis Clavier (?)', 'Atalhos de Teclado (?)', 'Горячие клавиши (?)', 'Tastaturkürzel (?)', '키보드 단축키 (?)'],
  'Prioritas Mendesak': ['Urgent Priority', '紧急优先', 'Prioridad Urgente', 'أولوية عاجلة', 'Priorité Urgente', 'Prioridade Urgente', 'Срочный приоритет', 'Hohe Dringlichkeit', '긴급 우선순위'],
  'Semua Jenis Grafik': ['All Chart Types', '所有图表类型', 'Todos los Tipos de Gráfico', 'جميع أنواع الرسوم', 'Tous les Types de Graphiques', 'Todos os Tipos de Gráfico', 'Все типы графиков', 'Alle Diagrammtypen', '모든 차트 유형'],
  'Semua Pesan Aktif': ['All Active Messages', '所有活跃消息', 'Todos los Mensajes Activos', 'جميع الرسائل النشطة', 'Tous les Messages Actifs', 'Todas as Mensagens Ativas', 'Все активные сообщения', 'Alle aktiven Nachrichten', '모든 활성 메시지'],
  'Sinkronkan Ulang Data': ['Re-sync Data', '重新同步数据', 'Resincronizar Datos', 'إعادة مزامنة البيانات', 'Resynchroniser les Données', 'Ressincronizar Dados', 'Синхронизировать данные', 'Daten neu synchronisieren', '데이터 다시 동기화'],
  'Sinkronkan Ulang Data Live dari Supabase': ['Re-sync Live Data from Supabase', '从 Supabase 重新同步实时数据', 'Resincronizar desde Supabase', 'إعادة مزامنة البيانات من Supabase', 'Resynchroniser depuis Supabase', 'Ressincronizar do Supabase', 'Обновить живые данные из Supabase', 'Live-Daten neu synchronisieren', 'Supabase 실시간 데이터 다시 동기화'],
  'Sinkronkan Ulang Tasks': ['Re-sync Tasks', '重新同步任务', 'Resincronizar Tareas', 'إعادة مزامنة المهام', 'Resynchroniser les Tâches', 'Ressincronizar Tarefas', 'Синхронизировать задачи', 'Aufgaben neu synchronisieren', '작업 다시 동기화'],
  'Skema Warna Grafik': ['Chart Color Scheme', '图表配色方案', 'Esquema de Colores', 'نظام ألوان الرسم البياني', 'Jeu de Couleurs', 'Esquema de Cores', 'Цветовая схема графика', 'Farbschema', '차트 색상 테마'],
  'Status, Prioritas & Hierarki': ['Status, Priority & Hierarchy', '状态、优先级与层级', 'Estado, Prioridad y Jerarquía', 'الحالة والأولوية والتسلسل', 'Statut, Priorité et Hiérarchie', 'Status, Prioridade e Hierarquia', 'Статус, приоритет и иерархия', 'Status, Priorität & Hierarchie', '상태, 우선순위 및 계층'],
  'Tampilan Daftar': ['List View', '列表视图', 'Vista de Lista', 'عرض القائمة', 'Vue Liste', 'Visão em Lista', 'Список', 'Listenansicht', '목록 보기'],
  'Tampilan Kanban': ['Kanban View', '看板视图', 'Vista Kanban', 'عرض كانبان', 'Vue Kanban', 'Visão Kanban', 'Канбан', 'Kanban-Ansicht', '칸반 보기'],
  'Tampilkan / Sembunyikan Legenda Samping': ['Show / Hide Side Legend', '显示 / 隐藏侧边图例', 'Mostrar / Ocultar Leyenda', 'إظهار / إخفاء وسيلة الإيضاح', 'Afficher / Masquer la Légende', 'Mostrar / Ocultar Legenda', 'Показать / скрыть легенду', 'Legende ein-/ausblenden', '측면 범례 표시/숨기기'],
  'Tampilkan / Sembunyikan Panel Sumber Data & Fields': ['Show / Hide Data Sources & Fields Panel', '显示 / 隐藏数据源与字段面板', 'Mostrar / Ocultar Panel de Fuentes', 'إظهار / إخفاء لوحة المصادر', 'Afficher / Masquer le Panneau Sources', 'Mostrar / Ocultar Painel de Fontes', 'Показать / скрыть панель источников', 'Datenquellen-Panel umschalten', '데이터 소스 및 필드 패널 표시/숨기기'],
  'Tampilkan / Sembunyikan Tabel Rincian': ['Show / Hide Detail Table', '显示 / 隐藏明细表', 'Mostrar / Ocultar Tabla Detalle', 'إظهار / إخفاء جدول التفاصيل', 'Afficher / Masquer le Tableau', 'Mostrar / Ocultar Tabela', 'Показать / скрыть таблицу', 'Detailtabelle umschalten', '세부 테이블 표시/숨기기'],
  'Tandai seluruh pesan aktif di halaman ini sebagai sudah dibaca': ['Mark all active messages on this page as read', '将此页全部活跃消息标为已读', 'Marcar todos los mensajes activos como leídos', 'تحديد جميع الرسائل النشطة كمقروءة', 'Tout marquer comme lu sur cette page', 'Marcar todas as mensagens ativas como lidas', 'Отметить все сообщения на странице прочитанными', 'Alle aktiven Nachrichten auf dieser Seite als gelesen markieren', '이 페이지의 모든 활성 메시지를 읽음으로 표시'],
  'Tersinkronisasi langsung dengan Supabase': ['Synced directly with Supabase', '与 Supabase 实时同步', 'Sincronizado directamente con Supabase', 'متزامن مباشرة مع Supabase', 'Synchronisé en direct avec Supabase', 'Sincronizado diretamente com Supabase', 'Синхронизировано с Supabase', 'Direkt mit Supabase synchronisiert', 'Supabase와 직접 동기화됨'],
  'Total Pesan & Thread': ['Total Messages & Threads', '总消息与会话', 'Total Mensajes e Hilos', 'إجمالي الرسائل والمحادثات', 'Total Messages et Fils', 'Total de Mensagens e Tópicos', 'Всего сообщений и веток', 'Gesamt Nachrichten & Threads', '총 메시지 및 스레드'],
  'Tren Periode & Bulanan': ['Period & Monthly Trends', '周期与月度趋势', 'Tendencias Periódicas y Mensuales', 'الاتجاهات الدورية والشهرية', 'Tendances Périodiques et Mensuelles', 'Tendências Periódicas e Mensais', 'Периодические и месячные тренды', 'Perioden- & Monatstrends', '기간별 및 월간 추이'],
  'Tulis pesan Anda... Gunakan @nama untuk mention atau #KODE untuk referensi dokumen.': ['Write your message... Use @name to mention or #CODE to reference a document.', '输入消息... 使用 @姓名 提及用户或 #编号 引用文档。', 'Escribe tu mensaje... Usa @nombre o #CÓDIGO para referenciar.', 'اكتب رسالتك... استخدم @الاسم للإشارة أو #الرمز لمرجع المستند.', 'Écrivez votre message... Utilisez @nom ou #CODE pour référencer.', 'Escreva sua mensagem... Use @nome ou #CÓDIGO para referenciar.', 'Напишите сообщение... Используйте @имя или #КОД документа.', 'Nachricht schreiben... @Name für Erwähnung oder #CODE für Dokumente.', '메시지를 입력하세요... @이름으로 멘션하거나 #코드로 문서를 참조할 수 있습니다.'],
  'Tulis Pesan Baru (C)': ['Compose New Message (C)', '撰写新消息 (C)', 'Nuevo Mensaje (C)', 'رسالة جديدة (C)', 'Nouveau Message (C)', 'Nova Mensagem (C)', 'Новое сообщение (C)', 'Neue Nachricht (C)', '새 메시지 작성 (C)'],
  'Tag Seseorang': ['Tag Person', '提及某人', 'Etiquetar Persona', 'الإشارة لشخص', 'Mentionner', 'Marcar Pessoa', 'Упомянуть', 'Person markieren', '사용자 태그'],
  'Ref Dokumen': ['Doc Ref', '文档引用', 'Ref. Documento', 'مرجع مستند', 'Réf. Document', 'Ref. Documento', 'Ссылка на док.', 'Dokument-Ref.', '문서 참조'],
  'Tag seseorang dengan @nama': ['Tag someone with @name', '使用 @姓名 提及某人', 'Etiqueta a alguien con @nombre', 'أشر لشخص باستخدام @الاسم', 'Mentionnez avec @nom', 'Marque alguém com @nome', 'Упомяните через @имя', 'Jemanden mit @Name markieren', '@이름으로 사용자 태그'],
  'Sisipkan referensi dokumen ERP (#KODE)': ['Insert ERP document reference (#CODE)', '插入 ERP 文档引用 (#编号)', 'Insertar referencia de documento (#CÓDIGO)', 'إدراج مرجع مستند ERP (#الرمز)', 'Insérer une référence document (#CODE)', 'Inserir referência de documento (#CÓDIGO)', 'Вставить ссылку на документ (#КОД)', 'ERP-Dokumentreferenz einfügen (#CODE)', 'ERP 문서 참조 삽입 (#코드)'],
  'Tuliskan catatan atau alasan keputusan persetujuan...': ['Write a note or reason for the approval decision...', '填写审批决定的备注或原因...', 'Escribe una nota o motivo de la decisión...', 'اكتب ملاحظة أو سبب قرار الموافقة...', 'Rédigez une note ou un motif de décision...', 'Escreva uma nota ou motivo da decisão...', 'Укажите комментарий или причину решения...', 'Notiz oder Grund für die Entscheidung eingeben...', '승인 결정에 대한 메모나 사유를 입력하세요...'],
  'Unduh Grafik sebagai Gambar PNG': ['Download Chart as PNG Image', '将图表下载为 PNG 图片', 'Descargar Gráfico como PNG', 'تنزيل الرسم البياني كصورة PNG', 'Télécharger le Graphique en PNG', 'Baixar Gráfico em PNG', 'Скачать график как PNG', 'Diagramm als PNG herunterladen', '차트를 PNG 이미지로 다운로드'],
  'Urutkan: Tertinggi → Terendah': ['Sort: Highest → Lowest', '排序：从高到低', 'Ordenar: Mayor → Menor', 'الترتيب: الأعلى ← الأدنى', 'Trier : Décroissant', 'Ordenar: Maior → Menor', 'Сортировка: по убыванию', 'Sortieren: Höchste → Niedrigste', '정렬: 높은 순 → 낮은 순'],

  // Remaining Settings & Personal Profile field labels & hints
  'Aktifkan atau nonaktifkan modul di sidebar ERP serta pantau kuota paket langganan Anda.': ['Enable or disable ERP sidebar modules and monitor your subscription quota.', '启用或停用 ERP 侧边栏模块并监控您的订阅配额。', 'Activa o desactiva módulos en la barra lateral y revisa tu suscripción.', 'فعّل أو عطّل وحدات الشريط الجانبي وراقب حصص الاشتراك.', 'Activez ou désactivez les modules et suivez vos quotas.', 'Ative ou desative módulos na barra lateral e acompanhe sua cota.', 'Включайте или отключайте модули меню и следите за квотами.', 'Aktivieren/deaktivieren Sie Module und prüfen Sie Ihr Kontingent.', '사이드바 모듈을 켜거나 끄고 구독 할당량을 모니터링하세요.'],
  'Aktifkan konektor yang dibutuhkan; form kredensial hanya ditampilkan untuk konektor aktif.': ['Enable needed connectors; credential forms appear only for active connectors.', '启用所需连接器；仅对已启用的连接器显示凭据表单。', 'Activa los conectores necesarios; solo se muestran formularios activos.', 'فعّل الموصلات المطلوبة؛ تظهر حقول الاعتماد للموصلات النشطة فقط.', 'Activez les connecteurs souhaités ; seuls les actifs affichent leurs champs.', 'Ative os conectores necessários; formulários só aparecem para ativos.', 'Включите нужные интеграции; настройки появятся только для активных.', 'Aktivieren Sie benötigte Konnektoren; Felder erscheinen nur für aktive.', '필요한 커넥터를 활성화하세요. 활성화된 커넥터의 인증 양식만 표시됩니다.'],
  'Atur kop surat, logo, tata letak, kolom tanda tangan, serta syarat & ketentuan dokumen.': ['Configure letterhead, logo, layout, signature blocks, and document terms.', '设置信头、标志、布局、签名栏以及文档条款。', 'Configura membrete, logo, diseño, firmas y términos.', 'ضبط الترويسة والشعار والتخطيط وخانات التوقيع والشروط.', 'Configurez en-tête, logo, mise en page, signatures et conditions.', 'Configure cabeçalho, logo, layout, assinaturas e termos.', 'Настройте бланк, логотип, макет, подписи и условия документов.', 'Konfigurieren Sie Briefkopf, Logo, Layout, Unterschriften & AGB.', '문서 헤더, 로고, 레이아웃, 서명란 및 약관을 설정합니다.'],
  'Aturan diskon, daftar harga (pricelist), toleransi penerimaan barang, dan standar termin.': ['Discount rules, pricelists, goods receipt tolerance, and standard payment terms.', '折扣规则、价格表、收货容差与标准付款账期。', 'Reglas de descuento, listas de precios, tolerancia y plazos.', 'قواعد الخصم وقوائم الأسعار ونسبة التسامح وشروط الدفع.', 'Règles de remise, tarifs, tolérance de réception et conditions.', 'Regras de desconto, tabelas de preço, tolerância e prazos.', 'Правила скидок, прайс-листы, допуски приёмки и условия оплаты.', 'Rabattregeln, Preislisten, Wareneingangstoleranz & Zahlungsziele.', '할인 규칙, 가격표, 입고 허용 오차 및 기본 결제 조건을 설정합니다.'],
  'Batas Cuti Sakit': ['Sick Leave Limit', '病假天数上限', 'Límite Baja Médica', 'حد الإجازة المرضية', 'Limite Congé Maladie', 'Limite Licença Médica', 'Лимит больничных', 'Krankheitstage-Limit', '병가 한도'],
  'Kuota Cuti Tahunan': ['Annual Leave Quota', '年假配额', 'Cuota Vacaciones', 'رصيد الإجازة السنوية', 'Quota Congés Annuels', 'Cota Férias Anuais', 'Квота ежегодного отпуска', 'Jahresurlaub-Kontingent', '연차 휴가 일수'],
  'Maks. Carryover Cuti': ['Max Leave Carryover', '最大可结转年假', 'Máx. Arrastre Vacaciones', 'أقصى ترحيل للإجازات', 'Report Congés Max', 'Máx. Acúmulo Férias', 'Макс. перенос отпуска', 'Max. Urlaubsübertrag', '최대 이월 휴가'],
  'Batas Reorder Point Default': ['Default Reorder Point', '默认补货警戒点', 'Punto de Reposición Base', 'حد إعادة الطلب الافتراضي', 'Seuil Réappro. Défaut', 'Ponto de Reposição Padrão', 'Точка дозаказа по умолч.', 'Standard-Meldebestand', '기본 재주문 시점'],
  'Batas Lembur/Minggu': ['Overtime Limit / Week', '每周加班上限', 'Límite Horas Extra/Sem.', 'حد العمل الإضافي/أسبوع', 'Limite Heures Sup./Sem.', 'Limite Extras/Semana', 'Лимит сверхурочных/нед.', 'Überstundenlimit/Woche', '주간 초과근무 한도'],
  'Batasi akses ERP hanya dari jaringan kantor atau VPN tertentu.': ['Restrict ERP access to specific office networks or VPNs only.', '将 ERP 访问限制在指定的办公网络或 VPN 内。', 'Restringe el acceso solo a redes de oficina o VPN.', 'تقييد الوصول للنظام عبر شبكات المكتب أو VPN فقط.', 'Restreignez l\'accès ERP aux réseaux bureau ou VPN.', 'Restrinja o acesso apenas a redes do escritório ou VPN.', 'Ограничьте доступ к ERP только сетями офиса или VPN.', 'Zugriff auf bestimmte Büronetzwerke oder VPN beschränken.', '특정 사내 네트워크 또는 VPN에서만 ERP에 접근하도록 제한합니다.'],
  'Buat kunci autentikasi API eksternal dan daftarkan endpoint webhook real-time.': ['Create external API keys and register real-time webhook endpoints.', '创建外部 API 密钥并注册实时 Webhook 端点。', 'Crea claves API externas y registra webhooks en tiempo real.', 'إنشاء مفاتيح API خارجية وتسجيل نقاط Webhook الفورية.', 'Créez des clés API externes et enregistrez des webhooks.', 'Crie chaves API externas e registre webhooks em tempo real.', 'Создавайте API-ключи и регистрируйте вебхуки реального времени.', 'Erstellen Sie API-Keys und registrieren Sie Echtzeit-Webhooks.', '외부 API 키를 생성하고 실시간 웹훅 엔드포인트를 등록합니다.'],
  'Cabang / Gudang': ['Branch / Warehouse', '分支 / 仓库', 'Sucursal / Almacén', 'الفرع / المستودع', 'Agence / Entrepôt', 'Filial / Armazém', 'Филиал / Склад', 'Filiale / Lager', '지점 / 창고'],
  'Cadangan terakhir': ['Last backup', '上次备份', 'Último respaldo', 'آخر نسخة احتياطية', 'Dernière sauvegarde', 'Último backup', 'Последний бэкап', 'Letztes Backup', '최근 백업'],
  'Daftar Harga (Pricelist) Default': ['Default Pricelist', '默认价格表', 'Lista de Precios Base', 'قائمة الأسعار الافتراضية', 'Tarif par Défaut', 'Tabela Padrão', 'Прайс-лист по умолч.', 'Standard-Preisliste', '기본 가격표'],
  'Daftar kode akun standar yang digunakan pada pencatatan jurnal Finance.': ['Standard account codes used in Finance journal entries.', '用于财务日记账的标准会计科目代码列表。', 'Códigos de cuenta estándar para asientos contables.', 'رموز الحسابات القياسية المستخدمة في قيود المحاسبة.', 'Codes comptables standard utilisés dans les journaux.', 'Códigos de conta padrão usados nos lançamentos contábeis.', 'Стандартные коды счетов для финансовых проводок.', 'Standardkonten für Finanzbuchungen.', '재무 분개 기록에 사용되는 표준 계정 코드 목록입니다.'],
  'Departemen Terkait': ['Related Department', '关联部门', 'Departamento Relacionado', 'القسم المرتبط', 'Département Associé', 'Departamento Relacionado', 'Связанный отдел', 'Zugehörige Abteilung', '관련 부서'],
  'Digunakan otomatis saat membuat Invoice, PO, Surat Jalan, Jurnal, dan SKU baru.': ['Used automatically when creating new Invoices, POs, Delivery Notes, Journals, and SKUs.', '在创建新发票、采购单、送货单、日记账和 SKU 时自动生成编号。', 'Usado automáticamente al crear facturas, OC, guías y SKUs.', 'يُستخدم تلقائياً عند إنشاء فواتير أو أوامر شراء أو قيود جديدة.', 'Utilisé automatiquement pour les nouvelles factures, BC, journaux et SKU.', 'Usado automaticamente ao criar faturas, PCs, lançamentos e SKUs.', 'Используется автоматически для новых счетов, заказов, проводок и SKU.', 'Wird automatisch für neue Rechnungen, POs, Belege & SKUs genutzt.', '새 청구서, PO, 납품서, 분개 및 SKU 생성 시 자동 적용됩니다.'],
  'Eksklusif (Harga + PPN)': ['Exclusive (Price + Tax)', '不含税（价格 + 税）', 'Exclusivo (Precio + IVA)', 'غير شامل (السعر + الضريبة)', 'HT (Prix + TVA)', 'Exclusivo (Preço + Imposto)', 'Без НДС (Цена + НДС)', 'Exklusive (Preis + MwSt)', '부가세 별도 (가격 + 부가세)'],
  'Inklusif (Sudah Termasuk PPN)': ['Inclusive (Tax Included)', '含税（已包含税费）', 'Inclusivo (IVA Incluido)', 'شامل الضريبة', 'TTC (TVA Incluse)', 'Inclusivo (Com Imposto)', 'Включая НДС', 'Inklusive (inkl. MwSt)', '부가세 포함'],
  'Email/pesan otomatis dengan variabel dinamis — klik chip variabel untuk menyisipkan.': ['Automated email/message with dynamic variables — click variable chips to insert.', '带动态变量的自动邮件/消息 — 点击变量标签即可插入。', 'Correos automáticos con variables dinámicas — haz clic para insertar.', 'رسائل تلقائية بمتغيرات ديناميكية — انقر على المتغير للإدراج.', 'E-mails automatiques avec variables — cliquez pour insérer.', 'Mensagens automáticas com variáveis — clique para inserir.', 'Автописьма с переменными — нажмите тег для вставки.', 'Automatische Nachrichten mit Variablen — zum Einfügen anklicken.', '동적 변수가 포함된 자동 이메일/메시지 — 변수 칩을 클릭하여 삽입하세요.'],
  'Event Pemicu': ['Trigger Event', '触发事件', 'Evento Disparador', 'حدث التشغيل', 'Événement Déclencheur', 'Evento Gatilho', 'Событие-триггер', 'Auslösendes Ereignis', '트리거 이벤트'],
  'File backup disimpan dalam format JSON siap dipulihkan.': ['Backup files are saved in restorable JSON format.', '备份文件以可恢复的 JSON 格式保存。', 'Los respaldos se guardan en JSON listo para restaurar.', 'تُحفظ النسخ الاحتياطية بصيغة JSON جاهزة للاستعادة.', 'Les sauvegardes sont enregistrées au format JSON restaurable.', 'Os backups são salvos em formato JSON pronto para restaurar.', 'Резервные копии сохраняются в JSON для восстановления.', 'Backups werden als wiederherstellbare JSON-Datei gespeichert.', '백업 파일은 복원 가능한 JSON 형식으로 저장됩니다.'],
  'Gunakan tombol play untuk simulasi eksekusi instan.': ['Use the play button to simulate instant execution.', '点击播放按钮可立即模拟执行任务。', 'Usa el botón reproducir para simular la ejecución.', 'استخدم زر التشغيل لمحاكاة التنفيذ الفوري.', 'Utilisez le bouton lecture pour simuler l\'exécution.', 'Use o botão play para simular a execução imediata.', 'Нажмите кнопку запуска для тестового выполнения.', 'Play-Button für sofortige Testausführung nutzen.', '재생 버튼을 눌러 즉시 실행을 시뮬레이션할 수 있습니다.'],
  'Hak Akses (Scope)': ['Access Scope', '访问范围 (Scope)', 'Alcance de Acceso', 'نطاق الصلاحية', 'Portée d\'Accès', 'Escopo de Acesso', 'Область доступа', 'Zugriffsumfang', '접근 범위 (Scope)'],
  'Impor massal file CSV ke tabel Supabase aktif, atau ekspor data tabel menjadi CSV/JSON.': ['Bulk import CSV files into active Supabase tables, or export tables to CSV/JSON.', '将 CSV 文件批量导入活跃的 Supabase 数据表，或导出为 CSV/JSON。', 'Importa CSV en lote a tablas Supabase o exporta a CSV/JSON.', 'استيراد ملفات CSV جماعياً إلى Supabase أو تصدير الجداول كـ CSV/JSON.', 'Importez des CSV en masse vers Supabase ou exportez en CSV/JSON.', 'Importe CSV em massa para o Supabase ou exporte em CSV/JSON.', 'Массовый импорт CSV в Supabase или экспорт таблиц в CSV/JSON.', 'CSV-Massenimport in Supabase-Tabellen oder Export als CSV/JSON.', 'CSV 파일을 활성 Supabase 테이블로 대량 가져오거나 CSV/JSON으로 내보냅니다.'],
  'Isi Pesan / Email': ['Message / Email Body', '消息 / 邮件正文', 'Cuerpo del Mensaje / Correo', 'نص الرسالة / البريد', 'Corps du Message / E-mail', 'Corpo da Mensagem / E-mail', 'Текст сообщения / письма', 'Nachrichtentext / E-Mail', '메시지 / 이메일 본문'],
  'Izinkan Diskon Bertingkat (Stacked Discount)': ['Allow Stacked Discounts', '允许叠加折扣', 'Permitir Descuentos Acumulables', 'السماح بالخصومات المتراكمة', 'Autoriser Remises Cumulables', 'Permitir Descontos Acumulados', 'Разрешить суммирование скидок', 'Gestapelte Rabatte erlauben', '중복 할인 허용'],
  'Izinkan Penerimaan Barang Parsial (Partial GRN)': ['Allow Partial Goods Receipt (Partial GRN)', '允许分批收货 (Partial GRN)', 'Permitir Recepción Parcial', 'السماح بالاستلام الجزئي للبضائع', 'Autoriser Réception Partielle', 'Permitir Recebimento Parcial', 'Разрешить частичную приёмку', 'Teillieferungen (GRN) erlauben', '부분 입고 허용 (Partial GRN)'],
  'Jam Masuk Shift': ['Shift Start Time', '班次上班时间', 'Hora Entrada Turno', 'بداية الوردية', 'Début de Poste', 'Início do Turno', 'Начало смены', 'Schichtbeginn', '근무 시작 시간'],
  'Jam Pulang Shift': ['Shift End Time', '班次下班时间', 'Hora Salida Turno', 'نهاية الوردية', 'Fin de Poste', 'Fim do Turno', 'Конец смены', 'Schichtende', '근무 종료 시간'],
  'Jenis Unit': ['Unit Type', '单位类型', 'Tipo de Unidad', 'نوع الوحدة', 'Type d\'Unité', 'Tipo de Unidade', 'Тип подразделения', 'Einheitstyp', '단위 유형'],
  'Kode Unit': ['Unit Code', '单位代码', 'Código de Unidad', 'رمز الوحدة', 'Code Unité', 'Código da Unidade', 'Код подразделения', 'Einheitscode', '단위 코드'],
  'Kolom Tanda Tangan (pisahkan koma)': ['Signature Columns (comma-separated)', '签名栏（用逗号分隔）', 'Firmas (separadas por coma)', 'خانات التوقيع (مفصولة بفاصلة)', 'Signatures (séparées par virgule)', 'Assinaturas (separadas por vírgula)', 'Подписи (через запятую)', 'Unterschriften (kommagetrennt)', '서명란 (쉼표로 구분)'],
  'Komponen Gaji Aktif (pisahkan dengan koma)': ['Active Salary Components (comma-separated)', '启用薪资项（用逗号分隔）', 'Componentes Salariales (por coma)', 'مكونات الراتب النشطة (بفاصلة)', 'Éléments de Paie (par virgule)', 'Componentes Salariais (por vírgula)', 'Составляющие зарплаты (через запятую)', 'Gehaltsbestandteile (kommagetrennt)', '활성 급여 항목 (쉼표로 구분)'],
  'Maks. Diskon': ['Max Discount', '最大折扣', 'Descuento Máx.', 'أقصى خصم', 'Remise Max.', 'Desconto Máx.', 'Макс. скидка', 'Max. Rabatt', '최대 할인'],
  'Maks. Diskon Tanpa Approval': ['Max Discount Without Approval', '免审批最大折扣', 'Descuento Máx. sin Aprobación', 'أقصى خصم بدون موافقة', 'Remise Max. sans Approbation', 'Desconto Máx. sem Aprovação', 'Макс. скидка без согласования', 'Max. Rabatt ohne Genehmigung', '승인 없이 허용되는 최대 할인'],
  'Nama Cabang / Gudang': ['Branch / Warehouse Name', '分支 / 仓库名称', 'Nombre Sucursal / Almacén', 'اسم الفرع / المستودع', 'Nom Agence / Entrepôt', 'Nome Filial / Armazém', 'Название филиала / склада', 'Name Filiale / Lager', '지점 / 창고명'],
  'Nama Entitas': ['Entity Name', '实体名称', 'Nombre de Entidad', 'اسم الكيان', 'Nom de l\'Entité', 'Nome da Entidade', 'Название юрлица', 'Name der Einheit', '법인명'],
  'Nama Integrasi': ['Integration Name', '集成名称', 'Nombre de Integración', 'اسم التكامل', 'Nom de l\'Intégration', 'Nome da Integração', 'Название интеграции', 'Integrationsname', '연동 이름'],
  'Nama Peran': ['Role Name', '角色名称', 'Nombre de Rol', 'اسم الدور', 'Nom du Rôle', 'Nome do Cargo', 'Название роли', 'Rollenname', '역할명'],
  'Nominal Minimal': ['Minimum Amount', '最小金额', 'Monto Mínimo', 'الحد الأدنى للمبلغ', 'Montant Minimum', 'Valor Mínimo', 'Мин. сумма', 'Mindestbetrag', '최소 금액'],
  'Nominal Maksimal': ['Maximum Amount', '最大金额', 'Monto Máximo', 'الحد الأقصى للمبلغ', 'Montant Maximum', 'Valor Máximo', 'Макс. сумма', 'Höchstbetrag', '최대 금액'],
  'Pelacakan Nomor Seri / Batch (Lot Tracking)': ['Serial / Batch Tracking (Lot Tracking)', '序列号 / 批次追踪', 'Seguimiento de Serie / Lote', 'تتبع الأرقام التسلسلية والدفعات', 'Suivi N° Série / Lot', 'Rastreamento de Série / Lote', 'Учёт серийных номеров / партий', 'Seriennummern- / Chargenverfolgung', '일련번호 / 로트 추적'],
  'Pelacakan Tanggal Kedaluwarsa (FEFO)': ['Expiry Date Tracking (FEFO)', '有效期追踪 (FEFO)', 'Control de Caducidad (FEFO)', 'تتبع تواريخ الانتهاء (FEFO)', 'Suivi Péremption (FEFO)', 'Controle de Validade (FEFO)', 'Контроль сроков годности (FEFO)', 'Ablaufdatum-Tracking (FEFO)', '유통기한 추적 (FEFO)'],
  'Pengali Lembur Jam ke-1': ['1st Hour Overtime Multiplier', '首小时加班倍率', 'Multiplicador 1.ª Hora Extra', 'معامل الساعة الإضافية الأولى', 'Majoration 1re Heure Sup.', 'Multiplicador 1.ª Hora Extra', 'Коэф. сверхурочных (1-й час)', 'Überstundenfaktor 1. Std.', '첫 시간 초과근무 배수'],
  'Pengali Lembur Jam Berikutnya': ['Subsequent Overtime Multiplier', '后续小时加班倍率', 'Multiplicador Horas Siguientes', 'معامل الساعات الإضافية التالية', 'Majoration Heures Suivantes', 'Multiplicador Demais Horas', 'Коэф. последующих часов', 'Faktor weitere Stunden', '이후 시간 초과근무 배수'],
  'Penyedia SSO': ['SSO Provider', 'SSO 提供商', 'Proveedor SSO', 'مزود SSO', 'Fournisseur SSO', 'Provedor SSO', 'Провайдер SSO', 'SSO-Anbieter', 'SSO 제공업체'],
  'Perlakuan Harga Pajak': ['Tax Pricing Treatment', '含税定价方式', 'Tratamiento de Impuestos', 'معالجة ضريبة السعر', 'Traitement Fiscal des Prix', 'Tratamento de Impostos', 'Расчёт НДС в цене', 'Steuerbehandlung', '세금 포함 방식'],
  'Pilih file': ['Choose file', '选择文件', 'Elegir archivo', 'اختر ملفاً', 'Choisir un fichier', 'Escolher arquivo', 'Выбрать файл', 'Datei wählen', '파일 선택'],
  'Pratinjau Pesan Terkirim': ['Sent Message Preview', '发送消息预览', 'Vista Previa del Mensaje', 'معاينة الرسالة المرسلة', 'Aperçu du Message', 'Prévia da Mensagem', 'Предпросмотр сообщения', 'Nachrichtenvorschau', '발송 메시지 미리보기'],
  'Standar Termin Pembelian PO': ['Default PO Payment Terms', '默认采购单账期', 'Plazo Estándar de Compras', 'شروط الدفع القياسية للشراء', 'Conditions d\'Achat Standard', 'Prazo Padrão de Compras', 'Условия оплаты закупок', 'Standard-Einkaufsziel', '기본 구매 결제 조건'],
  'Standar Termin Penagihan Sales': ['Default Sales Billing Terms', '默认销售账期', 'Plazo Estándar de Ventas', 'شروط الفوترة القياسية للمبيعات', 'Conditions de Vente Standard', 'Prazo Padrão de Vendas', 'Условия оплаты продаж', 'Standard-Verkaufsziel', '기본 매출 청구 조건'],
  'Subjek Pesan': ['Message Subject', '消息主题', 'Asunto del Mensaje', 'موضوع الرسالة', 'Objet du Message', 'Assunto da Mensagem', 'Тема сообщения', 'Betreff', '메시지 제목'],
  'Syarat & Ketentuan': ['Terms & Conditions', '条款与条件', 'Términos y Condiciones', 'الشروط والأحكام', 'Conditions Générales', 'Termos e Condições', 'Условия и положения', 'Bedingungen', '이용 약관'],
  'Tanggal Kunci Periode Terakhir': ['Last Locked Period Date', '最后关账锁定日期', 'Última Fecha Bloqueada', 'آخر تاريخ إقفال', 'Dernière Date Verrouillée', 'Última Data Bloqueada', 'Дата последнего закрытия', 'Letztes Sperrdatum', '최근 마감 잠금일'],
  'Target Margin': ['Target Margin', '目标利润率', 'Margen Objetivo', 'الهامش المستهدف', 'Marge Cible', 'Margem Alvo', 'Целевая маржа', 'Zielmarge', '목표 마진'],
  'Target Modul / Tabel Supabase': ['Target Module / Supabase Table', '目标模块 / Supabase 表', 'Módulo / Tabla Destino', 'الوحدة / الجدول المستهدف', 'Module / Table Cible', 'Módulo / Tabela Destino', 'Целевой модуль / таблица', 'Zielmodul / Tabelle', '대상 모듈 / Supabase 테이블'],
  'Termin Pembayaran Default': ['Default Payment Terms', '默认付款条件', 'Plazo de Pago Base', 'شروط الدفع الافتراضية', 'Conditions de Paiement', 'Prazo de Pagamento Padrão', 'Условия оплаты по умолч.', 'Standard-Zahlungsziel', '기본 결제 조건'],
  'Tier Harga': ['Price Tier', '价格层级', 'Nivel de Precio', 'فئة السعر', 'Palier Tarifaire', 'Faixa de Preço', 'Ценовой уровень', 'Preisstufe', '가격 등급'],
  'Tingkat (Level)': ['Level', '级别', 'Nivel', 'المستوى', 'Niveau', 'Nível', 'Уровень', 'Stufe', '단계 (레벨)'],
  'Toleransi Penerimaan Barang (±%)': ['Goods Receipt Tolerance (±%)', '收货容差 (±%)', 'Tolerancia de Recepción (±%)', 'تسامح استلام البضائع (±%)', 'Tolérance Réception (±%)', 'Tolerância Recebimento (±%)', 'Допуск приёмки (±%)', 'Wareneingangstoleranz (±%)', '입고 허용 오차 (±%)'],
  'Toleransi Terlambat': ['Late Tolerance', '迟到宽限时间', 'Tolerancia de Tardanza', 'سماحية التأخير', 'Tolérance de Retard', 'Tolerância de Atraso', 'Допуск опоздания', 'Verspätungstoleranz', '지각 허용 시간'],
  'Uji koneksi langsung ke seluruh tabel modul ERP di Supabase dan pantau log kesalahan teknis.': ['Test live connections to all ERP module tables in Supabase and monitor technical error logs.', '测试与 Supabase 中全部 ERP 模块表的实时连接并监控技术错误日志。', 'Prueba la conexión en vivo con todas las tablas ERP en Supabase.', 'اختبر الاتصال المباشر بجميع جداول ERP في Supabase وراقب الأخطاء التقنية.', 'Testez la connexion en direct aux tables Supabase et surveillez les erreurs.', 'Teste a conexão ao vivo com as tabelas Supabase e monitore erros técnicos.', 'Проверьте подключение ко всем таблицам ERP в Supabase и следите за ошибками.', 'Testen Sie Live-Verbindungen zu allen Supabase-Tabellen und Fehlerlogs.', 'Supabase의 모든 ERP 모듈 테이블 연결을 실시간으로 테스트하고 기술 오류 로그를 모니터링합니다.'],
  'Unduh arsip cadangan penuh dan tetapkan lama penyimpanan data historis.': ['Download full backup archives and configure historical data retention.', '下载完整备份归档并设置历史数据保留期限。', 'Descarga respaldos completos y define la retención de datos.', 'نزّل أرشيف النسخ الاحتياطي الكامل وحدد مدة الاحتفاظ بالبيانات.', 'Téléchargez les sauvegardes complètes et définissez la rétention.', 'Baixe backups completos e defina o tempo de retenção dos dados.', 'Скачивайте полные резервные копии и настройте срок хранения данных.', 'Laden Sie Voll-Backups herunter und legen Sie die Aufbewahrungsdauer fest.', '전체 백업 아카이브를 다운로드하고 과거 데이터 보관 기간을 설정합니다.'],
  'Wajib Approval di Atas': ['Approval Required Above', '超过此值需审批', 'Requiere Aprobación Sobre', 'موافقة مطلوبة فوق', 'Approbation Requise Au-Delà', 'Aprovação Obrigatória Acima', 'Согласование свыше', 'Genehmigung ab', '승인 필요 기준 초과'],
  'Nama tampilan muncul di header, Inbox, dan komentar. Nama legal bersifat resmi untuk payroll & dokumen.': ['Display name appears in header, Inbox, and comments. Legal name is official for payroll & documents.', '显示名称将出现在页眉、收件箱和评论中；法定姓名用于薪资和正式文件。', 'El nombre visible aparece en encabezado y mensajes; el legal es oficial para nómina.', 'يظهر اسم العرض في الرأس والوارد والتعليقات؛ الاسم القانوني للرواتب والمستندات.', 'Le nom d\'affichage apparaît dans l\'interface ; le nom légal sert à la paie.', 'O nome de exibição aparece na interface; o nome legal é oficial para folha.', 'Отображаемое имя видно в интерфейсе; официальное — для зарплаты и документов.', 'Anzeigename erscheint im Header & Posteingang; amtlicher Name für Lohn & Belege.', '표시 이름은 헤더, 받은편지함 및 댓글에 나타나며 법적 성명은 급여 및 공식 문서에 사용됩니다.'],
  'Dikelola oleh HR/Admin untuk dokumen resmi, jurnal, dan payroll.': ['Managed by HR/Admin for official documents, journals, and payroll.', '由 HR/管理员统一维护，用于正式文档、财务和薪资。', 'Gestionado por RR. HH./Admin para documentos oficiales y nómina.', 'تُدار بواسطة الموارد البشرية للمستندات الرسمية والرواتب.', 'Géré par les RH/Admin pour les documents officiels et la paie.', 'Gerenciado pelo RH/Admin para documentos oficiais e folha.', 'Управляется HR/Админом для официальных документов и зарплаты.', 'Verwaltet von HR/Admin für offizielle Dokumente und Lohn.', '공식 문서, 분개 및 급여를 위해 인사/관리자가 관리합니다.'],
  'Perubahan alamat email memerlukan verifikasi kata sandi saat ini dan konfirmasi OTP.': ['Email changes require current password verification and OTP confirmation.', '修改邮箱需要验证当前密码并完成 OTP 确认。', 'Cambiar el correo requiere contraseña actual y confirmación OTP.', 'يتطلب تغيير البريد الإلكتروني التحقق من كلمة المرور الحالية ورمز OTP.', 'Le changement d\'e-mail exige votre mot de passe actuel et un code OTP.', 'Alterar o e-mail exige senha atual e confirmação via OTP.', 'Смена email требует подтверждения текущего пароля и OTP-кода.', 'E-Mail-Änderung erfordert aktuelles Passwort und OTP-Bestätigung.', '이메일 변경 시 현재 비밀번호 확인 및 OTP 인증이 필요합니다.'],
  'Disimpan dalam format standar internasional E.164. Perubahan nomor memerlukan konfirmasi kata sandi & OTP.': ['Saved in international E.164 format. Changing number requires password & OTP confirmation.', '以国际标准 E.164 格式保存。修改手机号需密码与 OTP 确认。', 'Guardado en formato E.164. Cambiar el número requiere contraseña y OTP.', 'يُحفظ بصيغة E.164 الدولية. يتطلب التغيير كلمة المرور ورمز OTP.', 'Enregistré au format E.164. Le changement exige mot de passe et OTP.', 'Salvo no padrão E.164. Alterar o número exige senha e OTP.', 'Сохраняется в формате E.164. Смена номера требует пароль и OTP.', 'Gespeichert im E.164-Format. Änderung erfordert Passwort & OTP.', '국제 표준 E.164 형식으로 저장됩니다. 번호 변경 시 비밀번호 및 OTP 확인이 필요합니다.'],
  'Pantau perangkat yang sedang mengakses akun Anda dan cabut akses sesi yang tidak dikenali.': ['Monitor devices accessing your account and revoke unrecognized sessions.', '监控正在访问您账户的设备并注销不认识的会话。', 'Supervisa los dispositivos conectados y revoca sesiones desconocidas.', 'راقب الأجهزة المتصلة بحسابك وألغِ الجلسات غير المعروفة.', 'Surveillez les appareils connectés et révoquez les sessions inconnues.', 'Monitore dispositivos conectados e revogue sessões desconhecidas.', 'Отслеживайте активные устройства и завершайте незнакомые сессии.', 'Überwachen Sie verbundene Geräte und widerrufen Sie fremde Sitzungen.', '계정에 접속 중인 기기를 모니터링하고 알 수 없는 세션을 해제하세요.'],
  'Ubah Email Kerja': ['Change Work Email', '修改工作邮箱', 'Cambiar Correo Laboral', 'تغيير البريد الوظيفي', 'Changer l\'E-mail Pro', 'Alterar E-mail Corporativo', 'Сменить рабочий email', 'Dienst-E-Mail ändern', '업무 이메일 변경'],
  'Batalkan Perubahan': ['Cancel Changes', '取消更改', 'Cancelar Cambios', 'إلغاء التغييرات', 'Annuler les Changements', 'Cancelar Alterações', 'Отменить изменения', 'Änderungen verwerfen', '변경 취소'],
  'Alasan Koreksi': ['Correction Reason', '更正原因', 'Motivo de Corrección', 'سبب التصحيح', 'Motif de Correction', 'Motivo da Correção', 'Причина исправления', 'Korrekturgrund', '수정 사유'],
  'Nama Legal Saat Ini': ['Current Legal Name', '当前法定姓名', 'Nombre Legal Actual', 'الاسم القانوني الحالي', 'Nom Légal Actuel', 'Nome Legal Atual', 'Текущее официальное имя', 'Aktueller amtlicher Name', '현재 법적 성명'],
  'Nama Legal Usulan': ['Proposed Legal Name', '建议法定姓名', 'Nombre Legal Propuesto', 'الاسم القانوني المقترح', 'Nom Légal Proposé', 'Nome Legal Proposto', 'Новое официальное имя', 'Vorgeschlagener Name', '제안할 법적 성명'],
  'Email Kerja Baru': ['New Work Email', '新工作邮箱', 'Nuevo Correo Laboral', 'البريد الوظيفي الجديد', 'Nouvel E-mail Pro', 'Novo E-mail Corporativo', 'Новый рабочий email', 'Neue Dienst-E-Mail', '새 업무 이메일'],
  'Konfirmasi Kata Sandi Saat Ini': ['Confirm Current Password', '确认当前密码', 'Confirmar Contraseña Actual', 'تأكيد كلمة المرور الحالية', 'Confirmer Mot de Passe Actuel', 'Confirmar Senha Atual', 'Подтвердите текущий пароль', 'Aktuelles Passwort bestätigen', '현재 비밀번호 확인'],
  'Verifikasi Kata Sandi Saat Ini': ['Verify Current Password', '验证当前密码', 'Verificar Contraseña Actual', 'التحقق من كلمة المرور الحالية', 'Vérifier Mot de Passe Actuel', 'Verificar Senha Atual', 'Проверка текущего пароля', 'Aktuelles Passwort prüfen', '현재 비밀번호 인증'],
  'Ubah nama tampilan untuk mengaktifkan tombol simpan.': ['Edit display name to enable save button.', '修改显示名称以启用保存按钮。', 'Edita el nombre visible para habilitar guardar.', 'عدّل اسم العرض لتفعيل زر الحفظ.', 'Modifiez le nom pour activer l\'enregistrement.', 'Altere o nome para habilitar o botão salvar.', 'Измените имя, чтобы активировать сохранение.', 'Anzeigenamen ändern, um Speichern zu aktivieren.', '저장 버튼을 활성화하려면 표시 이름을 변경하세요.'],
  'Ubah preferensi visibilitas untuk menyimpan.': ['Change visibility preference to save.', '修改可见性设置后保存。', 'Cambia la visibilidad para guardar.', 'غيّر تفضيل الظهور للحفظ.', 'Modifiez la visibilité pour enregistrer.', 'Altere a visibilidade para salvar.', 'Измените видимость для сохранения.', 'Sichtbarkeit zum Speichern ändern.', '저장하려면 공개 설정을 변경하세요.'],
  'Menunggu verifikasi email kerja baru': ['Pending new work email verification', '等待验证新工作邮箱', 'Esperando verificación de correo laboral', 'بانتظار التحقق من البريد الوظيفي الجديد', 'En attente de vérification e-mail pro', 'Aguardando verificação do e-mail', 'Ожидание проверки рабочего email', 'Wartet auf Verifizierung der Dienst-E-Mail', '새 업무 이메일 인증 대기 중'],
  'Menunggu verifikasi email pemulihan': ['Pending recovery email verification', '等待验证备用邮箱', 'Esperando verificación de correo de recuperación', 'بانتظار التحقق من بريد الاسترداد', 'En attente de vérification e-mail de secours', 'Aguardando verificação do e-mail de recuperação', 'Ожидание проверки резервного email', 'Wartet auf Verifizierung der Wiederherstellungs-E-Mail', '복구 이메일 인증 대기 중'],
  'Menunggu verifikasi nomor baru': ['Pending new phone verification', '等待验证新手机号', 'Esperando verificación de nuevo número', 'بانتظار التحقق من الرقم الجديد', 'En attente de vérification du numéro', 'Aguardando verificação do novo número', 'Ожидание проверки нового номера', 'Wartet auf Verifizierung der neuen Nummer', '새 전화번호 인증 대기 중'],
  'Format JPG, PNG, atau WebP (maks. 2 MB). Dilengkapi crop 1:1 dan kompresi otomatis 256×256 px.': ['JPG, PNG, or WebP format (max 2 MB). Includes 1:1 crop and auto 256×256 px compression.', 'JPG、PNG 或 WebP 格式（最大 2 MB），支持 1:1 裁剪与 256×256 像素自动压缩。', 'Formato JPG, PNG o WebP (máx. 2 MB) con recorte 1:1 automático.', 'صيغة JPG أو PNG أو WebP (بحد أقصى 2 ميجا) مع قص 1:1 وضغط تلقائي.', 'Format JPG, PNG ou WebP (max 2 Mo) avec recadrage 1:1 automatique.', 'Formato JPG, PNG ou WebP (máx. 2 MB) com recorte 1:1 automático.', 'Формат JPG, PNG или WebP (до 2 МБ) с обрезкой 1:1 и сжатием.', 'JPG, PNG oder WebP (max. 2 MB) mit 1:1-Zuschnitt & Kompression.', 'JPG, PNG 또는 WebP 형식(최대 2MB). 1:1 자르기 및 256×256px 자동 압축을 지원합니다.'],
  'Geser foto untuk memposisikan wajah di dalam lingkaran crop 1:1.': ['Drag photo to position face inside the 1:1 crop circle.', '拖动照片将人像置于 1:1 圆形裁剪框内。', 'Arrastra la foto para centrar el rostro en el círculo 1:1.', 'اسحب الصورة لضبط الوجه داخل دائرة القص 1:1.', 'Faites glisser la photo pour centrer le visage dans le cercle 1:1.', 'Arraste a foto para posicionar o rosto no círculo 1:1.', 'Перетащите фото, чтобы разместить лицо в круге 1:1.', 'Foto ziehen, um das Gesicht im 1:1-Kreis auszurichten.', '사진을 드래그하여 얼굴을 1:1 원형 영역 안에 맞추세요.'],
  '2–60 karakter. Langsung memperbarui tampilan header ERP.': ['2–60 characters. Updates ERP header immediately.', '2–60 个字符，立即更新 ERP 顶栏显示。', '2–60 caracteres. Actualiza el encabezado al instante.', '2-60 حرفاً. يحدّث ترويسة النظام فوراً.', '2–60 caractères. Met à jour l\'en-tête immédiatement.', '2–60 caracteres. Atualiza o cabeçalho imediatamente.', '2–60 символов. Сразу обновляет шапку ERP.', '2–60 Zeichen. Aktualisiert den ERP-Header sofort.', '2~60자. ERP 헤더 표시가 즉시 업데이트됩니다.'],
  'Jika dinonaktifkan, nomor telepon hanya dapat dilihat oleh HR dan sistem keamanan akun.': ['If disabled, phone number is visible only to HR and account security.', '若关闭，手机号仅对 HR 及账户安全系统可见。', 'Si se desactiva, el número solo será visible para RR. HH. y seguridad.', 'عند التعطيل، يظهر رقم الهاتف للموارد البشرية وأمان الحساب فقط.', 'Si désactivé, visible uniquement par les RH et la sécurité.', 'Se desativado, visível apenas para RH e segurança.', 'Если отключено, номер виден только HR и службе безопасности.', 'Falls deaktiviert, nur für HR und Kontosicherheit sichtbar.', '비활성화하면 전화번호는 인사팀 및 계정 보안 시스템에만 표시됩니다.'],
  'Wajib berbeda dari email kerja. Dipakai untuk pemulihan akun jika email kerja bermasalah.': ['Must differ from work email. Used for account recovery if work email is inaccessible.', '必须与工作邮箱不同，用于工作邮箱异常时恢复账户。', 'Debe ser distinto al correo laboral. Se usa para recuperar la cuenta.', 'يجب أن يختلف عن البريد الوظيفي، ويُستخدم لاسترداد الحساب.', 'Doit différer de l\'e-mail pro. Utilisé pour récupérer le compte.', 'Deve ser diferente do e-mail corporativo. Usado para recuperação.', 'Должен отличаться от рабочего. Используется для восстановления доступа.', 'Muss sich von Dienst-E-Mail unterscheiden. Für Kontowiederherstellung.', '업무 이메일과 달라야 하며 계정 복구에 사용됩니다.'],
  'Ketik ulang kata sandi baru untuk konfirmasi.': ['Re-type new password to confirm.', '请再次输入新密码以确认。', 'Vuelve a escribir la nueva contraseña.', 'أعد كتابة كلمة المرور الجديدة للتأكيد.', 'Saisissez à nouveau le nouveau mot de passe.', 'Digite novamente a nova senha para confirmar.', 'Повторите новый пароль для подтверждения.', 'Neues Passwort zur Bestätigung wiederholen.', '확인을 위해 새 비밀번호를 다시 입력하세요.'],
  'setelah kata sandi diubah (sesi ini tetap aktif)': ['after password change (this session stays active)', '修改密码后（当前会话保持活跃）', 'tras cambiar la contraseña (esta sesión sigue activa)', 'بعد تغيير كلمة المرور (تبقى هذه الجلسة نشطة)', 'après changement (cette session reste active)', 'após alterar a senha (esta sessão permanece ativa)', 'после смены пароля (текущая сессия активна)', 'nach Passwortänderung (diese Sitzung bleibt aktiv)', '비밀번호 변경 후 (현재 세션 유지)'],
  'SSO Aktif': ['SSO Active', 'SSO 已启用', 'SSO Activo', 'SSO نشط', 'SSO Actif', 'SSO Ativo', 'SSO активен', 'SSO aktiv', 'SSO 활성'],
  'Dikelola SSO': ['Managed by SSO', '由 SSO 管理', 'Gestionado por SSO', 'يُدار عبر SSO', 'Géré par SSO', 'Gerenciado por SSO', 'Управляется SSO', 'Über SSO verwaltet', 'SSO 관리'],
  'Kata Sandi Akun (SSO)': ['Account Password (SSO)', '账户密码 (SSO)', 'Contraseña de Cuenta (SSO)', 'كلمة مرور الحساب (SSO)', 'Mot de Passe du Compte (SSO)', 'Senha da Conta (SSO)', 'Пароль аккаунта (SSO)', 'Kontopasswort (SSO)', '계정 비밀번호 (SSO)'],
  'Tambah': ['Add', '添加', 'Añadir', 'إضافة', 'Ajouter', 'Adicionar', 'Добавить', 'Hinzufügen', '추가'],
  'Tambah Nomor': ['Add Number', '添加号码', 'Añadir Número', 'إضافة رقم', 'Ajouter un Numéro', 'Adicionar Número', 'Добавить номер', 'Nummer hinzufügen', '번호 추가'],
  'Ubah Nomor': ['Change Number', '修改号码', 'Cambiar Número', 'تغيير الرقم', 'Modifier le Numéro', 'Alterar Número', 'Изменить номер', 'Nummer ändern', '번호 변경'],
  'Tambah Nomor Telepon / WhatsApp': ['Add Phone Number / WhatsApp', '添加手机号 / WhatsApp', 'Añadir Teléfono / WhatsApp', 'إضافة رقم الهاتف / واتساب', 'Ajouter un Téléphone / WhatsApp', 'Adicionar Telefone / WhatsApp', 'Добавить телефон / WhatsApp', 'Telefon / WhatsApp hinzufügen', '전화번호 / WhatsApp 추가'],
  'Ubah Nomor Telepon / WhatsApp': ['Change Phone Number / WhatsApp', '修改手机号 / WhatsApp', 'Cambiar Teléfono / WhatsApp', 'تغيير رقم الهاتف / واتساب', 'Modifier le Téléphone / WhatsApp', 'Alterar Telefone / WhatsApp', 'Изменить телефон / WhatsApp', 'Telefon / WhatsApp ändern', '전화번호 / WhatsApp 변경'],
  'Nomor Telepon / WhatsApp (Format E.164)': ['Phone Number / WhatsApp (E.164 Format)', '手机号 / WhatsApp（E.164 格式）', 'Teléfono / WhatsApp (Formato E.164)', 'رقم الهاتف / واتساب (تنسيق E.164)', 'Téléphone / WhatsApp (Format E.164)', 'Telefone / WhatsApp (Formato E.164)', 'Телефон / WhatsApp (Формат E.164)', 'Telefon / WhatsApp (E.164-Format)', '전화번호 / WhatsApp (E.164 형식)'],
  'Pilih dari 196 negara dan simpan dalam format internasional E.164 (mis. +6281234567890).': ['Choose from 196 countries and save in international E.164 format (e.g. +6281234567890).', '从 196 个国家中选择并以国际 E.164 格式保存（如 +6281234567890）。', 'Elige entre 196 países y guarda en formato internacional E.164 (ej. +6281234567890).', 'اختر من بين 196 دولة واحفظه بصيغة E.164 الدولية (مثال: +6281234567890).', 'Choisissez parmi 196 pays et enregistrez au format international E.164 (ex. +6281234567890).', 'Escolha entre 196 países e salve no formato internacional E.164 (ex. +6281234567890).', 'Выберите из 196 стран и сохраните в международном формате E.164 (напр. +6281234567890).', 'Wählen Sie aus 196 Ländern im internationalen E.164-Format (z. B. +6281234567890).', '196개국 중 선택하여 국제 E.164 형식(예: +6281234567890)으로 저장합니다.'],
  'Format E.164 aktif (contoh: +6281234567890).': ['Active E.164 format (e.g. +6281234567890).', '当前 E.164 格式（例如：+6281234567890）。', 'Formato E.164 activo (ej.: +6281234567890).', 'صيغة E.164 النشطة (مثال: +6281234567890).', 'Format E.164 actif (ex. : +6281234567890).', 'Formato E.164 ativo (ex.: +6281234567890).', 'Активный формат E.164 (напр.: +6281234567890).', 'Aktives E.164-Format (z. B.: +6281234567890).', '활성 E.164 형식(예: +6281234567890).'],
  'Kirim OTP': ['Send OTP', '发送 OTP', 'Enviar OTP', 'إرسال رمز OTP', 'Envoyer OTP', 'Enviar OTP', 'Отправить OTP', 'OTP senden', 'OTP 전송'],
  'Cari nama negara atau kode (contoh: Indonesia, +62)...': ['Search country name or code (e.g. Indonesia, +62)...', '搜索国家名称或区号（例如：中国、+86）...', 'Buscar nombre de país o código (ej. España, +34)...', 'ابحث عن اسم الدولة أو الرمز (مثال: السعودية، +966)...', 'Rechercher un pays ou un indicatif (ex. France, +33)...', 'Pesquisar país ou código (ex. Brasil, +55)...', 'Поиск страны или кода (напр. Россия, +7)...', 'Ländername oder Vorwahl suchen (z. B. Deutschland, +49)...', '국가명 또는 국가 코드 검색(예: 대한민국, +82)...'],
  'Negara tidak ditemukan': ['Country not found', '未找到国家', 'País no encontrado', 'لم يتم العثور على الدولة', 'Pays introuvable', 'País não encontrado', 'Страна не найдена', 'Land nicht gefunden', '국가를 찾을 수 없습니다'],
  'Bersihkan pencarian': ['Clear search', '清除搜索', 'Limpiar búsqueda', 'مسح البحث', 'Effacer la recherche', 'Limpar pesquisa', 'Очистить поиск', 'Suche löschen', '검색 지우기'],
  'Bersihkan': ['Clear', '清除', 'Limpiar', 'مسح', 'Effacer', 'Limpar', 'Очистить', 'Löschen', '지우기'],
  'Crop Foto Profil (1:1)': ['Crop Profile Photo (1:1)', '裁剪头像 (1:1)', 'Recortar Foto de Perfil (1:1)', 'قص صورة الملف الشخصي (1:1)', 'Recadrer la Photo de Profil (1:1)', 'Recortar Foto de Perfil (1:1)', 'Обрезка фото профиля (1:1)', 'Profilfoto zuschneiden (1:1)', '프로필 사진 자르기 (1:1)'],
  'Simpan Foto': ['Save Photo', '保存照片', 'Guardar Foto', 'حفظ الصورة', 'Enregistrer la Photo', 'Salvar Foto', 'Сохранить фото', 'Foto speichern', '사진 저장'],
  'Ajukan Koreksi Nama Legal': ['Request Legal Name Correction', '申请更正法定姓名', 'Solicitar Corrección de Nombre Legal', 'طلب تصحيح الاسم القانوني', 'Demander une Correction du Nom Légal', 'Solicitar Correção do Nome Legal', 'Запрос исправления официального имени', 'Korrektur des amtlichen Namens beantragen', '법적 성명 정정 요청'],
  'Kirim Pengajuan': ['Submit Request', '提交申请', 'Enviar Solicitud', 'إرسال الطلب', 'Envoyer la Demande', 'Enviar Solicitação', 'Отправить запрос', 'Antrag senden', '요청 제출'],
  'Sesuai KTP / dokumen resmi': ['As shown on ID / official document', '与身份证/官方证件一致', 'Según documento oficial de identidad', 'حسب الهوية / الوثيقة الرسمية', 'Selon pièce d\'identité officielle', 'Conforme documento oficial', 'Согласно паспорту / документу', 'Gemäß Ausweis / offiziellem Dokument', '신분증/공식 문서 기준'],
  'Contoh: Koreksi ejaan sesuai KTP terbaru': ['Example: Spelling correction per latest ID', '例如：根据最新证件更正拼写', 'Ej.: Corrección de ortografía según documento', 'مثال: تصحيح الإملاء حسب الهوية', 'Ex. : Correction orthographique selon pièce d\'identité', 'Ex.: Correção ortográfica conforme documento', 'Напр.: Исправление написания по паспорту', 'z. B.: Schreibweise gemäß Ausweis korrigieren', '예: 최신 신분증 기준 철자 정정'],
  'Masukkan kata sandi login Anda': ['Enter your login password', '请输入您的登录密码', 'Ingresa tu contraseña de inicio de sesión', 'أدخل كلمة مرور تسجيل الدخول', 'Saisissez votre mot de passe de connexion', 'Digite sua senha de login', 'Введите пароль для входа', 'Geben Sie Ihr Anmeldepasswort ein', '로그인 비밀번호를 입력하세요'],
  'Email lama tetap aktif hingga email baru terverifikasi lewat kode OTP.': ['Your current email stays active until the new email is verified via OTP.', '在新邮箱通过 OTP 验证前，原邮箱仍保持有效。', 'El correo actual seguirá activo hasta verificar el nuevo mediante OTP.', 'يظل البريد القديم نشطاً حتى يتم التحقق من الجديد عبر OTP.', 'L\'ancien e-mail reste actif jusqu\'à vérification du nouveau par OTP.', 'O e-mail antigo permanece ativo até o novo ser verificado via OTP.', 'Старый email активен до подтверждения нового через OTP.', 'Die alte E-Mail bleibt aktiv, bis die neue per OTP bestätigt wurde.', '새 이메일이 OTP로 인증될 때까지 기존 이메일은 활성 상태로 유지됩니다.'],
  'Tambah Email Pemulihan': ['Add Recovery Email', '添加备用邮箱', 'Añadir Correo de Recuperación', 'إضافة بريد الاسترداد', 'Ajouter un E-mail de Secours', 'Adicionar E-mail de Recuperação', 'Добавить резервный email', 'Wiederherstellungs-E-Mail hinzufügen', '복구 이메일 추가'],
  'Ubah Email Pemulihan': ['Change Recovery Email', '修改备用邮箱', 'Cambiar Correo de Recuperación', 'تغيير بريد الاسترداد', 'Modifier l\'E-mail de Secours', 'Alterar E-mail de Recuperação', 'Изменить резервный email', 'Wiederherstellungs-E-Mail ändern', '복구 이메일 변경'],
  'Hapus Email Pemulihan': ['Remove Recovery Email', '删除备用邮箱', 'Eliminar Correo de Recuperación', 'حذف بريد الاسترداد', 'Supprimer l\'E-mail de Secours', 'Remover E-mail de Recuperação', 'Удалить резервный email', 'Wiederherstellungs-E-Mail entfernen', '복구 이메일 삭제'],
  'Hapus Email': ['Remove Email', '删除邮箱', 'Eliminar Correo', 'حذف البريد', 'Supprimer l\'E-mail', 'Remover E-mail', 'Удалить email', 'E-Mail entfernen', '이메일 삭제'],
  'Konfirmasi kata sandi saat ini untuk menghapus email pemulihan dari akun Anda.': ['Confirm your current password to remove the recovery email from your account.', '请确认当前密码以从账户中移除备用邮箱。', 'Confirma tu contraseña actual para eliminar el correo de recuperación.', 'أكّد كلمة المرور الحالية لإزالة بريد الاسترداد من حسابك.', 'Confirmez votre mot de passe actuel pour supprimer l\'e-mail de secours.', 'Confirme sua senha atual para remover o e-mail de recuperação.', 'Подтвердите текущий пароль, чтобы удалить резервный email.', 'Bestätigen Sie Ihr aktuelles Passwort, um die Wiederherstellungs-E-Mail zu entfernen.', '계정에서 복구 이메일을 삭제하려면 현재 비밀번호를 확인하세요.'],
  'Verifikasi': ['Verify', '验证', 'Verificar', 'تحقق', 'Vérifier', 'Verificar', 'Подтвердить', 'Verifizieren', '인증'],
  'Kirim Ulang': ['Resend', '重新发送', 'Reenviar', 'إعادة إرسال', 'Renvoyer', 'Reenviar', 'Отправить повторно', 'Erneut senden', '재전송'],
  'Tambah Email': ['Add Email', '添加邮箱', 'Añadir Correo', 'إضافة بريد', 'Ajouter un E-mail', 'Adicionar E-mail', 'Добавить email', 'E-Mail hinzufügen', '이메일 추가'],
  'Terverifikasi': ['Verified', '已验证', 'Verificado', 'تم التحقق', 'Vérifié', 'Verificado', 'Подтверждено', 'Verifiziert', '인증됨'],
  'Belum Diverifikasi': ['Unverified', '未验证', 'Sin Verificar', 'غير متحقق', 'Non Vérifié', 'Não Verificado', 'Не подтверждено', 'Nicht verifiziert', '미인증'],
  'Belum diatur': ['Not set', '未设置', 'No configurado', 'غير مضبوط', 'Non défini', 'Não definido', 'Не указано', 'Nicht festgelegt', '미설정'],
  'Ajukan Koreksi': ['Request Correction', '申请更正', 'Solicitar Corrección', 'طلب تصحيح', 'Demander Correction', 'Solicitar Correção', 'Запросить исправление', 'Korrektur anfragen', '정정 요청'],
  'Ganti & Crop Foto': ['Change & Crop Photo', '更换并裁剪照片', 'Cambiar y Recortar Foto', 'تغيير وقص الصورة', 'Changer et Recadrer', 'Alterar e Recortar Foto', 'Сменить и обрезать фото', 'Foto ändern & zuschneiden', '사진 변경 및 자르기'],
  'Unggah & Crop Foto': ['Upload & Crop Photo', '上传并裁剪照片', 'Subir y Recortar Foto', 'رفع وقص الصورة', 'Téléverser et Recadrer', 'Enviar e Recortar Foto', 'Загрузить и обрезать фото', 'Foto hochladen & zuschneiden', '사진 업로드 및 자르기'],
  'Foto profil kustom aktif dan langsung tampil di header ERP.': ['Custom profile photo is active and displayed immediately in the ERP header.', '自定义头像已启用，并即时显示在 ERP 顶栏。', 'La foto de perfil personalizada está activa en el encabezado del ERP.', 'صورة الملف الشخصي المخصصة نشطة وتظهر فوراً في شريط النظام.', 'La photo de profil personnalisée est active dans l\'en-tête ERP.', 'A foto de perfil personalizada está ativa no cabeçalho do ERP.', 'Пользовательское фото профиля активно и отображается в шапке ERP.', 'Benutzerdefiniertes Profilfoto ist aktiv und erscheint sofort im ERP-Header.', '사용자 지정 프로필 사진이 활성화되어 ERP 헤더에 즉시 표시됩니다.'],
  'Menggunakan avatar inisial otomatis dengan warna konsisten.': ['Using automatic initial avatar with consistent color.', '使用颜色一致的自动首字母头像。', 'Usando avatar automático de iniciales con color consistente.', 'استخدام صورة أحرف أولى تلقائية بلون ثابت.', 'Utilisation d\'un avatar d\'initiales automatique.', 'Usando avatar automático de iniciais com cor consistente.', 'Используется автоматический аватар с инициалами.', 'Automatischer Initialen-Avatar mit einheitlicher Farbe aktiv.', '일관된 색상의 자동 이니셜 아바타를 사용 중입니다.'],
  'Format Jam & Penanggalan (Khusus Client)': ['Clock & Date Format (Client Only)', '时钟与日期格式（仅当前账户）', 'Formato de Hora y Fecha (Solo Cliente)', 'تنسيق الوقت والتاريخ (للعميل فقط)', 'Format Heure et Date (Client Uniquement)', 'Formato de Hora e Data (Somente Cliente)', 'Формат времени и даты (только клиент)', 'Uhrzeit- & Datumsformat (Nur Client)', '시간 및 날짜 형식 (클라이언트 전용)'],
  'Ubah format tampilan jam digital dan penanggalan di seluruh halaman ERP untuk akun Anda. Waktu disinkronkan secara otomatis mengikuti gabungan jaringan dan perangkat Anda.': ['Customize how the digital clock and date appear across all ERP pages for your account. Time automatically syncs using both network and your device.', '为您的账户自定义所有 ERP 页面的数字时钟与日期显示格式。时间将自动结合网络与您的设备进行同步。', 'Personaliza el formato del reloj digital y la fecha en todo el ERP para tu cuenta. La hora se sincroniza automáticamente con la red y tu dispositivo.', 'خصّص تنسيق الساعة الرقمية والتاريخ في جميع صفحات النظام لحسابك. تتم مزامنة الوقت تلقائياً عبر الشبكة وجهازك.', 'Personnalisez l\'affichage de l\'horloge numérique et de la date sur tout l\'ERP pour votre compte. L\'heure est synchronisée entre le réseau et votre appareil.', 'Personalize o formato do relógio digital e da data em todo o ERP para sua conta. A hora sincroniza automaticamente entre rede e dispositivo.', 'Настройте формат цифровых часов и даты на всех страницах ERP для вашего аккаунта. Время синхронизируется по сети и устройству.', 'Passen Sie das Format der Digitaluhr und des Datums auf allen ERP-Seiten für Ihr Konto an. Die Zeit wird über Netzwerk und Gerät synchronisiert.', '계정의 모든 ERP 페이지에 표시되는 디지털 시계 및 날짜 형식을 설정합니다. 시간은 네트워크와 기기를 결합하여 자동 동기화됩니다.'],
  'Pratinjau Waktu Real-Time': ['Real-Time Clock Preview', '实时时间预览', 'Vista Previa en Tiempo Real', 'معاينة الوقت الفعلي', 'Aperçu en Temps Réel', 'Prévia em Tempo Real', 'Предпросмотр времени', 'Echtzeit-Vorschau', '실시간 시간 미리보기'],
  'Sinkronisasi Jaringan + Perangkat': ['Network + Device Synced', '网络 + 设备已同步', 'Sincronizado Red + Dispositivo', 'متزامن مع الشبكة والجهاز', 'Synchronisé Réseau + Appareil', 'Sincronizado Rede + Dispositivo', 'Синхронизация Сеть + Устройство', 'Netzwerk + Gerät synchronisiert', '네트워크 + 기기 동기화됨'],
  'Waktu Perangkat Lokal': ['Local Device Time', '本地设备时间', 'Hora del Dispositivo Local', 'وقت الجهاز المحلي', 'Heure Locale de l\'Appareil', 'Hora do Dispositivo Local', 'Локальное время устройства', 'Lokale Gerätezeit', '로컬 기기 시간'],
  'Format Jam': ['Time Format', '时间格式', 'Formato de Hora', 'تنسيق الوقت', 'Format de l\'Heure', 'Formato de Hora', 'Формат времени', 'Zeitformat', '시간 형식'],
  '24 Jam (14:07:16)': ['24-Hour (14:07:16)', '24 小时制 (14:07:16)', '24 Horas (14:07:16)', '24 ساعة (14:07:16)', '24 Heures (14:07:16)', '24 Horas (14:07:16)', '24 часа (14:07:16)', '24-Stunden (14:07:16)', '24시간제 (14:07:16)'],
  '12 Jam (02:07:16 PM)': ['12-Hour (02:07:16 PM)', '12 小时制 (02:07:16 PM)', '12 Horas (02:07:16 PM)', '12 ساعة (02:07:16 PM)', '12 Heures (02:07:16 PM)', '12 Horas (02:07:16 PM)', '12 часов (02:07:16 PM)', '12-Stunden (02:07:16 PM)', '12시간제 (02:07:16 PM)'],
  'Tampilan Detik': ['Seconds Display', '秒数显示', 'Mostrar Segundos', 'عرض الثواني', 'Affichage des Secondes', 'Exibição de Segundos', 'Отображение секунд', 'Sekundenanzeige', '초 표시'],
  'Tampilkan Detik (JJ:MM:DD)': ['Show Seconds (HH:MM:SS)', '显示秒数 (HH:MM:SS)', 'Mostrar Segundos (HH:MM:SS)', 'إظهار الثواني (HH:MM:SS)', 'Afficher les Secondes (HH:MM:SS)', 'Mostrar Segundos (HH:MM:SS)', 'Показывать секунды (ЧЧ:ММ:СС)', 'Sekunden anzeigen (HH:MM:SS)', '초 표시 (HH:MM:SS)'],
  'Tanpa Detik (JJ:MM)': ['Hide Seconds (HH:MM)', '隐藏秒数 (HH:MM)', 'Ocultar Segundos (HH:MM)', 'إخفاء الثواني (HH:MM)', 'Masquer les Secondes (HH:MM)', 'Ocultar Segundos (HH:MM)', 'Без секунд (ЧЧ:ММ)', 'Ohne Sekunden (HH:MM)', '초 숨기기 (HH:MM)'],
  'Format Penanggalan': ['Date Format', '日期格式', 'Formato de Fecha', 'تنسيق التاريخ', 'Format de Date', 'Formato de Data', 'Формат даты', 'Datumsformat', '날짜 형식'],
  'Lengkap (Rabu, 23 Desember 2026)': ['Full (Wednesday, 23 December 2026)', '完整（2026年12月23日星期三）', 'Completo (miércoles, 23 de diciembre de 2026)', 'كامل (الأربعاء، 23 ديسمبر 2026)', 'Complet (mercredi 23 décembre 2026)', 'Completo (quarta-feira, 23 de dezembro de 2026)', 'Полный (среда, 23 декабря 2026)', 'Vollständig (Mittwoch, 23. Dezember 2026)', '전체 (2026년 12월 23일 수요일)'],
  'Singkat (Rab, 23 Des 2026)': ['Short (Wed, 23 Dec 2026)', '简短（2026年12月23日周三）', 'Corto (mié, 23 dic 2026)', 'مختصر (الأربعاء، 23 ديسمبر 2026)', 'Court (mer. 23 déc. 2026)', 'Curto (qua., 23 de dez. de 2026)', 'Краткий (ср, 23 дек. 2026)', 'Kurz (Mi., 23. Dez. 2026)', '간략 (2026년 12월 23일 (수))'],
  'Hari + DD/MM/YYYY (Rabu, 23/12/2026)': ['Day + DD/MM/YYYY (Wednesday, 23/12/2026)', '星期 + 日/月/年 (23/12/2026)', 'Día + DD/MM/AAAA (miércoles, 23/12/2026)', 'اليوم + DD/MM/YYYY (الأربعاء، 23/12/2026)', 'Jour + JJ/MM/AAAA (mercredi, 23/12/2026)', 'Dia + DD/MM/AAAA (quarta-feira, 23/12/2026)', 'День + ДД/ММ/ГГГГ (среда, 23/12/2026)', 'Tag + TT/MM/JJJJ (Mittwoch, 23/12/2026)', '요일 + DD/MM/YYYY (수요일, 23/12/2026)'],
  'Hari + MM/DD/YYYY (Rabu, 12/23/2026)': ['Day + MM/DD/YYYY (Wednesday, 12/23/2026)', '星期 + 月/日/年 (12/23/2026)', 'Día + MM/DD/AAAA (miércoles, 12/23/2026)', 'اليوم + MM/DD/YYYY (الأربعاء، 12/23/2026)', 'Jour + MM/JJ/AAAA (mercredi, 12/23/2026)', 'Dia + MM/DD/AAAA (quarta-feira, 12/23/2026)', 'День + ММ/ДД/ГГГГ (среда, 12/23/2026)', 'Tag + MM/TT/JJJJ (Mittwoch, 12/23/2026)', '요일 + MM/DD/YYYY (수요일, 12/23/2026)'],
  'Hari + YYYY-MM-DD (Rabu, 2026-12-23)': ['Day + YYYY-MM-DD (Wednesday, 2026-12-23)', '星期 + 年-月-日 (2026-12-23)', 'Día + AAAA-MM-DD (miércoles, 2026-12-23)', 'اليوم + YYYY-MM-DD (الأربعاء، 2026-12-23)', 'Jour + AAAA-MM-JJ (mercredi, 2026-12-23)', 'Dia + AAAA-MM-DD (quarta-feira, 2026-12-23)', 'День + ГГГГ-ММ-ДД (среда, 2026-12-23)', 'Tag + JJJJ-MM-TT (Mittwoch, 2026-12-23)', '요일 + YYYY-MM-DD (수요일, 2026-12-23)'],
  'Kapital': ['Uppercase', '大写字母', 'Mayúsculas', 'أحرف كبيرة', 'Majuscules', 'Maiúsculas', 'Заглавные', 'Großbuchstaben', '대문자'],
  'Wajibkan kombinasi huruf kapital, angka, dan karakter khusus pada kata sandi baru.': ['Require a combination of uppercase letters, numbers, and special characters for new passwords.', '要求新密码包含大写字母、数字和特殊字符的组合。', 'Exigir una combinación de mayúsculas, números y caracteres especiales en contraseñas nuevas.', 'إلزام استخدام مزيج من الأحرف الكبيرة والأرقام والرموز الخاصة في كلمات المرور الجديدة.', 'Exiger une combinaison de majuscules, chiffres et caractères spéciaux pour les nouveaux mots de passe.', 'Exigir combinação de letras maiúsculas, números e caracteres especiais em novas senhas.', 'Требовать сочетание заглавных букв, цифр и спецсимволов для новых паролей.', 'Kombination aus Großbuchstaben, Zahlen und Sonderzeichen für neue Passwörter vorschreiben.', '새 비밀번호에 대문자, 숫자 및 특수문자 조합을 필수로 지정합니다.'],
  'Mewajibkan kode OTP aplikasi autentikator saat login untuk akun berhak akses tinggi.': ['Require authenticator app OTP codes at login for high-privilege accounts.', '要求高权限账户登录时输入身份验证器应用的 OTP 验证码。', 'Exigir códigos OTP de aplicación autenticadora al iniciar sesión para cuentas con altos privilegios.', 'إلزام رموز OTP من تطبيق المصادقة عند تسجيل الدخول للحسابات ذات الصلاحيات العالية.', 'Exiger un code OTP d\'application d\'authentification à la connexion pour les comptes privilégiés.', 'Exigir código OTP de aplicativo autenticador no login para contas de alto privilégio.', 'Требовать OTP-код из приложения-аутентификатора при входе для привилегированных аккаунтов.', 'OTP-Code einer Authenticator-App bei der Anmeldung für hochprivilegierte Konten erzwingen.', '높은 권한의 계정 로그인 시 인증 앱 OTP 코드를 필수로 요구합니다.'],
  'Izinkan login terpusat melalui Google Workspace, Microsoft Entra ID, atau Okta.': ['Allow centralized login via Google Workspace, Microsoft Entra ID, or Okta.', '允许通过 Google Workspace、Microsoft Entra ID 或 Okta 进行集中登录。', 'Permitir inicio de sesión centralizado mediante Google Workspace, Microsoft Entra ID u Okta.', 'السماح بتسجيل الدخول المركزي عبر Google Workspace أو Microsoft Entra ID أو Okta.', 'Autoriser la connexion centralisée via Google Workspace, Microsoft Entra ID ou Okta.', 'Permitir login centralizado via Google Workspace, Microsoft Entra ID ou Okta.', 'Разрешить централизованный вход через Google Workspace, Microsoft Entra ID или Okta.', 'Zentrale Anmeldung über Google Workspace, Microsoft Entra ID oder Okta zulassen.', 'Google Workspace, Microsoft Entra ID 또는 Okta를 통한 중앙 로그인을 허용합니다.'],
  '0 = tidak kedaluwarsa': ['0 = never expires', '0 = 永不过期', '0 = nunca expira', '0 = لا تنتهي صلاحيتها', '0 = n\'expire jamais', '0 = nunca expira', '0 = бессрочно', '0 = läuft nie ab', '0 = 만료 안 함'],
  '0 = nonaktif, mis. 60 menit': ['0 = disabled, e.g. 60 minutes', '0 = 禁用，例如 60 分钟', '0 = desactivado, ej. 60 minutos', '0 = معطل، مثال: 60 دقيقة', '0 = désactivé, ex. 60 minutes', '0 = desativado, ex. 60 minutos', '0 = отключено, напр. 60 минут', '0 = deaktiviert, z. B. 60 Minuten', '0 = 비활성화, 예: 60분'],
  'Harus antara 6–32 karakter.': ['Must be between 6–32 characters.', '必须为 6–32 个字符。', 'Debe tener entre 6 y 32 caracteres.', 'يجب أن يكون بين 6 و32 حرفاً.', 'Doit contenir entre 6 et 32 caractères.', 'Deve ter entre 6 e 32 caracteres.', 'Должно быть от 6 до 32 символов.', 'Muss zwischen 6 und 32 Zeichen liegen.', '6~32자 사이여야 합니다.'],
  'Daftar IP / CIDR Diizinkan (pisahkan dengan koma atau baris baru)': ['Allowed IP / CIDR List (separate with commas or new lines)', '允许的 IP / CIDR 列表（用逗号或换行分隔）', 'Lista de IP / CIDR permitidos (separar con comas o saltos de línea)', 'قائمة عناوين IP / CIDR المسموح بها (افصل بفاصلة أو سطر جديد)', 'Liste IP / CIDR autorisée (séparée par des virgules ou retours à la ligne)', 'Lista de IPs / CIDR permitidos (separe por vírgula ou quebra de linha)', 'Список разрешённых IP / CIDR (через запятую или с новой строки)', 'Zulässige IP / CIDR-Liste (durch Kommas oder Zeilenumbrüche trennen)', '허용된 IP / CIDR 목록 (쉼표 또는 줄바꿈으로 구분)'],
  'Masukkan minimal satu IP valid saat fitur pembatasan IP aktif.': ['Enter at least one valid IP when IP restriction is enabled.', '启用 IP 限制时请至少输入一个有效 IP。', 'Ingresa al menos una IP válida cuando la restricción esté activa.', 'أدخل عنوان IP صالحاً واحداً على الأقل عند تفعيل التقييد.', 'Saisissez au moins une adresse IP valide lorsque la restriction est active.', 'Insira pelo menos um IP válido quando a restrição estiver ativa.', 'Укажите хотя бы один корректный IP при включённом ограничении.', 'Geben Sie mindestens eine gültige IP an, wenn die Beschränkung aktiv ist.', 'IP 제한이 활성화된 경우 유효한 IP를 하나 이상 입력하세요.'],
  'Hapus Pengguna Permanen': ['Delete User Permanently', '永久删除用户', 'Eliminar Usuario Permanentemente', 'حذف المستخدم نهائياً', 'Supprimer l\'Utilisateur Définitivement', 'Excluir Usuário Permanentemente', 'Удалить пользователя навсегда', 'Benutzer dauerhaft löschen', '사용자 영구 삭제'],
  'Hapus Permanen': ['Delete Permanently', '永久删除', 'Eliminar Permanentemente', 'حذف نهائي', 'Supprimer Définitivement', 'Excluir Permanentemente', 'Удалить навсегда', 'Dauerhaft löschen', '영구 삭제'],
  'Tindakan Permanen': ['Permanent Action', '永久操作', 'Acción Permanente', 'إجراء دائم', 'Action Permanente', 'Ação Permanente', 'Необратимое действие', 'Dauerhafte Aktion', '영구 작업'],
  'Ketik alamat email pengguna untuk konfirmasi': ['Type the user email address to confirm', '输入用户邮箱地址以确认', 'Escribe el correo del usuario para confirmar', 'اكتب البريد الإلكتروني للمستخدم للتأكيد', 'Saisissez l\'adresse e-mail de l\'utilisateur pour confirmer', 'Digite o e-mail do usuário para confirmar', 'Введите email пользователя для подтверждения', 'Geben Sie die E-Mail-Adresse des Benutzers zur Bestätigung ein', '확인을 위해 사용자 이메일 주소를 입력하세요'],
  'Email konfirmasi tidak cocok.': ['Confirmation email does not match.', '确认邮箱不匹配。', 'El correo de confirmación no coincide.', 'البريد الإلكتروني للتأكيد غير متطابق.', 'L\'e-mail de confirmation ne correspond pas.', 'O e-mail de confirmação não confere.', 'Email подтверждения не совпадает.', 'Bestätigungs-E-Mail stimmt nicht überein.', '확인 이메일이 일치하지 않습니다.'],
  'Peran Baru': ['New Role', '新建角色', 'Nuevo Rol', 'دور جديد', 'Nouveau Rôle', 'Novo Perfil', 'Новая роль', 'Neue Rolle', '새 역할'],
  'Setiap menu memiliki hak akses tersendiri sesuai fitur yang tersedia di menu tersebut.': ['Each menu has its own permissions tailored to the features available in that menu.', '每个菜单均根据其可用功能拥有独立的访问权限。', 'Cada menú tiene sus propios permisos según sus funciones disponibles.', 'لكل قائمة صلاحيات خاصة بها حسب الميزات المتاحة فيها.', 'Chaque menu dispose de ses propres autorisations selon ses fonctionnalités.', 'Cada menu possui permissões próprias conforme seus recursos.', 'У каждого меню свои права доступа в соответствии с его функциями.', 'Jedes Menü besitzt eigene Berechtigungen passend zu seinen Funktionen.', '각 메뉴에는 해당 메뉴의 기능에 맞는 고유 권한이 있습니다.'],
  'Akses penuh ke seluruh modul dan pengaturan sistem': ['Full access to all modules and system settings', '拥有所有模块和系统设置的完全访问权限', 'Acceso total a todos los módulos y ajustes del sistema', 'وصول كامل لجميع الوحدات وإعدادات النظام', 'Accès complet à tous les modules et paramètres système', 'Acesso total a todos os módulos e configurações', 'Полный доступ ко всем модулям и настройкам системы', 'Vollzugriff auf alle Module und Systemeinstellungen', '모든 모듈 및 시스템 설정에 대한 전체 액세스'],
  'Selalu tersedia untuk semua pengguna': ['Always available to all users', '对所有用户始终可用', 'Siempre disponible para todos los usuarios', 'متاح دائماً لجميع المستخدمين', 'Toujours disponible pour tous les utilisateurs', 'Sempre disponível para todos os usuários', 'Всегда доступно всем пользователям', 'Für alle Benutzer immer verfügbar', '모든 사용자에게 항상 제공됨'],
  'Aksi lain membutuhkan izin Lihat': ['Other actions require View permission', '其他操作需要查看权限', 'Otras acciones requieren permiso de Ver', 'الإجراءات الأخرى تتطلب صلاحية العرض', 'Les autres actions requièrent la permission Voir', 'Outras ações exigem permissão de Visualizar', 'Другие действия требуют права просмотра', 'Weitere Aktionen erfordern Leseberechtigung', '다른 작업에는 보기 권한이 필요합니다'],
  'Persetujuan dokumen hanya ada di Kotak Masuk': ['Document approvals are handled in Inbox only', '文档审批仅在收件箱中进行', 'La aprobación de documentos solo se realiza en la Bandeja', 'اعتماد المستندات متاح في البريد الوارد فقط', 'L\'approbation des documents se fait uniquement dans la Boîte', 'Aprovação de documentos disponível apenas na Caixa de Entrada', 'Согласование документов доступно только во Входящих', 'Dokumentengenehmigungen erfolgen nur im Posteingang', '문서 승인은 받은편지함에서만 처리됩니다'],
  'Menu': ['Menu', '菜单', 'Menú', 'القائمة', 'Menu', 'Menu', 'Меню', 'Menü', '메뉴'],
  'Hak Akses Khusus Menu': ['Menu-Specific Permissions', '菜单专属权限', 'Permisos Específicos del Menú', 'صلاحيات القائمة الخاصة', 'Permissions Spécifiques du Menu', 'Permissões Específicas do Menu', 'Особые права меню', 'Menüspezifische Berechtigungen', '메뉴별 세부 권한'],
  'Utama': ['Main', '主要', 'Principal', 'الرئيسية', 'Principal', 'Principal', 'Основное', 'Haupt', '기본'],
  'Sistem': ['System', '系统', 'Sistema', 'النظام', 'Système', 'Sistema', 'Система', 'System', '시스템'],
  'Kustomisasi': ['Customize', '自定义', 'Personalizar', 'تخصيص', 'Personnaliser', 'Personalizar', 'Настройка', 'Anpassen', '사용자 지정'],
  'Akun Pengguna': ['User Accounts', '用户账户', 'Cuentas de Usuario', 'حسابات المستخدمين', 'Comptes Utilisateurs', 'Contas de Usuário', 'Аккаунты', 'Benutzerkonten', '사용자 계정'],
  'Peran & Hak Akses': ['Roles & Permissions', '角色与权限', 'Roles y Permisos', 'الأدوار والصلاحيات', 'Rôles & Permissions', 'Perfis e Permissões', 'Роли и права', 'Rollen & Rechte', '역할 및 권한'],
  'Keamanan Sistem': ['System Security', '系统安全', 'Seguridad del Sistema', 'أمان النظام', 'Sécurité du Système', 'Segurança do Sistema', 'Безопасность системы', 'Systemsicherheit', '시스템 보안'],
  'Menu Pengaturan selalu dapat dibuka semua pengguna, namun sebatas pengaturan bersifat client (Profil Pribadi & Preferensi Client). Kategori sistem lainnya mengikuti izin di bawah.': ['The Settings menu is always accessible to all users, limited to client settings (Personal Profile & Client Preferences). Other system categories follow the permissions below.', '所有用户始终可打开设置菜单，但仅限客户端设置（个人资料与客户端偏好）。其余系统类别遵循下方权限。', 'Todos los usuarios pueden abrir Configuración para ajustes personales (Perfil y Preferencias). Las demás categorías siguen los permisos de abajo.', 'قائمة الإعدادات متاحة دائماً لجميع المستخدمين للإعدادات الشخصية فقط. الفئات الأخرى تتبع الصلاحيات أدناه.', 'Le menu Paramètres est toujours accessible pour les réglages personnels. Les autres catégories suivent les permissions ci-dessous.', 'O menu Configurações é sempre acessível para ajustes pessoais. As demais categorias seguem as permissões abaixo.', 'Меню настроек всегда доступно для личных параметров. Остальные разделы подчиняются правам ниже.', 'Das Einstellungsmenü ist für persönliche Optionen immer zugänglich. Weitere Bereiche folgen den Rechten unten.', '설정 메뉴는 모든 사용자가 개인 설정(개인 프로필 및 클라이언트 환경설정)에 한해 항상 열 수 있습니다. 기타 시스템 항목은 아래 권한을 따릅니다.'],
  'Menu Pengaturan terbuka untuk semua pengguna; kategori selain Profil Pribadi & Preferensi Client mengikuti izin Pengaturan di atas.': ['The Settings menu is open to all users; categories other than Personal Profile & Client Preferences follow the Settings permissions above.', '设置菜单对所有用户开放；除个人资料与客户端偏好外的类别遵循上方设置权限。', 'Configuración está abierta a todos; las categorías distintas a Perfil y Preferencias siguen los permisos de arriba.', 'الإعدادات متاحة للجميع؛ الفئات الأخرى تتبع صلاحيات الإعدادات أعلاه.', 'Les Paramètres sont ouverts à tous ; les autres catégories suivent les permissions ci-dessus.', 'Configurações estão abertas a todos; as demais categorias seguem as permissões acima.', 'Настройки открыты всем; остальные разделы подчиняются правам выше.', 'Einstellungen sind für alle offen; andere Kategorien folgen den oberen Rechten.', '설정은 모든 사용자에게 열려 있으며 개인 프로필 및 클라이언트 환경설정 외의 항목은 위 권한을 따릅니다.'],
  'Session timeout aktif otomatis di seluruh halaman ERP.': ['Session timeout is automatically enforced across all ERP pages.', '会话超时将在所有 ERP 页面自动生效。', 'El tiempo de espera de sesión se aplica automáticamente en todo el ERP.', 'يُطبق انتهاء مهلة الجلسة تلقائياً في جميع صفحات النظام.', 'L\'expiration de session s\'applique automatiquement sur tout l\'ERP.', 'O tempo limite da sessão é aplicado automaticamente em todo o ERP.', 'Таймаут сессии автоматически действует на всех страницах ERP.', 'Das Sitzungs-Timeout gilt automatisch auf allen ERP-Seiten.', '세션 시간 초과는 모든 ERP 페이지에 자동으로 적용됩니다.'],
  'Pengaturan yang belum disimpan:': ['Unsaved settings:', '未保存的设置：', 'Configuraciones sin guardar:', 'إعدادات غير محفوظة:', 'Paramètres non enregistrés :', 'Configurações não salvas:', 'Несохранённые настройки:', 'Nicht gespeicherte Einstellungen:', '저장되지 않은 설정:'],
  'Anda tidak dapat mengubah hak akses peran yang sedang Anda gunakan sendiri. Minta Super Admin untuk mengubahnya.': ['You cannot modify permissions for your own active role. Ask a Super Admin to change it.', '您不能修改自己当前使用角色的权限，请联系超级管理员修改。', 'No puedes modificar los permisos de tu propio rol actual. Solicítalo a un Super Admin.', 'لا يمكنك تعديل صلاحيات دورك الحالي. اطلب من المدير الأعلى تعديلها.', 'Vous ne pouvez pas modifier les permissions de votre propre rôle actif.', 'Você não pode alterar as permissões do seu próprio perfil atual.', 'Вы не можете изменять права собственной активной роли.', 'Sie können die Berechtigungen Ihrer eigenen Rolle nicht ändern.', '현재 사용 중인 본인 역할의 권한은 변경할 수 없습니다. 최고 관리자에게 요청하세요.'],
  'Tulis & Balas': ['Compose & Reply', '撰写与回复', 'Redactar y Responder', 'إنشاء ورد', 'Rédiger & Répondre', 'Escrever e Responder', 'Написать и ответить', 'Verfassen & Antworten', '작성 및 답장'],
  'Setujui / Tolak': ['Approve / Reject', '批准 / 拒绝', 'Aprobar / Rechazar', 'موافقة / رفض', 'Approuver / Refuser', 'Aprovar / Rejeitar', 'Одобрить / Отклонить', 'Genehmigen / Ablehnen', '승인 / 반려'],
  'SDM': ['HR', '人力资源', 'RR. HH.', 'الموارد البشرية', 'RH', 'RH', 'HR', 'Personal', '인사'],
  'dari bulan lalu': ['from last month', '较上月', 'desde el mes pasado', 'عن الشهر الماضي', 'par rapport au mois dernier', 'em relação ao mês passado', 'к прошлому месяцу', 'zum Vormonat', '지난달 대비'],
  'margin': ['margin', '利润率', 'margen', 'هامش', 'marge', 'margem', 'маржа', 'Marge', '마진'],
  'Tinjau aging piutang dan kirim pengingat pembayaran ke pelanggan.': ['Review accounts receivable aging and send payment reminders to customers.', '查看应收账款账龄并向客户发送付款提醒。', 'Revisa la antigüedad de cuentas por cobrar y envía recordatorios de pago.', 'راجع أعمار الذمم المدينة وأرسل تذكيرات الدفع للعملاء.', 'Consultez la balance âgée clients et envoyez des relances de paiement.', 'Revise o vencimento de contas a receber e envie lembretes aos clientes.', 'Проверьте сроки дебиторской задолженности и отправьте напоминания клиентам.', 'Prüfen Sie offene Forderungen und senden Sie Zahlungserinnerungen.', '미수금 연령을 확인하고 고객에게 결제 알림을 발송하세요.'],
  'Pratinjau Cepat Data': ['Quick Data Preview', '快速数据预览', 'Vista Rápida de Datos', 'معاينة سريعة للبيانات', 'Aperçu Rapide des Données', 'Prévia Rápida dos Dados', 'Быстрый предпросмотр данных', 'Schnelle Datenvorschau', '데이터 빠른 미리보기'],
  'Buka Dokumen': ['Open Document', '打开文档', 'Abrir Documento', 'فتح المستند', 'Ouvrir le Document', 'Abrir Documento', 'Открыть документ', 'Dokument öffnen', '문서 열기'],
  'Balasan / Pesan': ['Reply / Message', '回复 / 消息', 'Respuesta / Mensaje', 'رد / رسالة', 'Réponse / Message', 'Resposta / Mensagem', 'Ответ / Сообщение', 'Antwort / Nachricht', '답장 / 메시지'],
  'Ketik @mention atau #NO-DOKUMEN': ['Type @mention or #DOC-NO', '输入 @提及 或 #单据编号', 'Escribe @mención o #NRO-DOC', 'اكتب @إشارة أو #رقم-المستند', 'Tapez @mention ou #NO-DOC', 'Digite @menção ou #NUM-DOC', 'Введите @упоминание или #НОМЕР-ДОК', '@Erwähnung oder #DOK-NR eingeben', '@멘션 또는 #문서번호 입력'],
  'Kirim Balasan': ['Send Reply', '发送回复', 'Enviar Respuesta', 'إرسال الرد', 'Envoyer la Réponse', 'Enviar Resposta', 'Отправить ответ', 'Antwort senden', '답장 보내기'],
  'Ketik nama/email lalu Enter, atau pilih cepat di bawah...': ['Type name/email then Enter, or quick-pick below...', '输入姓名/邮箱后按回车，或在下方快速选择...', 'Escribe nombre/correo y pulsa Enter, o elige abajo...', 'اكتب الاسم/البريد ثم Enter، أو اختر سريعاً أدناه...', 'Tapez nom/e-mail puis Entrée, ou choisissez ci-dessous...', 'Digite nome/e-mail e Enter, ou escolha abaixo...', 'Введите имя/email и нажмите Enter, или выберите ниже...', 'Name/E-Mail eingeben und Enter drücken oder unten wählen...', '이름/이메일 입력 후 Enter 또는 아래에서 빠르게 선택...'],
  'Contoh: Koordinasi Pembayaran PO-2026-00412': ['Example: Payment Coordination PO-2026-00412', '示例：付款协调 PO-2026-00412', 'Ejemplo: Coordinación de Pago PO-2026-00412', 'مثال: تنسيق الدفع PO-2026-00412', 'Exemple : Coordination de Paiement PO-2026-00412', 'Exemplo: Coordenação de Pagamento PO-2026-00412', 'Пример: Согласование оплаты PO-2026-00412', 'Beispiel: Zahlungsabstimmung PO-2026-00412', '예: 결제 조율 PO-2026-00412'],
  'Mis. PO-2026-00105, SO-2026-00010': ['e.g. PO-2026-00105, SO-2026-00010', '例如：PO-2026-00105, SO-2026-00010', 'Ej. PO-2026-00105, SO-2026-00010', 'مثال: PO-2026-00105, SO-2026-00010', 'Ex. PO-2026-00105, SO-2026-00010', 'Ex. PO-2026-00105, SO-2026-00010', 'Напр. PO-2026-00105, SO-2026-00010', 'z. B. PO-2026-00105, SO-2026-00010', '예: PO-2026-00105, SO-2026-00010'],
  'Tulis pesan Anda... Gunakan @nama untuk tag seseorang atau #KODE untuk referensi dokumen.': ['Write your message... Use @name to tag someone or #CODE to reference a document.', '输入您的消息... 使用 @姓名 提及他人或使用 #编号 引用单据。', 'Escribe tu mensaje... Usa @nombre para etiquetar o #CÓDIGO para referenciar.', 'اكتب رسالتك... استخدم @الاسم للإشارة أو #الرمز للإشارة إلى مستند.', 'Écrivez votre message... Utilisez @nom pour mentionner ou #CODE pour référencer.', 'Escreva sua mensagem... Use @nome para marcar ou #CÓDIGO para referenciar.', 'Напишите сообщение... Используйте @имя или #КОД документа.', 'Nachricht schreiben... @Name für Erwähnung oder #CODE für Dokument.', '메시지를 작성하세요... @이름으로 태그하거나 #코드로 문서를 참조할 수 있습니다.'],
  'Transaction Id': ['Transaction ID', '交易编号', 'ID de Transacción', 'معرف المعاملة', 'ID de Transaction', 'ID da Transação', 'ID операции', 'Transaktions-ID', '거래 ID'],
  'Transaction Date': ['Transaction Date', '交易日期', 'Fecha de Transacción', 'تاريخ المعاملة', 'Date de Transaction', 'Data da Transação', 'Дата операции', 'Transaktionsdatum', '거래일'],
  'Period Month': ['Period Month', '账期月份', 'Mes del Período', 'شهر الفترة', 'Mois de Période', 'Mês de Referência', 'Расчётный месяц', 'Periodenmonat', '기간 월'],
  'Branch Location': ['Branch Location', '分支机构', 'Ubicación de Sucursal', 'موقع الفرع', 'Agence', 'Local da Filial', 'Филиал', 'Filiale', '지점 위치'],
  'Account Code': ['Account Code', '科目代码', 'Código de Cuenta', 'رمز الحساب', 'Code Compte', 'Código da Conta', 'Код счёта', 'Kontocode', '계정 코드'],
  'Account Name': ['Account Name', '科目名称', 'Nombre de Cuenta', 'اسم الحساب', 'Nom du Compte', 'Nome da Conta', 'Название счёта', 'Kontoname', '계정명'],
  'Category': ['Category', '分类', 'Categoría', 'الفئة', 'Catégorie', 'Categoria', 'Категория', 'Kategorie', '카테고리'],
  'Transaction Type': ['Transaction Type', '交易类型', 'Tipo de Transacción', 'نوع المعاملة', 'Type de Transaction', 'Tipo de Transação', 'Тип операции', 'Transaktionsart', '거래 유형'],
  'Reference Module': ['Reference Module', '关联模块', 'Módulo de Referencia', 'الوحدة المرجعية', 'Module de Référence', 'Módulo de Referência', 'Модуль-источник', 'Referenzmodul', '참조 모듈'],
  'Reference Id': ['Reference ID', '参考编号', 'ID de Referencia', 'المعرف المرجعي', 'ID de Référence', 'ID de Referência', 'ID ссылки', 'Referenz-ID', '참조 ID'],
  'Counterparty Name': ['Counterparty Name', '往来方名称', 'Nombre de Contraparte', 'اسم الطرف المقابل', 'Nom de la Contrepartie', 'Nome da Contraparte', 'Контрагент', 'Geschäftspartner', '거래처명'],
  'Description': ['Description', '说明', 'Descripción', 'الوصف', 'Description', 'Descrição', 'Описание', 'Beschreibung', '설명'],
  'Amount Idr': ['Amount (IDR)', '金额 (IDR)', 'Monto (IDR)', 'المبلغ (IDR)', 'Montant (IDR)', 'Valor (IDR)', 'Сумма (IDR)', 'Betrag (IDR)', '금액 (IDR)'],
  'Tax Ppn Idr': ['VAT / PPN (IDR)', '增值税 (IDR)', 'IVA / PPN (IDR)', 'ضريبة القيمة المضافة (IDR)', 'TVA / PPN (IDR)', 'Imposto PPN (IDR)', 'НДС (IDR)', 'MwSt. / PPN (IDR)', '부가세 (IDR)'],
  'Total Idr': ['Total (IDR)', '总计 (IDR)', 'Total (IDR)', 'الإجمالي (IDR)', 'Total (IDR)', 'Total (IDR)', 'Итого (IDR)', 'Gesamt (IDR)', '합계 (IDR)'],
  'Payment Method': ['Payment Method', '付款方式', 'Método de Pago', 'طريقة الدفع', 'Mode de Paiement', 'Método de Pagamento', 'Способ оплаты', 'Zahlungsart', '결제 수단'],
  'Mis. Rapat Evaluasi Q4 / Kirim Laporan Pajak...': ['e.g. Q4 Review Meeting / Submit Tax Report...', '例如：Q4 评审会议 / 提交税务报告...', 'Ej. Reunión Q4 / Enviar Informe Fiscal...', 'مثال: اجتماع مراجعة الربع الرابع / تقديم التقرير الضريبي...', 'Ex. Réunion T4 / Envoyer le Rapport Fiscal...', 'Ex. Reunião T4 / Enviar Relatório Fiscal...', 'Напр. Встреча за 4 кв. / Отправить налоговый отчёт...', 'z. B. Q4-Besprechung / Steuerbericht einreichen...', '예: 4분기 검토 회의 / 세무 보고서 제출...'],
  'Detail rencana, agenda rapat, atau langkah penyelesaian...': ['Plan details, meeting agenda, or completion steps...', '计划详情、会议议程或完成步骤...', 'Detalles del plan, agenda o pasos a seguir...', 'تفاصيل الخطة أو جدول الأعمال أو خطوات الإنجاز...', 'Détails du plan, ordre du jour ou étapes...', 'Detalhes do plano, pauta ou etapas...', 'Детали плана, повестка или шаги выполнения...', 'Plandetails, Agenda oder Schritte...', '계획 세부정보, 회의 안건 또는 완료 단계...'],
  'Deadline': ['Deadline', '截止日期', 'Fecha Límite', 'الموعد النهائي', 'Échéance', 'Prazo', 'Дедлайн', 'Frist', '마감일'],
  'Project ID': ['Project ID', '项目编号', 'ID del Proyecto', 'معرف المشروع', 'ID du Projet', 'ID do Projeto', 'ID проекта', 'Projekt-ID', '프로젝트 ID'],
  'Customer ID': ['Customer ID', '客户编号', 'ID del Cliente', 'معرف العميل', 'ID Client', 'ID do Cliente', 'ID клиента', 'Kunden-ID', '고객 ID'],
  'Project Manager ID': ['Project Manager ID', '项目经理编号', 'ID del Gerente de Proyecto', 'معرف مدير المشروع', 'ID du Chef de Projet', 'ID do Gerente de Projeto', 'ID менеджера проекта', 'Projektleiter-ID', '프로젝트 관리자 ID'],
  'Contoh: Implementasi HRIS & Payroll Terintegrasi': ['Example: Integrated HRIS & Payroll Implementation', '示例：一体化 HRIS 与薪资系统实施', 'Ejemplo: Implementación integrada de RR. HH. y Nómina', 'مثال: تنفيذ نظام الموارد البشرية والرواتب المتكامل', 'Exemple : Implémentation SIRH & Paie Intégrée', 'Exemplo: Implementação Integrada de RH e Folha', 'Пример: Внедрение единой системы HR и зарплаты', 'Beispiel: Integrierte HRIS- & Lohnabrechnungsimplementierung', '예: 통합 HRIS 및 급여 시스템 구축'],
  'Employee ID': ['Employee ID', '员工编号', 'ID de Empleado', 'معرف الموظف', 'ID Employé', 'ID do Funcionário', 'ID сотрудника', 'Mitarbeiter-ID', '직원 ID'],
  'Manager ID': ['Manager ID', '主管编号', 'ID de Gerente', 'معرف المدير', 'ID Manager', 'ID do Gestor', 'ID руководителя', 'Vorgesetzten-ID', '관리자 ID'],
  'Payroll ID': ['Payroll ID', '薪资编号', 'ID de Nómina', 'معرف الرواتب', 'ID Paie', 'ID da Folha', 'ID расчёта', 'Lohn-ID', '급여 ID'],
  'Application ID': ['Application ID', '申请编号', 'ID de Solicitud', 'معرف الطلب', 'ID Candidature', 'ID da Candidatura', 'ID заявки', 'Bewerbungs-ID', '지원 ID'],
  'Job Requisition ID': ['Job Requisition ID', '职位需求编号', 'ID de Requisición', 'معرف طلب التوظيف', 'ID Demande de Poste', 'ID da Requisição', 'ID заявки на вакансию', 'Stellenanforderungs-ID', '채용 요청 ID'],
  'Hired Employee ID': ['Hired Employee ID', '入职员工编号', 'ID de Empleado Contratado', 'معرف الموظف المعين', 'ID Employé Embauché', 'ID do Funcionário Contratado', 'ID нанятого сотрудника', 'Eingestellte Mitarbeiter-ID', '채용 직원 ID'],
  'BPJS Kesehatan': ['Health Insurance (BPJS)', '医保 (BPJS Kesehatan)', 'Seguro de Salud (BPJS)', 'التأمين الصحي (BPJS)', 'Assurance Santé (BPJS)', 'Seguro Saúde (BPJS)', 'Медстрахование (BPJS)', 'Krankenversicherung (BPJS)', '건강보험 (BPJS)'],
  'BPJS Ketenagakerjaan': ['Social Security (BPJS)', '社保 (BPJS Ketenagakerjaan)', 'Seguridad Social (BPJS)', 'الضمان الاجتماعي (BPJS)', 'Sécurité Sociale (BPJS)', 'Previdência (BPJS)', 'Соцстрахование (BPJS)', 'Sozialversicherung (BPJS)', '사회보험 (BPJS)'],
  'On time / WFH / Sakit...': ['On time / WFH / Sick...', '准时 / 居家办公 / 病假...', 'A tiempo / Teletrabajo / Enfermedad...', 'في الوقت / عن بعد / مرضي...', 'À l\'heure / Télétravail / Maladie...', 'No horário / Home Office / Licença...', 'Вовремя / Удалённо / Больничный...', 'Pünktlich / Homeoffice / Krank...', '정시 / 재택 / 병가...'],
  'Nama rekruter': ['Recruiter name', '招聘负责人姓名', 'Nombre del reclutador', 'اسم مسؤول التوظيف', 'Nom du recruteur', 'Nome do recrutador', 'Имя рекрутера', 'Name des Recruiters', '채용 담당자 이름'],
  'EMP-0151 (jika Hired)': ['EMP-0151 (if Hired)', 'EMP-0151（若已录用）', 'EMP-0151 (si contratado)', 'EMP-0151 (إن تم التعيين)', 'EMP-0151 (si embauché)', 'EMP-0151 (se contratado)', 'EMP-0151 (если нанят)', 'EMP-0151 (falls eingestellt)', 'EMP-0151 (채용 시)'],
  // ---- RBAC: hak akses khusus per menu & hapus peran ----
  'Hak Akses': ['Permissions', '权限', 'Permisos', 'الصلاحيات', 'Autorisations', 'Permissões', 'Права', 'Berechtigungen', '권한'],
  'Hak Akses Khusus Menu': ['Menu-Specific Permissions', '菜单专属权限', 'Permisos Específicos del Menú', 'صلاحيات خاصة بالقائمة', 'Autorisations Propres au Menu', 'Permissões Específicas do Menu', 'Права для конкретного меню', 'Menüspezifische Berechtigungen', '메뉴별 권한'],
  'Daftar Peran': ['Role List', '角色列表', 'Lista de Roles', 'قائمة الأدوار', 'Liste des Rôles', 'Lista de Perfis', 'Список ролей', 'Rollenliste', '역할 목록'],
  'Peran bawaan sistem dan peran yang sedang Anda gunakan tidak dapat dihapus.': ['Built-in system roles and the role you are currently using cannot be deleted.', '系统内置角色及您当前使用的角色无法删除。', 'Los roles del sistema y el rol que usas actualmente no se pueden eliminar.', 'لا يمكن حذف أدوار النظام المدمجة أو الدور الذي تستخدمه حالياً.', 'Les rôles système et le rôle que vous utilisez ne peuvent pas être supprimés.', 'Perfis do sistema e o perfil que você usa não podem ser excluídos.', 'Системные роли и ваша текущая роль не могут быть удалены.', 'Systemrollen und Ihre aktuelle Rolle können nicht gelöscht werden.', '시스템 기본 역할과 현재 사용 중인 역할은 삭제할 수 없습니다.'],
  'Hapus Peran': ['Delete Role', '删除角色', 'Eliminar Rol', 'حذف الدور', 'Supprimer le Rôle', 'Excluir Perfil', 'Удалить роль', 'Rolle löschen', '역할 삭제'],
  'Bawaan': ['Built-in', '内置', 'Predeterminado', 'مدمج', 'Intégré', 'Padrão', 'Встроенная', 'Integriert', '기본'],
  'Peran Anda': ['Your Role', '您的角色', 'Tu Rol', 'دورك', 'Votre Rôle', 'Seu Perfil', 'Ваша роль', 'Ihre Rolle', '내 역할'],
  'Pengelolaan keuangan, penjualan, pembelian, dan persetujuan anggaran': ['Management of finance, sales, purchasing, and budget approvals', '财务、销售、采购及预算审批管理', 'Gestión de finanzas, ventas, compras y aprobación de presupuestos', 'إدارة المالية والمبيعات والمشتريات والموافقة على الميزانية', 'Gestion des finances, ventes, achats et validation budgétaire', 'Gestão financeira, vendas, compras e aprovação de orçamentos', 'Управление финансами, продажами, закупками и утверждением бюджета', 'Verwaltung von Finanzen, Vertrieb, Einkauf und Budgetfreigaben', '재무, 영업, 구매 및 예산 승인 관리'],
  'Pengelolaan karyawan, absensi, penggajian, dan rekrutmen': ['Management of employees, attendance, payroll, and recruitment', '员工、考勤、薪酬及招聘管理', 'Gestión de empleados, asistencia, nómina y reclutamiento', 'إدارة الموظفين والحضور والرواتب والتوظيف', 'Gestion des employés, présences, paie et recrutement', 'Gestão de funcionários, ponto, folha e recrutamento', 'Управление сотрудниками, посещаемостью, зарплатой и наймом', 'Verwaltung von Mitarbeitenden, Anwesenheit, Lohnabrechnung und Recruiting', '직원, 근태, 급여 및 채용 관리'],
  'Pengelolaan karyawan, absensi, penggajian, rekrutmen, dan akun pengguna': ['Management of employees, attendance, payroll, recruitment, and user accounts', '员工、考勤、薪酬、招聘及用户账户管理', 'Gestión de empleados, asistencia, nómina, reclutamiento y cuentas de usuario', 'إدارة الموظفين والحضور والرواتب والتوظيف وحسابات المستخدمين', 'Gestion des employés, présences, paie, recrutement et comptes utilisateurs', 'Gestão de funcionários, ponto, folha, recrutamento e contas de usuário', 'Управление сотрудниками, посещаемостью, зарплатой, наймом и учётными записями', 'Verwaltung von Mitarbeitenden, Anwesenheit, Lohnabrechnung, Recruiting und Benutzerkonten', '직원, 근태, 급여, 채용 및 사용자 계정 관리'],
  'Operasional gudang, inventaris, dan pemesanan barang': ['Warehouse operations, inventory, and purchasing orders', '仓库运营、库存及采购订货', 'Operaciones de almacén, inventario y pedidos', 'عمليات المستودع والمخزون وطلبات الشراء', 'Opérations d\'entrepôt, inventaire et commandes', 'Operações de estoque, inventário e pedidos de compra', 'Складские операции, инвентарь и заказы на закупку', 'Lagerbetrieb, Bestand und Bestellungen', '창고 운영, 재고 및 발주 관리'],
  'Operasional gudang, inventaris, CRM, dan pemesanan barang': ['Warehouse operations, inventory, CRM, and purchasing orders', '仓库运营、库存、CRM 及采购订货', 'Operaciones de almacén, inventario, CRM y pedidos', 'عمليات المستودع والمخزون وCRM وطلبات الشراء', 'Opérations d\'entrepôt, inventaire, CRM et commandes', 'Operações de estoque, inventário, CRM e pedidos de compra', 'Складские операции, инвентарь, CRM и заказы на закупку', 'Lagerbetrieb, Bestand, CRM und Bestellungen', '창고 운영, 재고, CRM 및 발주 관리'],
  'Pengguna terdampak': ['Affected users', '受影响的用户', 'Usuarios afectados', 'المستخدمون المتأثرون', 'Utilisateurs concernés', 'Usuários afetados', 'Затронутые пользователи', 'Betroffene Benutzer', '영향받는 사용자'],
  'Pindahkan ke Peran Pengganti': ['Move to Replacement Role', '移至替代角色', 'Mover al Rol de Reemplazo', 'النقل إلى دور بديل', 'Déplacer vers le Rôle de Remplacement', 'Mover para o Perfil Substituto', 'Перевести в роль-замену', 'In Ersatzrolle verschieben', '대체 역할로 이동'],
  'Ketik nama peran untuk konfirmasi': ['Type the role name to confirm', '输入角色名称以确认', 'Escribe el nombre del rol para confirmar', 'اكتب اسم الدور للتأكيد', 'Saisissez le nom du rôle pour confirmer', 'Digite o nome do perfil para confirmar', 'Введите название роли для подтверждения', 'Geben Sie den Rollennamen zur Bestätigung ein', '확인을 위해 역할 이름을 입력하세요'],
  'Nama peran konfirmasi tidak cocok.': ['The confirmation role name does not match.', '确认的角色名称不匹配。', 'El nombre del rol de confirmación no coincide.', 'اسم الدور للتأكيد غير متطابق.', 'Le nom du rôle de confirmation ne correspond pas.', 'O nome do perfil de confirmação não confere.', 'Название роли для подтверждения не совпадает.', 'Der Rollenname zur Bestätigung stimmt nicht überein.', '확인용 역할 이름이 일치하지 않습니다.'],
  'Tidak ada pengguna yang memakai peran ini.': ['No users are assigned to this role.', '没有用户使用此角色。', 'Ningún usuario tiene este rol.', 'لا يوجد مستخدمون بهذا الدور.', 'Aucun utilisateur n\'a ce rôle.', 'Nenhum usuário usa este perfil.', 'Ни один пользователь не использует эту роль.', 'Keinem Benutzer ist diese Rolle zugewiesen.', '이 역할을 사용하는 사용자가 없습니다.'],
  'Peran Anda tidak memiliki izin Tulis & Balas di Kotak Masuk': ['Your role does not have Compose & Reply permission in the Inbox', '您的角色没有收件箱的撰写与回复权限', 'Tu rol no tiene permiso para Redactar y Responder en la Bandeja', 'دورك لا يملك صلاحية الإنشاء والرد في صندوق الوارد', 'Votre rôle n\'a pas l\'autorisation Rédiger et Répondre dans la Boîte de réception', 'Seu perfil não tem permissão Escrever e Responder na Caixa de Entrada', 'У вашей роли нет права писать и отвечать во «Входящих»', 'Ihre Rolle hat keine Berechtigung zum Verfassen & Antworten im Posteingang', '내 역할에 받은편지함 작성 및 답장 권한이 없습니다'],
  // ---- Analytics catalog, group & modal strings ----
  'Operasional & Ruang Kerja': ['Operations & Workspace', '运营与工作区', 'Operaciones y Espacio', 'العمليات ومساحة العمل', 'Opérations & Espace', 'Operações e Workspace', 'Операции и пространство', 'Betrieb & Arbeitsbereich', '운영 및 워크스페이스'],
  'Laba Kotor (Gross Profit) Cabang': ['Gross Profit by Branch', '按分支机构统计毛利润', 'Beneficio Bruto por Sucursal', 'إجمالي الربح حسب الفرع', 'Marge Brute par Agence', 'Lucro Bruto por Filial', 'Валовая прибыль по филиалам', 'Bruttogewinn nach Filiale', '지점별 매출총이익'],
  'Top Pelanggan Berdasarkan Invoice': ['Top Customers by Invoice', '按发票金额排名的客户', 'Principales Clientes por Factura', 'أبرز العملاء حسب الفاتورة', 'Meilleurs Clients par Facture', 'Principais Clientes por Fatura', 'Топ клиентов по счетам', 'Top-Kunden nach Rechnung', '청구서 기준 상위 고객'],
  'Tren Nilai Transaksi Bulanan': ['Monthly Transaction Value Trend', '交易金额月度趋势', 'Tendencia Mensual de Transacciones', 'اتجاه قيمة المعاملات الشهرية', 'Tendance Mensuelle des Transactions', 'Tendência Mensal de Transações', 'Помесячный тренд суммы операций', 'Monatlicher Transaktionswert-Trend', '월별 거래액 추세'],
  'Tren Nilai Purchase Order Bulanan': ['Monthly Purchase Order Trend', '采购订单金额月度趋势', 'Tendencia Mensual de Órdenes de Compra', 'اتجاه أوامر الشراء الشهرية', 'Tendance Mensuelle des Bons de Commande', 'Tendência Mensal de Pedidos de Compra', 'Помесячный тренд заказов на закупку', 'Monatlicher Bestellwert-Trend', '월별 구매 주문액 추세'],
  'Nilai Stok per Kategori SKU': ['Stock Value by SKU Category', '按 SKU 类别统计库存价值', 'Valor de Stock por Categoría SKU', 'قيمة المخزون حسب فئة SKU', 'Valeur du Stock par Catégorie SKU', 'Valor em Estoque por Categoria SKU', 'Стоимость запасов по категориям SKU', 'Lagerwert nach SKU-Kategorie', 'SKU 카테고리별 재고 가치'],
  'Top Produk Bernilai Persediaan': ['Top Products by Inventory Value', '库存价值最高的产品', 'Productos de Mayor Valor en Inventario', 'أعلى المنتجات قيمة في المخزون', 'Meilleurs Produits par Valeur de Stock', 'Produtos com Maior Valor em Estoque', 'Топ товаров по стоимости запасов', 'Top-Produkte nach Bestandswert', '재고 가치 상위 제품'],
  'Rata-rata Gaji Pokok Departemen': ['Average Base Salary by Department', '按部门统计平均基本工资', 'Salario Base Promedio por Departamento', 'متوسط الراتب الأساسي حسب القسم', 'Salaire de Base Moyen par Département', 'Salário Base Médio por Departamento', 'Средняя базовая зарплата по отделам', 'Durchschnittliches Grundgehalt nach Abteilung', '부서별 평균 기본급'],
  'Tren Absensi Tercatat per Bulan': ['Monthly Attendance Records Trend', '考勤记录月度趋势', 'Tendencia Mensual de Asistencia', 'اتجاه سجلات الحضور الشهرية', 'Tendance Mensuelle des Présences', 'Tendência Mensal de Ponto', 'Помесячный тренд посещаемости', 'Monatlicher Anwesenheits-Trend', '월별 근태 기록 추세'],
  'Total Penggajian Net per Bulan': ['Total Net Payroll per Month', '按月统计实发工资总额', 'Nómina Neta Total por Mes', 'إجمالي الرواتب الصافية شهرياً', 'Masse Salariale Nette Mensuelle', 'Folha Líquida Total por Mês', 'Итоговая чистая зарплата по месяцам', 'Gesamte Nettolohnabrechnung pro Monat', '월별 총 실지급 급여'],
  'Penggajian Net per Departemen': ['Net Payroll by Department', '按部门统计实发工资', 'Nómina Neta por Departamento', 'الرواتب الصافية حسب القسم', 'Masse Salariale Nette par Département', 'Folha Líquida por Departamento', 'Чистая зарплата по отделам', 'Nettolohn nach Abteilung', '부서별 실지급 급여'],
  'Penggajian Net per Cabang': ['Net Payroll by Branch', '按分支机构统计实发工资', 'Nómina Neta por Sucursal', 'الرواتب الصافية حسب الفرع', 'Masse Salariale Nette par Agence', 'Folha Líquida por Filial', 'Чистая зарплата по филиалам', 'Nettolohn nach Filiale', '지점별 실지급 급여'],
  'Gross Profit Proyek per Cabang': ['Project Gross Profit by Branch', '按分支机构统计项目毛利', 'Beneficio Bruto de Proyectos por Sucursal', 'إجمالي ربح المشاريع حسب الفرع', 'Marge Brute Projets par Agence', 'Lucro Bruto de Projetos por Filial', 'Валовая прибыль проектов по филиалам', 'Projekt-Bruttogewinn nach Filiale', '지점별 프로젝트 매출총이익'],
  'Beban Tugas per Assignee (Top)': ['Task Load by Assignee (Top)', '按负责人统计任务负荷 (Top)', 'Carga de Tareas por Asignado (Top)', 'عبء المهام حسب المسؤول (الأعلى)', 'Charge de Tâches par Assigné (Top)', 'Carga de Tarefas por Responsável (Top)', 'Нагрузка по исполнителям (Топ)', 'Aufgabenlast nach Zuständigem (Top)', '담당자별 업무 부하 (상위)'],
  'Agenda: Rencana vs Deadline': ['Agenda: Plans vs Deadlines', '日程：计划与截止日期', 'Agenda: Planes vs Fechas Límite', 'الجدول: الخطط مقابل المواعيد النهائية', 'Agenda : Plans vs Échéances', 'Agenda: Planos vs Prazos', 'Повестка: планы и дедлайны', 'Agenda: Pläne vs. Fristen', '일정: 계획 vs 마감일'],
  'Estimasi Deal per Segmen': ['Estimated Deal Value by Segment', '按细分统计预计交易金额', 'Valor Estimado por Segmento', 'القيمة التقديرية للصفقات حسب الشريحة', 'Montant Estimé par Segment', 'Valor Estimado por Segmento', 'Оценка сделок по сегментам', 'Geschätzter Deal-Wert nach Segment', '세그먼트별 예상 거래액'],
  'Jumlah Prospek per Lead Source': ['Lead Count by Source', '按线索来源统计潜在客户数', 'Cantidad de Prospectos por Fuente', 'عدد العملاء المحتملين حسب المصدر', 'Nombre de Prospects par Source', 'Total de Leads por Origem', 'Количество лидов по источникам', 'Leads nach Quelle', '리드 소스별 잠재고객 수'],
  'Nilai Pipeline per Sales Rep': ['Pipeline Value by Sales Rep', '按销售代表统计商机金额', 'Valor del Pipeline por Vendedor', 'قيمة الفرص حسب مندوب المبيعات', 'Valeur du Pipeline par Commercial', 'Valor do Pipeline por Vendedor', 'Сумма воронки по менеджерам', 'Pipeline-Wert nach Vertriebsmitarbeiter', '영업 담당자별 파이프라인 금액'],
  'Distribusi Deal Type': ['Deal Type Distribution', '交易类型分布', 'Distribución de Tipos de Trato', 'توزيع أنواع الصفقات', 'Répartition des Types d\'Affaires', 'Distribuição de Tipos de Negócio', 'Распределение типов сделок', 'Verteilung der Deal-Typen', '거래 유형 분포'],
  'Rata-rata Skor CSAT per Cabang': ['Average CSAT Score by Branch', '按分支机构统计平均 CSAT 评分', 'Puntuación CSAT Promedio por Sucursal', 'متوسط درجة CSAT حسب الفرع', 'Score CSAT Moyen par Agence', 'Pontuação CSAT Média por Filial', 'Средний CSAT по филиалам', 'Durchschnittlicher CSAT nach Filiale', '지점별 평균 CSAT 점수'],
  'Eksposur Tahunan per Kategori': ['Annual Exposure by Category', '按类别统计年度风险敞口', 'Exposición Anual por Categoría', 'التعرض السنوي حسب الفئة', 'Exposition Annuelle par Catégorie', 'Exposição Anual por Categoria', 'Годовой риск по категориям', 'Jährliche Exposition nach Kategorie', '카테고리별 연간 위험 노출액'],
  'Net Financial Loss per Kategori': ['Net Financial Loss by Category', '按类别统计净财务损失', 'Pérdida Financiera Neta por Categoría', 'صافي الخسارة المالية حسب الفئة', 'Perte Financière Nette par Catégorie', 'Perda Financeira Líquida por Categoria', 'Чистый фин. убыток по категориям', 'Netto-Finanzverlust nach Kategorie', '카테고리별 순 금융 손실'],
  'Insiden Berdasarkan Severity': ['Incidents by Severity', '按严重程度统计事件', 'Incidentes por Severidad', 'الحوادث حسب الخطورة', 'Incidents par Gravité', 'Incidentes por Severidade', 'Инциденты по критичности', 'Vorfälle nach Schweregrad', '심각도별 사고'],
  'Net Financial Loss per Cabang': ['Net Financial Loss by Branch', '按分支机构统计净财务损失', 'Pérdida Financiera Neta por Sucursal', 'صافي الخسارة المالية حسب الفرع', 'Perte Financière Nette par Agence', 'Perda Financeira Líquida por Filial', 'Чистый фин. убыток по филиалам', 'Netto-Finanzverlust nach Filiale', '지점별 순 금융 손실'],
  'Rata-rata Progres (%) Departemen': ['Average Progress (%) by Department', '按部门统计平均进度 (%)', 'Progreso Promedio (%) por Departamento', 'متوسط التقدم (%) حسب القسم', 'Progression Moyenne (%) par Département', 'Progresso Médio (%) por Departamento', 'Средний прогресс (%) по отделам', 'Durchschn. Fortschritt (%) nach Abteilung', '부서별 평균 진행률 (%)'],
  'Skor Compliance (%) per Regulasi': ['Compliance Score (%) by Regulation', '按法规统计合规评分 (%)', 'Puntuación de Cumplimiento (%) por Norma', 'درجة الامتثال (%) حسب اللائحة', 'Score de Conformité (%) par Réglementation', 'Pontuação de Conformidade (%) por Norma', 'Оценка соответствия (%) по нормам', 'Compliance-Score (%) nach Vorschrift', '규정별 컴플라이언스 점수 (%)'],
  'Rata-rata Skor Compliance Cabang': ['Average Compliance Score by Branch', '按分支机构统计平均合规评分', 'Cumplimiento Promedio por Sucursal', 'متوسط درجة الامتثال حسب الفرع', 'Conformité Moyenne par Agence', 'Conformidade Média por Filial', 'Среднее соответствие по филиалам', 'Durchschn. Compliance nach Filiale', '지점별 평균 컴플라이언스 점수'],
  'Mis. Penjualan per Sales Rep (Jakarta)': ['e.g. Sales by Sales Rep (Jakarta)', '例如：按销售代表统计销售额（雅加达）', 'Ej. Ventas por Vendedor (Yakarta)', 'مثال: المبيعات حسب المندوب (جاكرتا)', 'Ex. Ventes par Commercial (Jakarta)', 'Ex. Vendas por Vendedor (Jacarta)', 'Напр.: продажи по менеджерам (Джакарта)', 'z. B. Umsatz nach Vertriebsmitarbeiter (Jakarta)', '예: 영업 담당자별 매출 (자카르타)'],
  'Total Pembelian (PO)': ['Total Purchasing (PO)', '采购总额 (PO)', 'Total de Compras (OC)', 'إجمالي المشتريات (PO)', 'Total des Achats (BC)', 'Total de Compras (PC)', 'Итого закупки (PO)', 'Gesamteinkauf (PO)', '총 구매액 (PO)'],
  'Tertinggi:': ['Highest:', '最高:', 'Más alto:', 'الأعلى:', 'Plus élevé :', 'Maior:', 'Максимум:', 'Höchster:', '최고:'],
});

// ============================================================
// MESIN RESOLVER, TANGGAL, DOM WALKER & CHART.JS LIVE PLUGIN
// ============================================================

// Indeks huruf kecil untuk pencocokan tak sensitif huruf besar/kecil
const ERP_I18N_LOWER = Object.create(null);
Object.keys(ERP_I18N_ROWS).forEach(k => {
  const lk = k.toLowerCase();
  if (!ERP_I18N_LOWER[lk]) ERP_I18N_LOWER[lk] = ERP_I18N_ROWS[k];
});

// Kata bantu komposisional untuk pola "X per Y", "Distribusi X", "Tren X Bulanan", dll.
const ERP_COMP_TEMPLATES = {
  by:          ['$1 by $2', '按$2统计$1', '$1 por $2', '$1 حسب $2', '$1 par $2', '$1 por $2', '$1 по: $2', '$1 nach $2', '$2별 $1'],
  dist:        ['$1 Distribution', '$1分布', 'Distribución de $1', 'توزيع $1', 'Répartition : $1', 'Distribuição de $1', 'Распределение: $1', 'Verteilung: $1', '$1 분포'],
  trendMonth:  ['Monthly $1 Trend', '$1月度趋势', 'Tendencia Mensual de $1', 'الاتجاه الشهري لـ $1', 'Tendance Mensuelle : $1', 'Tendência Mensal de $1', 'Месячный тренд: $1', 'Monatlicher Trend: $1', '월별 $1 추이'],
  top:         ['Top $1', '排名靠前的$1', 'Top $1', 'أعلى $1', 'Top $1', 'Top $1', 'Топ $1', 'Top $1', '상위 $1'],
  loadingSupa: ['Loading $1 data from Supabase...', '正在从 Supabase 加载$1数据...', 'Cargando datos de $1 desde Supabase...', 'جارٍ تحميل بيانات $1 من Supabase...', 'Chargement des données $1 depuis Supabase...', 'Carregando dados de $1 do Supabase...', 'Загрузка данных $1 из Supabase...', 'Lade $1-Daten aus Supabase...', 'Supabase에서 $1 데이터 불러오는 중...'],
  noFound:     ['No $1 found.', '未找到$1。', 'No se encontraron $1.', 'لم يتم العثور على $1.', 'Aucun(e) $1 trouvé(e).', 'Nenhum(a) $1 encontrado(a).', 'Не найдено: $1.', 'Keine $1 gefunden.', '$1을(를) 찾을 수 없습니다.'],
  agendaOf:    ['Events: $1', '$1日程', 'Eventos de $1', 'فعاليات $1', 'Événements : $1', 'Agenda de $1', 'События: $1', 'Termine: $1', '$1 일정'],
  todayBanner: ['Today: $1 • Sync plans, tasks, and deadlines', '今天：$1 • 同步计划、任务与截止日期', 'Hoy: $1 • Sincroniza planes, tareas y plazos', 'اليوم: $1 • مزامنة الخطط والمهام والمواعيد', 'Aujourd\'hui : $1 • Synchronisation plans, tâches et délais', 'Hoje: $1 • Sincronize planos, tarefas e prazos', 'Сегодня: $1 • Синхронизация планов, задач и сроков', 'Heute: $1 • Synchronisation von Plänen, Aufgaben & Fristen', '오늘: $1 • 계획, 작업 및 마감 일정 동기화'],
  previewOf:   ['Preview $1 — $2', '预览 $1 — $2', 'Vista previa $1 — $2', 'معاينة $1 — $2', 'Aperçu $1 — $2', 'Prévia $1 — $2', 'Просмотр $1 — $2', 'Vorschau $1 — $2', '$1 미리보기 — $2'],
  moduleOf:    ['Module $1', '$1模块', 'Módulo $1', 'وحدة $1', 'Module $1', 'Módulo $1', 'Модуль $1', 'Modul $1', '$1 모듈'],
  avgOf:       ['Average $1', '平均$1', 'Promedio de $1', 'متوسط $1', 'Moyenne : $1', 'Média de $1', 'Среднее: $1', 'Durchschnitt: $1', '평균 $1'],
  countOf:     ['Total $1', '$1数量', 'Total de $1', 'عدد $1', 'Nombre de $1', 'Total de $1', 'Количество: $1', 'Anzahl $1', '$1 수'],
};

const ERP_LONG_MONTH_RE = /\b(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\b/g;
const ERP_SHORT_MONTH_RE = /\b(Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Ags|Sep|Okt|Nov|Des)\b/g;
const ERP_LONG_DAY_RE = /\b(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu)\b/g;
const ERP_SHORT_DAY_RE = /\b(Sen|Sel|Rab|Kam|Jum|Sab|Min)\b/g;

function translateIndonesianDates(text, col) {
  let out = text;
  // Ganti nama hari penuh terlebih dahulu
  out = out.replace(ERP_LONG_DAY_RE, (m) => (ERP_DAYS_LONG[m] && ERP_DAYS_LONG[m][col]) || m);
  // Ganti nama bulan penuh
  out = out.replace(ERP_LONG_MONTH_RE, (m) => (ERP_MONTHS_LONG[m] && ERP_MONTHS_LONG[m][col]) || m);
  // Ganti bulan singkat jika berpasangan dengan angka tanggal/tahun (mis. "22 Des 2026" atau "Des 2026")
  if (/\d/.test(out)) {
    out = out.replace(ERP_SHORT_MONTH_RE, (m) => (ERP_MONTHS_SHORT[m] && ERP_MONTHS_SHORT[m][col]) || m);
  }
  // Ganti hari singkat jika berdiri sendiri
  if (ERP_DAYS_SHORT[out.trim()]) {
    out = ERP_DAYS_SHORT[out.trim()][col] || out;
  }
  return out;
}

const ERP_I18N_TEXT_STATE = new WeakMap();
const ERP_I18N_ATTR_STATE = new WeakMap();
const ERP_CHART_ORIG = new WeakMap();

let _erpI18nOrigTitle = null;
let _erpI18nAppliedTitle = null;
let _erpI18nObserver = null;
let _erpI18nMutating = false;
let _erpI18nTimer = null;
let _erpI18nAppliedLang = null;
let _erpChartPluginInstalled = false;

function getActiveErpLanguage() {
  try {
    if (typeof getClientAppearancePrefs === 'function') {
      const lang = getClientAppearancePrefs().language;
      if (lang && (lang === 'id' || ERP_I18N_INDEX[lang] !== undefined)) return lang;
    }
  } catch {}
  return 'id';
}
window.getActiveErpLanguage = getActiveErpLanguage;

function getActiveErpLocale() {
  const lang = _erpI18nAppliedLang || getActiveErpLanguage();
  const meta = ERP_LANGUAGES.find(l => l.code === lang) || ERP_LANGUAGES[0];
  return meta.locale;
}
window.getActiveErpLocale = getActiveErpLocale;

function lookupDirect(trimmed, col) {
  const exact = ERP_I18N_ROWS[trimmed];
  if (exact && exact[col]) return exact[col];
  const lower = ERP_I18N_LOWER[trimmed.toLowerCase()];
  if (lower && lower[col]) return lower[col];
  return null;
}

function erpT(idText, langOverride, _depth) {
  const depth = _depth || 0;
  const lang = langOverride || _erpI18nAppliedLang || getActiveErpLanguage();
  const raw = String(idText ?? '');
  if (!raw || lang === 'id' || depth > 3) return raw;
  const col = ERP_I18N_INDEX[lang];
  if (col === undefined) return raw;

  const trimmed = raw.trim();
  if (!trimmed) return raw;
  // Jangan sentuh angka murni, kode ID (EMP-0001, INV-2026-001), email, atau URL
  if (/^[\d\s.,:%+\-–—\/()Rp$€¥₩]+$/.test(trimmed)) return raw;
  if (/^[A-Z]{2,5}-\d[\w\-]*$/.test(trimmed)) return raw;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) || /^https?:\/\//i.test(trimmed)) return raw;

  const lead = raw.slice(0, raw.indexOf(trimmed));
  const trail = raw.slice(raw.indexOf(trimmed) + trimmed.length);
  const wrap = (val) => lead + val + trail;

  // 1. Pencocokan langsung (eksak & case-insensitive)
  const direct = lookupDirect(trimmed, col);
  if (direct) return wrap(direct);

  // 2. Pencocokan pola regex dinamis
  for (let i = 0; i < ERP_I18N_PATTERNS.length; i++) {
    const [re, templates] = ERP_I18N_PATTERNS[i];
    const m = trimmed.match(re);
    if (m) {
      let res = templates[col];
      for (let g = 1; g < m.length; g++) {
        const gv = m[g] ?? '';
        const gTrans = depth < 2 ? erpT(gv, lang, depth + 1) : gv;
        res = res.replace('$' + g, gTrans);
      }
      return wrap(res);
    }
  }

  // 3. Lepas & pasang kembali sufiks umum (' *', '*', ':', '...', '(IDR)', '(%)', '(Opsional)', '(Hari)', dll.)
  const sufMatch = trimmed.match(/^(.+?)(\s*\*|\s*:|\.\.\.|\s*\((?:IDR|Rp|%|Opsional|Hari|Jam|Menit|Unit|Tahun|YYYY-MM|1–5|Emp ID|Top|Count|Sum|AR|AP|PO|H2|COGS|COA|RBAC|SSO|PDF|CSV|JSON|HTTPS|ISO)\))$/i);
  if (sufMatch) {
    const basePart = sufMatch[1].trim();
    const sufPart = sufMatch[2];
    const baseHit = erpT(basePart, lang, depth + 1);
    let sufTrans = sufPart;
    const parenUnit = sufPart.match(/^(\s*\()(.+)(\))$/);
    if (parenUnit) {
      const innerHit = lookupDirect(parenUnit[2], col);
      if (innerHit) sufTrans = parenUnit[1] + innerHit + parenUnit[3];
    }
    if (baseHit !== basePart || sufTrans !== sufPart) {
      return wrap(baseHit + sufTrans);
    }
  }

  // 4. Pola komposisional (Analitik, CRUD modal, Memuat data, Agenda, Hari ini, dll.)
  let cm;
  if ((cm = trimmed.match(/^Hari ini:\s*(.+?)\s*•\s*Sinkronisasi rencana, tugas \(Tasks\), dan deadline$/i))) {
    const dTrans = translateIndonesianDates(cm[1], col);
    return wrap(ERP_COMP_TEMPLATES.todayBanner[col].replace('$1', dTrans));
  }
  if ((cm = trimmed.match(/^Memuat data (.+?) dari Supabase\.\.\.$/i))) {
    const eTrans = erpT(cm[1], lang, depth + 1);
    return wrap(ERP_COMP_TEMPLATES.loadingSupa[col].replace('$1', eTrans));
  }
  if ((cm = trimmed.match(/^Tidak ada (.+?) ditemukan\.$/i))) {
    const eTrans = erpT(cm[1], lang, depth + 1);
    return wrap(ERP_COMP_TEMPLATES.noFound[col].replace('$1', eTrans));
  }
  if ((cm = trimmed.match(/^(Edit|Tambah|Hapus|Detail)\s+(.+)$/))) {
    const verbHit = lookupDirect(cm[1], col);
    const restTrans = erpT(cm[2], lang, depth + 1);
    if (verbHit) return wrap(verbHit + ' ' + restTrans);
  }
  if ((cm = trimmed.match(/^Pratinjau\s+(.+?)\s+—\s+(.+)$/))) {
    return wrap(ERP_COMP_TEMPLATES.previewOf[col].replace('$1', erpT(cm[1], lang, depth + 1)).replace('$2', cm[2]));
  }
  if ((cm = trimmed.match(/^Modul\s+(.+)$/))) {
    return wrap(ERP_COMP_TEMPLATES.moduleOf[col].replace('$1', erpT(cm[1], lang, depth + 1)));
  }
  if ((cm = trimmed.match(/^Agenda\s+(.+)$/)) && ERP_LONG_MONTH_RE.test(cm[1])) {
    ERP_LONG_MONTH_RE.lastIndex = 0;
    return wrap(ERP_COMP_TEMPLATES.agendaOf[col].replace('$1', translateIndonesianDates(cm[1], col)));
  }
  ERP_LONG_MONTH_RE.lastIndex = 0;

  if ((cm = trimmed.match(/^Tren\s+(.+?)\s+(?:Bulanan|per Bulan)$/i))) {
    const mid = erpT(cm[1], lang, depth + 1);
    return wrap(ERP_COMP_TEMPLATES.trendMonth[col].replace('$1', mid));
  }
  if ((cm = trimmed.match(/^Distribusi\s+(.+)$/i))) {
    const mid = erpT(cm[1], lang, depth + 1);
    return wrap(ERP_COMP_TEMPLATES.dist[col].replace('$1', mid));
  }
  if ((cm = trimmed.match(/^(.+?)\s+(?:per|Berdasarkan)\s+(.+)$/i)) && trimmed.length <= 75) {
    const p1 = erpT(cm[1].trim(), lang, depth + 1);
    const p2 = erpT(cm[2].trim(), lang, depth + 1);
    if (p1 !== cm[1].trim() || p2 !== cm[2].trim()) {
      return wrap(ERP_COMP_TEMPLATES.by[col].replace('$1', p1).replace('$2', p2));
    }
  }
  if ((cm = trimmed.match(/^Top\s+(.+)$/)) && trimmed.length <= 65) {
    const rest = erpT(cm[1], lang, depth + 1);
    if (rest !== cm[1]) return wrap(ERP_COMP_TEMPLATES.top[col].replace('$1', rest));
  }
  if ((cm = trimmed.match(/^Rata-rata\s+(.+)$/i)) && trimmed.length <= 65) {
    const rest = erpT(cm[1], lang, depth + 1);
    if (rest !== cm[1]) return wrap(ERP_COMP_TEMPLATES.avgOf[col].replace('$1', rest));
  }
  if ((cm = trimmed.match(/^Jumlah\s+(.+)$/i)) && trimmed.length <= 65) {
    const rest = erpT(cm[1], lang, depth + 1);
    if (rest !== cm[1]) return wrap(ERP_COMP_TEMPLATES.countOf[col].replace('$1', rest));
  }

  // 5. Lepas peluru depan ("• Cabang:") jika ada
  if (/^[•·]\s+/.test(trimmed)) {
    const bullet = trimmed.slice(0, 2);
    const bodyRest = trimmed.slice(2);
    const bodyHit = erpT(bodyRest, lang, depth + 1);
    if (bodyHit !== bodyRest) return wrap(bullet + bodyHit);
  }

  // 6. Pecah string majemuk pada pemisah umum (' • ', ' · ', ' — ', ' - ', ' | ', ': ')
  const seps = [' • ', ' · ', ' — ', ' - ', ' | ', ': '];
  for (let s = 0; s < seps.length; s++) {
    const sep = seps[s];
    if (trimmed.includes(sep)) {
      const parts = trimmed.split(sep);
      let changed = false;
      const mapped = parts.map(part => {
        const t = erpT(part, lang, depth + 1);
        if (t !== part) changed = true;
        return t;
      });
      if (changed) return wrap(mapped.join(sep));
    }
  }

  // 7. Pecah bentuk "Teks (Keterangan)" jika ada bagian utama atau dalam kurung yang dikenali
  const parenGen = trimmed.match(/^(.+?)\s*\(([^()]+)\)$/);
  if (parenGen) {
    const a = erpT(parenGen[1].trim(), lang, depth + 1);
    const b = erpT(parenGen[2].trim(), lang, depth + 1);
    if (a !== parenGen[1].trim() || b !== parenGen[2].trim()) {
      return wrap(`${a} (${b})`);
    }
  }

  // 8. Terjemahan tanggal Indonesia ("Selasa, 22 Desember 2026", "Desember 2026", "22 Des 2026", dll.)
  const dateTranslated = translateIndonesianDates(trimmed, col);
  if (dateTranslated !== trimmed) {
    return wrap(dateTranslated);
  }

  return raw;
}
window.erpT = erpT;

// ============================================================
// CHART.JS GLOBAL LIVE TRANSLATION PLUGIN
// ============================================================
function translateChartInstance(chart, lang) {
  if (!chart || !chart.data) return;
  let orig = ERP_CHART_ORIG.get(chart);
  const curLabels = Array.isArray(chart.data.labels) ? chart.data.labels : [];
  const curDs = Array.isArray(chart.data.datasets) ? chart.data.datasets : [];

  if (!orig || orig.labelCount !== curLabels.length || orig.dsCount !== curDs.length) {
    orig = {
      labelCount: curLabels.length,
      dsCount: curDs.length,
      labels: curLabels.slice(),
      dsLabels: curDs.map(d => d.label),
      appliedLabels: curLabels.slice(),
      appliedDsLabels: curDs.map(d => d.label),
    };
    ERP_CHART_ORIG.set(chart, orig);
  } else {
    // Deteksi jika aplikasi mengganti label chart dengan data baru
    for (let i = 0; i < curLabels.length; i++) {
      if (curLabels[i] !== orig.appliedLabels[i]) orig.labels[i] = curLabels[i];
    }
    for (let i = 0; i < curDs.length; i++) {
      if (curDs[i].label !== orig.appliedDsLabels[i]) orig.dsLabels[i] = curDs[i].label;
    }
  }

  for (let i = 0; i < curLabels.length; i++) {
    const src = orig.labels[i];
    const next = (lang === 'id' || typeof src !== 'string') ? src : erpT(src, lang);
    curLabels[i] = next;
    orig.appliedLabels[i] = next;
  }
  for (let i = 0; i < curDs.length; i++) {
    const src = orig.dsLabels[i];
    const next = (lang === 'id' || typeof src !== 'string') ? src : erpT(src, lang);
    curDs[i].label = next;
    orig.appliedDsLabels[i] = next;
  }
}

function installChartI18nHook() {
  if (_erpChartPluginInstalled || typeof window.Chart === 'undefined' || typeof window.Chart.register !== 'function') return;
  _erpChartPluginInstalled = true;
  window.Chart.register({
    id: 'erpI18nPlugin',
    beforeUpdate(chart) {
      const lang = _erpI18nAppliedLang || getActiveErpLanguage();
      translateChartInstance(chart, lang);
    },
  });
}

function refreshAllActiveCharts() {
  installChartI18nHook();
  if (typeof window.Chart === 'undefined' || !window.Chart.instances) return;
  const instances = Object.values(window.Chart.instances);
  instances.forEach(ch => {
    try {
      if (ch && typeof ch.update === 'function') ch.update('none');
    } catch {}
  });
}

// ============================================================
// DOM WALKER TAHAN DATA STALE & MUTATION OBSERVER
// ============================================================
function applyErpLanguageToDom(langOverride) {
  const prevLang = _erpI18nAppliedLang;
  const lang = langOverride || _erpI18nAppliedLang || getActiveErpLanguage();
  if (langOverride) _erpI18nAppliedLang = lang;
  const meta = ERP_LANGUAGES.find(l => l.code === lang) || ERP_LANGUAGES[0];

  document.documentElement.setAttribute('lang', meta.code);
  document.documentElement.setAttribute('dir', meta.dir);

  if (_erpI18nOrigTitle === null || (document.title && document.title !== _erpI18nAppliedTitle)) {
    _erpI18nOrigTitle = document.title;
  }
  const nextDocTitle = lang === 'id' ? _erpI18nOrigTitle : erpT(_erpI18nOrigTitle, lang);
  _erpI18nAppliedTitle = nextDocTitle;
  if (document.title !== nextDocTitle) document.title = nextDocTitle;

  if (!document.body) return;

  installChartI18nHook();

  _erpI18nMutating = true;
  try {
    // 1. Terjemahkan semua text node (deteksi otomatis jika teks diubah oleh JS aplikasi)
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'CODE' || tag === 'KBD') {
          return NodeFilter.FILTER_REJECT;
        }
        if (p.closest('[data-i18n-ignore="true"]')) return NodeFilter.FILTER_REJECT;
        return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });

    const textNodes = [];
    let cur;
    while ((cur = walker.nextNode())) textNodes.push(cur);

    for (let i = 0; i < textNodes.length; i++) {
      const n = textNodes[i];
      let st = ERP_I18N_TEXT_STATE.get(n);
      if (!st) {
        st = { orig: n.nodeValue, applied: n.nodeValue };
        ERP_I18N_TEXT_STATE.set(n, st);
      } else if (n.nodeValue !== st.applied) {
        // Aplikasi menulis nilai baru ke text node ini — perbarui teks sumber asli
        st.orig = n.nodeValue;
      }
      const next = lang === 'id' ? st.orig : erpT(st.orig, lang);
      st.applied = next;
      if (n.nodeValue !== next) n.nodeValue = next;
    }

    // 2. Terjemahkan atribut placeholder, title, dan aria-label (tahan nilai baru)
    const attrs = ['placeholder', 'title', 'aria-label'];
    document.querySelectorAll('[placeholder], [title], [aria-label]').forEach(el => {
      if (el.closest('[data-i18n-ignore="true"]')) return;
      let st = ERP_I18N_ATTR_STATE.get(el);
      if (!st) {
        st = {};
        ERP_I18N_ATTR_STATE.set(el, st);
      }
      for (let a = 0; a < attrs.length; a++) {
        const attr = attrs[a];
        if (!el.hasAttribute(attr)) continue;
        const curVal = el.getAttribute(attr);
        if (!st[attr]) {
          st[attr] = { orig: curVal, applied: curVal };
        } else if (curVal !== st[attr].applied) {
          st[attr].orig = curVal;
        }
        const nextVal = lang === 'id' ? st[attr].orig : erpT(st[attr].orig, lang);
        st[attr].applied = nextVal;
        if (curVal !== nextVal) el.setAttribute(attr, nextVal);
      }
    });
  } finally {
    _erpI18nMutating = false;
  }

  // Perbarui Chart.js yang aktif dan kirim event jika bahasa benar-benar berganti
  if (langOverride && prevLang !== lang) {
    refreshAllActiveCharts();
    try {
      window.dispatchEvent(new CustomEvent('erp:language-changed', {
        detail: { lang: meta.code, locale: meta.locale, dir: meta.dir },
      }));
    } catch {}
  }
}
window.applyErpLanguageToDom = applyErpLanguageToDom;

function initErpI18nObserver() {
  if (_erpI18nObserver || !document.body || typeof MutationObserver === 'undefined') return;
  _erpI18nObserver = new MutationObserver(() => {
    if (_erpI18nMutating) return;
    const effectiveLang = _erpI18nAppliedLang || getActiveErpLanguage();
    if (effectiveLang === 'id') return;
    clearTimeout(_erpI18nTimer);
    _erpI18nTimer = setTimeout(() => {
      applyErpLanguageToDom(effectiveLang);
      refreshAllActiveCharts();
    }, 55);
  });
  _erpI18nObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['placeholder', 'title', 'aria-label'],
  });
}

// Terapkan atribut lang/dir segera sebelum render agar tidak berkedip (terutama Arab RTL)
(function initI18nImmediate() {
  const lang = getActiveErpLanguage();
  _erpI18nAppliedLang = lang;
  const meta = ERP_LANGUAGES.find(l => l.code === lang) || ERP_LANGUAGES[0];
  document.documentElement.setAttribute('lang', meta.code);
  document.documentElement.setAttribute('dir', meta.dir);
})();

document.addEventListener('DOMContentLoaded', () => {
  installChartI18nHook();
  initErpI18nObserver();
  const lang = getActiveErpLanguage();
  if (lang !== 'id') {
    setTimeout(() => applyErpLanguageToDom(lang), 25);
    setTimeout(() => { applyErpLanguageToDom(lang); refreshAllActiveCharts(); }, 350);
    setTimeout(() => { applyErpLanguageToDom(lang); refreshAllActiveCharts(); }, 1200);
  }
});
