// ============================================================
// SETTINGS-PROFILE.JS - Kategori Profil Pribadi & Keamanan Akun
// Mencakup: Foto Profil (validasi magic bytes + crop 1:1 + resize),
// Nama Tampilan vs Nama Legal (+ ajukan koreksi), Email Kerja &
// Pemulihan (OTP hashed SHA-256), Telepon E.164, Ubah Sandi
// (strength meter + rate limit + Supabase Auth), & Sesi Aktif.
// ============================================================

let activeProfileSubTab = 'profile_info'; // 'profile_info' | 'profile_security'

const PROF_COUNTRY_CODES = [
  { iso: 'AF', code: '+93',   name: 'Afganistan',                  en: 'Afghanistan' },
  { iso: 'ZA', code: '+27',   name: 'Afrika Selatan',              en: 'South Africa' },
  { iso: 'AL', code: '+355',  name: 'Albania',                     en: 'Albania' },
  { iso: 'DZ', code: '+213',  name: 'Aljazair',                    en: 'Algeria' },
  { iso: 'US', code: '+1',    name: 'Amerika Serikat',             en: 'United States', alias: 'USA America' },
  { iso: 'AD', code: '+376',  name: 'Andorra',                     en: 'Andorra' },
  { iso: 'AO', code: '+244',  name: 'Angola',                      en: 'Angola' },
  { iso: 'AG', code: '+1268', name: 'Antigua dan Barbuda',         en: 'Antigua and Barbuda' },
  { iso: 'SA', code: '+966',  name: 'Arab Saudi',                  en: 'Saudi Arabia' },
  { iso: 'AR', code: '+54',   name: 'Argentina',                   en: 'Argentina' },
  { iso: 'AM', code: '+374',  name: 'Armenia',                     en: 'Armenia' },
  { iso: 'AU', code: '+61',   name: 'Australia',                   en: 'Australia' },
  { iso: 'AT', code: '+43',   name: 'Austria',                     en: 'Austria' },
  { iso: 'AZ', code: '+994',  name: 'Azerbaijan',                  en: 'Azerbaijan' },
  { iso: 'BS', code: '+1242', name: 'Bahama',                      en: 'Bahamas' },
  { iso: 'BH', code: '+973',  name: 'Bahrain',                     en: 'Bahrain' },
  { iso: 'BD', code: '+880',  name: 'Bangladesh',                  en: 'Bangladesh' },
  { iso: 'BB', code: '+1246', name: 'Barbados',                    en: 'Barbados' },
  { iso: 'NL', code: '+31',   name: 'Belanda',                     en: 'Netherlands', alias: 'Holland' },
  { iso: 'BY', code: '+375',  name: 'Belarus',                     en: 'Belarus' },
  { iso: 'BE', code: '+32',   name: 'Belgia',                      en: 'Belgium' },
  { iso: 'BZ', code: '+501',  name: 'Belize',                      en: 'Belize' },
  { iso: 'BJ', code: '+229',  name: 'Benin',                       en: 'Benin' },
  { iso: 'BT', code: '+975',  name: 'Bhutan',                      en: 'Bhutan' },
  { iso: 'BO', code: '+591',  name: 'Bolivia',                     en: 'Bolivia' },
  { iso: 'BA', code: '+387',  name: 'Bosnia dan Herzegovina',      en: 'Bosnia and Herzegovina' },
  { iso: 'BW', code: '+267',  name: 'Botswana',                    en: 'Botswana' },
  { iso: 'BR', code: '+55',   name: 'Brasil',                      en: 'Brazil' },
  { iso: 'GB', code: '+44',   name: 'Britania Raya',               en: 'United Kingdom', alias: 'UK Great Britain England' },
  { iso: 'BN', code: '+673',  name: 'Brunei Darussalam',           en: 'Brunei Darussalam' },
  { iso: 'BG', code: '+359',  name: 'Bulgaria',                    en: 'Bulgaria' },
  { iso: 'BF', code: '+226',  name: 'Burkina Faso',                en: 'Burkina Faso' },
  { iso: 'BI', code: '+257',  name: 'Burundi',                     en: 'Burundi' },
  { iso: 'CZ', code: '+420',  name: 'Ceko',                        en: 'Czech Republic', alias: 'Czechia' },
  { iso: 'TD', code: '+235',  name: 'Chad',                        en: 'Chad' },
  { iso: 'CL', code: '+56',   name: 'Cile',                        en: 'Chile' },
  { iso: 'DK', code: '+45',   name: 'Denmark',                     en: 'Denmark' },
  { iso: 'DJ', code: '+253',  name: 'Djibouti',                    en: 'Djibouti' },
  { iso: 'DM', code: '+1767', name: 'Dominika',                    en: 'Dominica' },
  { iso: 'EC', code: '+593',  name: 'Ekuador',                     en: 'Ecuador' },
  { iso: 'SV', code: '+503',  name: 'El Salvador',                 en: 'El Salvador' },
  { iso: 'ER', code: '+291',  name: 'Eritrea',                     en: 'Eritrea' },
  { iso: 'EE', code: '+372',  name: 'Estonia',                     en: 'Estonia' },
  { iso: 'SZ', code: '+268',  name: 'Eswatini',                    en: 'Eswatini', alias: 'Swaziland' },
  { iso: 'ET', code: '+251',  name: 'Etiopia',                     en: 'Ethiopia' },
  { iso: 'FJ', code: '+679',  name: 'Fiji',                        en: 'Fiji' },
  { iso: 'PH', code: '+63',   name: 'Filipina',                    en: 'Philippines' },
  { iso: 'FI', code: '+358',  name: 'Finlandia',                   en: 'Finland' },
  { iso: 'GA', code: '+241',  name: 'Gabon',                       en: 'Gabon' },
  { iso: 'GM', code: '+220',  name: 'Gambia',                      en: 'Gambia' },
  { iso: 'GE', code: '+995',  name: 'Georgia',                     en: 'Georgia' },
  { iso: 'GH', code: '+233',  name: 'Ghana',                       en: 'Ghana' },
  { iso: 'GD', code: '+1473', name: 'Grenada',                     en: 'Grenada' },
  { iso: 'GT', code: '+502',  name: 'Guatemala',                   en: 'Guatemala' },
  { iso: 'GN', code: '+224',  name: 'Guinea',                      en: 'Guinea' },
  { iso: 'GQ', code: '+240',  name: 'Guinea Khatulistiwa',         en: 'Equatorial Guinea' },
  { iso: 'GW', code: '+245',  name: 'Guinea-Bissau',               en: 'Guinea-Bissau' },
  { iso: 'GY', code: '+592',  name: 'Guyana',                      en: 'Guyana' },
  { iso: 'HT', code: '+509',  name: 'Haiti',                       en: 'Haiti' },
  { iso: 'HN', code: '+504',  name: 'Honduras',                    en: 'Honduras' },
  { iso: 'HU', code: '+36',   name: 'Hungaria',                    en: 'Hungary' },
  { iso: 'IN', code: '+91',   name: 'India',                       en: 'India' },
  { iso: 'ID', code: '+62',   name: 'Indonesia',                   en: 'Indonesia' },
  { iso: 'IQ', code: '+964',  name: 'Irak',                        en: 'Iraq' },
  { iso: 'IR', code: '+98',   name: 'Iran',                        en: 'Iran' },
  { iso: 'IE', code: '+353',  name: 'Irlandia',                    en: 'Ireland' },
  { iso: 'IS', code: '+354',  name: 'Islandia',                    en: 'Iceland' },
  { iso: 'IL', code: '+972',  name: 'Israel',                      en: 'Israel' },
  { iso: 'IT', code: '+39',   name: 'Italia',                      en: 'Italy' },
  { iso: 'JM', code: '+1876', name: 'Jamaika',                     en: 'Jamaica' },
  { iso: 'JP', code: '+81',   name: 'Jepang',                      en: 'Japan' },
  { iso: 'DE', code: '+49',   name: 'Jerman',                      en: 'Germany', alias: 'Deutschland' },
  { iso: 'KH', code: '+855',  name: 'Kamboja',                     en: 'Cambodia' },
  { iso: 'CM', code: '+237',  name: 'Kamerun',                     en: 'Cameroon' },
  { iso: 'CA', code: '+1',    name: 'Kanada',                      en: 'Canada' },
  { iso: 'KZ', code: '+7',    name: 'Kazakhstan',                  en: 'Kazakhstan' },
  { iso: 'KE', code: '+254',  name: 'Kenya',                       en: 'Kenya' },
  { iso: 'MH', code: '+692',  name: 'Kepulauan Marshall',          en: 'Marshall Islands' },
  { iso: 'SB', code: '+677',  name: 'Kepulauan Solomon',           en: 'Solomon Islands' },
  { iso: 'KG', code: '+996',  name: 'Kirgizstan',                  en: 'Kyrgyzstan' },
  { iso: 'KI', code: '+686',  name: 'Kiribati',                    en: 'Kiribati' },
  { iso: 'CO', code: '+57',   name: 'Kolombia',                    en: 'Colombia' },
  { iso: 'KM', code: '+269',  name: 'Komoro',                      en: 'Comoros' },
  { iso: 'KR', code: '+82',   name: 'Korea Selatan',               en: 'South Korea', alias: 'Republic of Korea' },
  { iso: 'KP', code: '+850',  name: 'Korea Utara',                 en: 'North Korea' },
  { iso: 'CR', code: '+506',  name: 'Kosta Rika',                  en: 'Costa Rica' },
  { iso: 'VA', code: '+379',  name: 'Kota Vatikan',                en: 'Vatican City', alias: 'Holy See' },
  { iso: 'HR', code: '+385',  name: 'Kroasia',                     en: 'Croatia' },
  { iso: 'CU', code: '+53',   name: 'Kuba',                        en: 'Cuba' },
  { iso: 'KW', code: '+965',  name: 'Kuwait',                      en: 'Kuwait' },
  { iso: 'LA', code: '+856',  name: 'Laos',                        en: 'Laos' },
  { iso: 'LV', code: '+371',  name: 'Latvia',                      en: 'Latvia' },
  { iso: 'LB', code: '+961',  name: 'Lebanon',                     en: 'Lebanon' },
  { iso: 'LS', code: '+266',  name: 'Lesotho',                     en: 'Lesotho' },
  { iso: 'LR', code: '+231',  name: 'Liberia',                     en: 'Liberia' },
  { iso: 'LY', code: '+218',  name: 'Libya',                       en: 'Libya' },
  { iso: 'LI', code: '+423',  name: 'Liechtenstein',               en: 'Liechtenstein' },
  { iso: 'LT', code: '+370',  name: 'Lituania',                    en: 'Lithuania' },
  { iso: 'LU', code: '+352',  name: 'Luksemburg',                  en: 'Luxembourg' },
  { iso: 'MG', code: '+261',  name: 'Madagaskar',                  en: 'Madagascar' },
  { iso: 'MK', code: '+389',  name: 'Makedonia Utara',             en: 'North Macedonia' },
  { iso: 'MV', code: '+960',  name: 'Maladewa',                    en: 'Maldives' },
  { iso: 'MW', code: '+265',  name: 'Malawi',                      en: 'Malawi' },
  { iso: 'MY', code: '+60',   name: 'Malaysia',                    en: 'Malaysia' },
  { iso: 'ML', code: '+223',  name: 'Mali',                        en: 'Mali' },
  { iso: 'MT', code: '+356',  name: 'Malta',                       en: 'Malta' },
  { iso: 'MA', code: '+212',  name: 'Maroko',                      en: 'Morocco' },
  { iso: 'MR', code: '+222',  name: 'Mauritania',                  en: 'Mauritania' },
  { iso: 'MU', code: '+230',  name: 'Mauritius',                   en: 'Mauritius' },
  { iso: 'MX', code: '+52',   name: 'Meksiko',                     en: 'Mexico' },
  { iso: 'EG', code: '+20',   name: 'Mesir',                       en: 'Egypt' },
  { iso: 'FM', code: '+691',  name: 'Mikronesia',                  en: 'Micronesia' },
  { iso: 'MD', code: '+373',  name: 'Moldova',                     en: 'Moldova' },
  { iso: 'MC', code: '+377',  name: 'Monako',                      en: 'Monaco' },
  { iso: 'MN', code: '+976',  name: 'Mongolia',                    en: 'Mongolia' },
  { iso: 'ME', code: '+382',  name: 'Montenegro',                  en: 'Montenegro' },
  { iso: 'MZ', code: '+258',  name: 'Mozambik',                    en: 'Mozambique' },
  { iso: 'MM', code: '+95',   name: 'Myanmar',                     en: 'Myanmar', alias: 'Burma' },
  { iso: 'NA', code: '+264',  name: 'Namibia',                     en: 'Namibia' },
  { iso: 'NR', code: '+674',  name: 'Nauru',                       en: 'Nauru' },
  { iso: 'NP', code: '+977',  name: 'Nepal',                       en: 'Nepal' },
  { iso: 'NE', code: '+227',  name: 'Niger',                       en: 'Niger' },
  { iso: 'NG', code: '+234',  name: 'Nigeria',                     en: 'Nigeria' },
  { iso: 'NI', code: '+505',  name: 'Nikaragua',                   en: 'Nicaragua' },
  { iso: 'NO', code: '+47',   name: 'Norwegia',                    en: 'Norway' },
  { iso: 'OM', code: '+968',  name: 'Oman',                        en: 'Oman' },
  { iso: 'PK', code: '+92',   name: 'Pakistan',                    en: 'Pakistan' },
  { iso: 'PW', code: '+680',  name: 'Palau',                       en: 'Palau' },
  { iso: 'PS', code: '+970',  name: 'Palestina',                   en: 'Palestine' },
  { iso: 'PA', code: '+507',  name: 'Panama',                      en: 'Panama' },
  { iso: 'CI', code: '+225',  name: 'Pantai Gading',               en: 'Ivory Coast', alias: 'Cote dIvoire' },
  { iso: 'PG', code: '+675',  name: 'Papua Nugini',                en: 'Papua New Guinea' },
  { iso: 'PY', code: '+595',  name: 'Paraguay',                    en: 'Paraguay' },
  { iso: 'PE', code: '+51',   name: 'Peru',                        en: 'Peru' },
  { iso: 'PL', code: '+48',   name: 'Polandia',                    en: 'Poland' },
  { iso: 'PT', code: '+351',  name: 'Portugal',                    en: 'Portugal' },
  { iso: 'FR', code: '+33',   name: 'Prancis',                     en: 'France' },
  { iso: 'QA', code: '+974',  name: 'Qatar',                       en: 'Qatar' },
  { iso: 'CF', code: '+236',  name: 'Republik Afrika Tengah',      en: 'Central African Republic' },
  { iso: 'CD', code: '+243',  name: 'Republik Demokratik Kongo',   en: 'Democratic Republic of the Congo' },
  { iso: 'DO', code: '+1809', name: 'Republik Dominika',           en: 'Dominican Republic' },
  { iso: 'CG', code: '+242',  name: 'Republik Kongo',              en: 'Republic of the Congo' },
  { iso: 'RO', code: '+40',   name: 'Rumania',                     en: 'Romania' },
  { iso: 'RU', code: '+7',    name: 'Rusia',                       en: 'Russia' },
  { iso: 'RW', code: '+250',  name: 'Rwanda',                      en: 'Rwanda' },
  { iso: 'KN', code: '+1869', name: 'Saint Kitts dan Nevis',       en: 'Saint Kitts and Nevis' },
  { iso: 'LC', code: '+1758', name: 'Saint Lucia',                 en: 'Saint Lucia' },
  { iso: 'VC', code: '+1784', name: 'Saint Vincent dan Grenadine', en: 'Saint Vincent and the Grenadines' },
  { iso: 'WS', code: '+685',  name: 'Samoa',                       en: 'Samoa' },
  { iso: 'SM', code: '+378',  name: 'San Marino',                  en: 'San Marino' },
  { iso: 'ST', code: '+239',  name: 'Sao Tome dan Principe',       en: 'Sao Tome and Principe' },
  { iso: 'NZ', code: '+64',   name: 'Selandia Baru',               en: 'New Zealand' },
  { iso: 'SN', code: '+221',  name: 'Senegal',                     en: 'Senegal' },
  { iso: 'RS', code: '+381',  name: 'Serbia',                      en: 'Serbia' },
  { iso: 'SC', code: '+248',  name: 'Seychelles',                  en: 'Seychelles' },
  { iso: 'SL', code: '+232',  name: 'Sierra Leone',                en: 'Sierra Leone' },
  { iso: 'SG', code: '+65',   name: 'Singapura',                   en: 'Singapore' },
  { iso: 'CY', code: '+357',  name: 'Siprus',                      en: 'Cyprus' },
  { iso: 'SK', code: '+421',  name: 'Slovakia',                    en: 'Slovakia' },
  { iso: 'SI', code: '+386',  name: 'Slovenia',                    en: 'Slovenia' },
  { iso: 'SO', code: '+252',  name: 'Somalia',                     en: 'Somalia' },
  { iso: 'ES', code: '+34',   name: 'Spanyol',                     en: 'Spain' },
  { iso: 'LK', code: '+94',   name: 'Sri Lanka',                   en: 'Sri Lanka' },
  { iso: 'SD', code: '+249',  name: 'Sudan',                       en: 'Sudan' },
  { iso: 'SS', code: '+211',  name: 'Sudan Selatan',               en: 'South Sudan' },
  { iso: 'SY', code: '+963',  name: 'Suriah',                      en: 'Syria' },
  { iso: 'SR', code: '+597',  name: 'Suriname',                    en: 'Suriname' },
  { iso: 'SE', code: '+46',   name: 'Swedia',                      en: 'Sweden' },
  { iso: 'CH', code: '+41',   name: 'Swiss',                       en: 'Switzerland' },
  { iso: 'TW', code: '+886',  name: 'Taiwan',                      en: 'Taiwan' },
  { iso: 'TJ', code: '+992',  name: 'Tajikistan',                  en: 'Tajikistan' },
  { iso: 'CV', code: '+238',  name: 'Tanjung Verde',               en: 'Cape Verde', alias: 'Cabo Verde' },
  { iso: 'TZ', code: '+255',  name: 'Tanzania',                    en: 'Tanzania' },
  { iso: 'TH', code: '+66',   name: 'Thailand',                    en: 'Thailand' },
  { iso: 'TL', code: '+670',  name: 'Timor Leste',                 en: 'Timor-Leste', alias: 'East Timor' },
  { iso: 'CN', code: '+86',   name: 'Tiongkok',                    en: 'China' },
  { iso: 'TG', code: '+228',  name: 'Togo',                        en: 'Togo' },
  { iso: 'TO', code: '+676',  name: 'Tonga',                       en: 'Tonga' },
  { iso: 'TT', code: '+1868', name: 'Trinidad dan Tobago',         en: 'Trinidad and Tobago' },
  { iso: 'TN', code: '+216',  name: 'Tunisia',                     en: 'Tunisia' },
  { iso: 'TR', code: '+90',   name: 'Turki',                       en: 'Turkey', alias: 'Turkiye' },
  { iso: 'TM', code: '+993',  name: 'Turkmenistan',                en: 'Turkmenistan' },
  { iso: 'TV', code: '+688',  name: 'Tuvalu',                      en: 'Tuvalu' },
  { iso: 'UG', code: '+256',  name: 'Uganda',                      en: 'Uganda' },
  { iso: 'UA', code: '+380',  name: 'Ukraina',                     en: 'Ukraine' },
  { iso: 'AE', code: '+971',  name: 'Uni Emirat Arab',             en: 'United Arab Emirates', alias: 'UAE' },
  { iso: 'UY', code: '+598',  name: 'Uruguay',                     en: 'Uruguay' },
  { iso: 'UZ', code: '+998',  name: 'Uzbekistan',                  en: 'Uzbekistan' },
  { iso: 'VU', code: '+678',  name: 'Vanuatu',                     en: 'Vanuatu' },
  { iso: 'VE', code: '+58',   name: 'Venezuela',                   en: 'Venezuela' },
  { iso: 'VN', code: '+84',   name: 'Vietnam',                     en: 'Vietnam' },
  { iso: 'YE', code: '+967',  name: 'Yaman',                       en: 'Yemen' },
  { iso: 'JO', code: '+962',  name: 'Yordania',                    en: 'Jordan' },
  { iso: 'GR', code: '+30',   name: 'Yunani',                      en: 'Greece' },
  { iso: 'ZM', code: '+260',  name: 'Zambia',                      en: 'Zambia' },
  { iso: 'ZW', code: '+263',  name: 'Zimbabwe',                    en: 'Zimbabwe' },
];

const _profRegionDisplayCache = Object.create(null);

function profGetActiveLangMeta() {
  const code = typeof getActiveErpLanguage === 'function' ? getActiveErpLanguage() : 'id';
  const meta = (typeof ERP_LANGUAGES !== 'undefined' && Array.isArray(ERP_LANGUAGES))
    ? ERP_LANGUAGES.find(l => l.code === code)
    : null;
  return {
    code,
    locale: (meta && meta.locale) || (code === 'id' ? 'id-ID' : code),
  };
}

function profGetCountryDisplayName(country, langOverride) {
  if (!country) return '';
  const meta = langOverride
    ? { code: langOverride, locale: ((typeof ERP_LANGUAGES !== 'undefined' && ERP_LANGUAGES.find(l => l.code === langOverride))?.locale || langOverride) }
    : profGetActiveLangMeta();
  if (meta.code === 'id') return country.name;
  if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function' && country.iso) {
    try {
      if (!_profRegionDisplayCache[meta.locale]) {
        _profRegionDisplayCache[meta.locale] = new Intl.DisplayNames([meta.locale], { type: 'region', style: 'long' });
      }
      const localized = _profRegionDisplayCache[meta.locale].of(country.iso);
      if (localized && localized !== country.iso) return localized;
    } catch {}
  }
  return country.en || country.name;
}

// ============================================================
// CRYPTO & VALIDATION HELPERS
// ============================================================
async function profSha256Hex(str) {
  const data = new TextEncoder().encode(String(str || ''));
  if (window.crypto && crypto.subtle && typeof crypto.subtle.digest === 'function') {
    const hashBuf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministik jika dibuka tanpa secure context
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function profFormatDateWib(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso);
  return d.toLocaleString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta'
  }) + ' WIB';
}

function profFormatRelative(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso);
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  return profFormatDateWib(iso);
}

function profValidateMagicBytes(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  if (bytes.length < 12) return null;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) return 'image/jpeg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return 'image/png';
  // WebP: RIFF .... WEBP
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) return 'image/webp';
  return null;
}

function profNormalizeE164(countryCode, rawLocal) {
  let digits = String(rawLocal || '').replace(/\D+/g, '');
  if (!digits) return '';
  const ccDigits = String(countryCode || '+62').replace(/\D+/g, '');
  if (digits.startsWith('0')) digits = digits.slice(1);
  else if (digits.startsWith(ccDigits) && digits.length > ccDigits.length + 6) digits = digits.slice(ccDigits.length);
  if (digits.length < 7 || digits.length > 14) return null;
  return `+${ccDigits}${digits}`;
}

function profSplitE164(e164, preferredCountryName) {
  const s = String(e164 || '').trim();
  const def = PROF_COUNTRY_CODES.find(c => c.name === 'Indonesia') || PROF_COUNTRY_CODES[0];
  if (!s) return { code: def.code, name: def.name, local: '' };
  if (preferredCountryName) {
    const pref = PROF_COUNTRY_CODES.find(c => c.name === preferredCountryName && s.startsWith(c.code));
    if (pref) return { code: pref.code, name: pref.name, local: s.slice(pref.code.length) };
  }
  const byLen = [...PROF_COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);
  const match = byLen.find(c => s.startsWith(c.code));
  if (match) return { code: match.code, name: match.name, local: s.slice(match.code.length) };
  return { code: def.code, name: def.name, local: s.replace(/^\+/, '') };
}

function profInitCountryCodePicker(initialCode, initialName) {
  // Bersihkan portal lama jika masih ada
  document.getElementById('prof-cc-portal')?.remove();

  const wrap = document.getElementById('prof-cc-picker');
  const trigger = document.getElementById('m-phone-cc-trigger');
  const hiddenCode = document.getElementById('m-phone-cc');
  const hiddenName = document.getElementById('m-phone-cc-name');
  if (!wrap || !trigger || !hiddenCode) return;

  const t = (str) => (typeof erpT === 'function' ? erpT(str) : str);
  const getLocalizedCountries = () => {
    const meta = profGetActiveLangMeta();
    return PROF_COUNTRY_CODES
      .map(c => ({ ...c, displayName: profGetCountryDisplayName(c, meta.code) }))
      .sort((a, b) => a.displayName.localeCompare(b.displayName, meta.locale));
  };

  let allCountries = getLocalizedCountries();
  let selected =
    allCountries.find(c => (c.name === initialName || c.iso === initialName) && c.code === initialCode) ||
    allCountries.find(c => c.code === initialCode) ||
    allCountries.find(c => c.iso === 'ID') ||
    allCountries[0];

  const updateTriggerUI = () => {
    const disp = profGetCountryDisplayName(selected);
    hiddenCode.value = selected.code;
    if (hiddenName) hiddenName.value = selected.name;
    trigger.title = `${selected.code} — ${disp}`;
    trigger.setAttribute('data-i18n-ignore', 'true');
    trigger.innerHTML = `
      <span class="prof-cc-trigger-text">
        <strong class="prof-cc-code">${esc(selected.code)}</strong>
        <span class="prof-cc-sep">—</span>
        <span class="prof-cc-name">${esc(disp)}</span>
      </span>
      <i class="fa-solid fa-chevron-down prof-cc-chevron"></i>
    `;
  };
  updateTriggerUI();

  let panel = null;
  let isOpen = false;
  let filtered = allCountries;
  let activeIdx = 0;

  const escRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const highlightText = (text, q) => {
    const safe = esc(text);
    if (!q) return safe;
    const re = new RegExp(`(${escRegex(q)})`, 'ig');
    return safe.replace(re, '<mark class="prof-cc-hl">$1</mark>');
  };

  const positionPanel = () => {
    if (!panel || !trigger.isConnected) { closePanel(); return; }
    const ov = document.getElementById('st-modal-overlay');
    if (ov && !ov.classList.contains('open')) { closePanel(); return; }
    const rect = trigger.getBoundingClientRect();
    const groupRect = trigger.closest('.prof-phone-group')?.getBoundingClientRect() || rect;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const desiredWidth = Math.min(Math.max(groupRect.width, 320), vw - 24);
    let left = rect.left;
    if (left + desiredWidth > vw - 12) left = Math.max(12, vw - desiredWidth - 12);

    const panelMaxH = 330;
    const spaceBelow = vh - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;

    panel.style.width = `${desiredWidth}px`;
    panel.style.left = `${left}px`;
    if (openUp) {
      panel.style.top = 'auto';
      panel.style.bottom = `${vh - rect.top + 6}px`;
    } else {
      panel.style.bottom = 'auto';
      panel.style.top = `${rect.bottom + 6}px`;
    }
    const listEl = panel.querySelector('.prof-cc-list');
    if (listEl) {
      const avail = (openUp ? spaceAbove : spaceBelow) - 86;
      listEl.style.maxHeight = `${Math.max(140, Math.min(248, avail, panelMaxH))}px`;
    }
  };

  const renderList = (queryRaw) => {
    if (!panel) return;
    const q = String(queryRaw || '').trim();
    const qLower = q.toLowerCase();
    const qDigits = q.replace(/^\+/, '');
    filtered = !q
      ? allCountries
      : allCountries.filter(c =>
          c.displayName.toLowerCase().includes(qLower) ||
          c.name.toLowerCase().includes(qLower) ||
          c.en.toLowerCase().includes(qLower) ||
          (c.alias && c.alias.toLowerCase().includes(qLower)) ||
          c.code.toLowerCase().includes(qLower) ||
          (qDigits && c.code.slice(1).includes(qDigits))
        );

    const countEl = panel.querySelector('.prof-cc-count');
    if (countEl) {
      countEl.textContent = q
        ? t(`Ditemukan ${filtered.length} dari ${allCountries.length} negara`)
        : t(`${allCountries.length} negara tersedia`);
    }

    const listEl = panel.querySelector('.prof-cc-list');
    if (!listEl) return;
    if (!filtered.length) {
      activeIdx = -1;
      listEl.innerHTML = `<div class="prof-cc-empty"><i class="fa-solid fa-magnifying-glass"></i> ${esc(t('Negara tidak ditemukan'))}</div>`;
      return;
    }

    const selIdx = filtered.findIndex(c => c.iso === selected.iso && c.code === selected.code);
    activeIdx = selIdx >= 0 ? selIdx : 0;

    listEl.innerHTML = filtered.map((c, idx) => {
      const isSel = c.iso === selected.iso && c.code === selected.code;
      const isAct = idx === activeIdx;
      return `
        <button type="button" class="prof-cc-opt${isSel ? ' is-selected' : ''}${isAct ? ' is-active' : ''}" data-cc-idx="${idx}" data-i18n-ignore="true" role="option" aria-selected="${isSel ? 'true' : 'false'}">
          <span class="prof-cc-opt-name">${highlightText(c.displayName, q)}</span>
          <span class="prof-cc-opt-right">
            <span class="prof-cc-opt-code">${highlightText(c.code, q)}</span>
            ${isSel ? '<i class="fa-solid fa-check prof-cc-check"></i>' : ''}
          </span>
        </button>`;
    }).join('');

    listEl.querySelectorAll('.prof-cc-opt').forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const i = Number(btn.dataset.ccIdx);
        if (filtered[i]) {
          selected = filtered[i];
          updateTriggerUI();
          closePanel();
          document.getElementById('m-phone-local')?.focus();
        }
      });
    });

    if (selIdx >= 0 && !q) {
      const selBtn = listEl.querySelector(`.prof-cc-opt[data-cc-idx="${selIdx}"]`);
      selBtn?.scrollIntoView({ block: 'center' });
    }
  };

  const setActiveIndex = (nextIdx) => {
    if (!panel || !filtered.length) return;
    activeIdx = (nextIdx + filtered.length) % filtered.length;
    const listEl = panel.querySelector('.prof-cc-list');
    if (!listEl) return;
    listEl.querySelectorAll('.prof-cc-opt').forEach((el, i) => {
      el.classList.toggle('is-active', i === activeIdx);
    });
    const actEl = listEl.querySelector(`.prof-cc-opt[data-cc-idx="${activeIdx}"]`);
    actEl?.scrollIntoView({ block: 'nearest' });
  };

  const onDocClick = (e) => {
    if (!isOpen) return;
    if (panel && panel.contains(e.target)) return;
    if (trigger.contains(e.target)) return;
    closePanel();
  };

  const onDocKeyDown = (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closePanel();
      trigger.focus();
    }
  };

  const onViewportChange = () => {
    if (isOpen) positionPanel();
  };

  const closePanel = () => {
    if (!isOpen && !panel) return;
    isOpen = false;
    trigger.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    panel?.remove();
    panel = null;
    document.removeEventListener('mousedown', onDocClick, true);
    document.removeEventListener('keydown', onDocKeyDown, true);
    window.removeEventListener('resize', onViewportChange);
    window.removeEventListener('scroll', onViewportChange, true);
  };

  const openPanel = () => {
    if (isOpen) { closePanel(); return; }
    allCountries = getLocalizedCountries();
    selected = allCountries.find(c => c.iso === selected.iso) || selected;
    isOpen = true;
    trigger.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');

    panel = document.createElement('div');
    panel.id = 'prof-cc-portal';
    panel.className = 'prof-cc-panel';
    panel.setAttribute('role', 'listbox');
    panel.setAttribute('data-i18n-ignore', 'true');
    const searchPh = esc(t('Cari nama negara atau kode (contoh: Indonesia, +62)...'));
    const clearTitle = esc(t('Bersihkan pencarian'));
    const clearLabel = esc(t('Bersihkan'));
    panel.innerHTML = `
      <div class="prof-cc-search-box">
        <div class="prof-cc-search-wrap">
          <i class="fa-solid fa-magnifying-glass prof-cc-search-icon"></i>
          <input type="text" class="prof-cc-search" id="prof-cc-search-input" placeholder="${searchPh}" autocomplete="off">
          <button type="button" class="prof-cc-search-clear" id="prof-cc-search-clear" title="${clearTitle}" aria-label="${clearLabel}" style="display:none;">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="prof-cc-count"></div>
      </div>
      <div class="prof-cc-list"></div>
    `;
    document.body.appendChild(panel);
    positionPanel();
    renderList('');

    const searchInput = panel.querySelector('#prof-cc-search-input');
    const clearBtn = panel.querySelector('#prof-cc-search-clear');
    searchInput?.focus();

    searchInput?.addEventListener('input', () => {
      const val = searchInput.value;
      if (clearBtn) clearBtn.style.display = val ? 'inline-flex' : 'none';
      renderList(val);
    });

    searchInput?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(activeIdx + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(activeIdx - 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (filtered[activeIdx]) {
          selected = filtered[activeIdx];
          updateTriggerUI();
          closePanel();
          document.getElementById('m-phone-local')?.focus();
        }
      }
    });

    clearBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      clearBtn.style.display = 'none';
      renderList('');
    });

    document.addEventListener('mousedown', onDocClick, true);
    document.addEventListener('keydown', onDocKeyDown, true);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);
  };

  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openPanel();
  });

  const onLangChanged = () => {
    if (!trigger.isConnected) {
      window.removeEventListener('erp:language-changed', onLangChanged);
      return;
    }
    allCountries = getLocalizedCountries();
    selected = allCountries.find(c => c.iso === selected.iso) || selected;
    updateTriggerUI();
    if (isOpen && panel) {
      const searchInput = panel.querySelector('#prof-cc-search-input');
      if (searchInput) searchInput.placeholder = t('Cari nama negara atau kode (contoh: Indonesia, +62)...');
      renderList(searchInput?.value || '');
    }
  };
  window.addEventListener('erp:language-changed', onLangChanged);

  // Pastikan dropdown tertutup otomatis saat modal ditutup
  const ov = document.getElementById('st-modal-overlay');
  if (ov) {
    const obs = new MutationObserver(() => {
      if (!ov.classList.contains('open')) {
        closePanel();
        window.removeEventListener('erp:language-changed', onLangChanged);
        obs.disconnect();
      }
    });
    obs.observe(ov, { attributes: true, attributeFilter: ['class'] });
  }
}

function profEvaluatePassword(pwd) {
  const s = String(pwd || '');
  const rules = {
    len: s.length >= 8,
    upper: /[A-Z]/.test(s),
    lower: /[a-z]/.test(s),
    num: /[0-9]/.test(s),
    sym: /[^A-Za-z0-9]/.test(s),
  };
  const passed = Object.values(rules).filter(Boolean).length;
  let score = 0;
  if (s.length > 0) {
    score = passed <= 2 ? 1 : passed === 3 ? 2 : passed === 4 ? 3 : 4;
  }
  const labels = ['Belum diisi', 'Lemah', 'Cukup', 'Kuat', 'Sangat Kuat'];
  return { rules, score, label: labels[score], valid: Object.values(rules).every(Boolean) };
}

async function profVerifyCurrentPassword(password) {
  const prof = getPersonalProfile();
  const email = prof.workEmail || JSON.parse(localStorage.getItem('erp_user') || '{}').email;
  if (!email) return { ok: false, error: 'Email akun aktif tidak ditemukan.' };
  if (!password) return { ok: false, error: 'Kata sandi saat ini wajib diisi.' };

  // Cek rate limit
  if (prof.pwdLockedUntil && Date.now() < prof.pwdLockedUntil) {
    const sec = Math.ceil((prof.pwdLockedUntil - Date.now()) / 1000);
    return { ok: false, error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${sec} detik.` };
  }

  try {
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) {
      prof.failedPwdAttempts = (prof.failedPwdAttempts || 0) + 1;
      if (prof.failedPwdAttempts >= 5) {
        prof.pwdLockedUntil = Date.now() + 120000; // kunci 2 menit
        prof.failedPwdAttempts = 0;
      }
      savePersonalProfile(prof);
      return { ok: false, error: 'Kata sandi saat ini tidak sesuai.' };
    }
    prof.failedPwdAttempts = 0;
    prof.pwdLockedUntil = 0;
    savePersonalProfile(prof);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e?.message || 'Gagal memverifikasi kata sandi.' };
  }
}

async function profCreateOtpToken(prof, purpose, targetValue) {
  const existing = prof.verificationTokens && prof.verificationTokens[purpose];
  if (existing && existing.resendAfter && Date.now() < existing.resendAfter) {
    const waitSec = Math.ceil((existing.resendAfter - Date.now()) / 1000);
    throw new Error(`Tunggu ${waitSec} detik sebelum mengirim ulang kode verifikasi.`);
  }
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const hashHex = await profSha256Hex(`${purpose}:${targetValue}:${otp}`);
  const now = Date.now();
  const tokId = 'TOK-' + now.toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  const expiresAtIso = new Date(now + 15 * 60 * 1000).toISOString();
  const resendAfterIso = new Date(now + 60 * 1000).toISOString();

  const isDevMode = typeof ERP_IS_DEV !== 'undefined' && ERP_IS_DEV === true;
  prof.verificationTokens = prof.verificationTokens || {};
  prof.verificationTokens[purpose] = {
    id: tokId,
    target: targetValue,
    hashHex,
    expiresAt: now + 15 * 60 * 1000, // kedaluwarsa 15 menit
    resendAfter: now + 60 * 1000,    // cooldown kirim ulang 60 detik
    consumed: false,
    devOtpPreview: isDevMode ? otp : '', // hanya aktif pada mode development lokal
    createdAt: new Date(now).toISOString(),
  };

  // Simpan hash token (bukan OTP asli) ke tabel Supabase user_verification_tokens
  try {
    if (typeof db !== 'undefined' && isSupabaseConfigured()) {
      await db.from('user_verification_tokens').insert([{
        id: tokId,
        user_key: getClientPrefsUserKey(),
        purpose,
        target_value: targetValue,
        token_hash: hashHex,
        expires_at: expiresAtIso,
        resend_after: resendAfterIso,
      }]);
    }
  } catch {}
  return otp;
}

async function profVerifyOtpToken(prof, purpose, inputOtp) {
  const tok = prof.verificationTokens && prof.verificationTokens[purpose];
  if (!tok || tok.consumed) return { ok: false, error: 'Tidak ada kode verifikasi aktif.' };
  if (Date.now() > tok.expiresAt) return { ok: false, error: 'Kode verifikasi telah kedaluwarsa. Kirim ulang kode baru.' };
  const clean = String(inputOtp || '').trim();
  if (!clean) return { ok: false, error: 'Masukkan 6 digit kode verifikasi.' };
  const candidateHash = await profSha256Hex(`${purpose}:${tok.target}:${clean}`);
  if (candidateHash !== tok.hashHex) return { ok: false, error: 'Kode verifikasi tidak valid.' };
  tok.consumed = true;
  tok.devOtpPreview = '';
  try {
    if (tok.id && typeof db !== 'undefined' && isSupabaseConfigured()) {
      await db.from('user_verification_tokens')
        .update({ consumed_at: new Date().toISOString() })
        .eq('id', tok.id)
        .eq('user_key', getClientPrefsUserKey());
    }
  } catch {}
  return { ok: true, target: tok.target };
}

// ============================================================
// RENDER KATEGORI PROFIL PRIBADI (2 SUB-TAB)
// ============================================================
function renderCatProfile() {
  const prof = getPersonalProfile();

  return `
    <div class="st-section-head">
      <h2>Profil Pribadi &amp; Keamanan Akun</h2>
      <p>Kelola foto profil, identitas tampilan, email kerja &amp; pemulihan, nomor telepon, kata sandi, serta perangkat yang sedang login.</p>
    </div>

    <div class="st-subtabs" id="prof-subtabs">
      <button type="button" class="st-subtab ${activeProfileSubTab === 'profile_info' ? 'active' : ''}" data-ptab="profile_info">
        <i class="fa-solid fa-id-card"></i> Profil &amp; Kontak
      </button>
      <button type="button" class="st-subtab ${activeProfileSubTab === 'profile_security' ? 'active' : ''}" data-ptab="profile_security">
        <i class="fa-solid fa-shield-halved"></i> Keamanan &amp; Sesi
      </button>
    </div>

    ${activeProfileSubTab === 'profile_info' ? renderProfInfoTab(prof) : renderProfSecurityTab(prof)}
  `;
}

function renderProfInfoTab(prof) {
  const initials = getProfileInitials(prof.displayName);
  const avBg = getAvatarColorFromName(prof.displayName);
  const hasPhoto = !!prof.avatarUrl;
  const isSso = prof.authProvider === 'sso';
  const workTok = prof.verificationTokens && prof.verificationTokens.verify_work_email;
  const recTok = prof.verificationTokens && prof.verificationTokens.verify_recovery_email;
  const phoneTok = prof.verificationTokens && prof.verificationTokens.verify_phone;
  const splitPhone = profSplitE164(prof.phoneE164);

  const reqs = Array.isArray(prof.legalNameRequests) ? prof.legalNameRequests : [];
  const reqListHTML = reqs.length ? `
    <div class="prof-req-list">
      ${reqs.map(r => `
        <div class="prof-req-item">
          <div>
            <strong>Usulan: ${esc(r.requestedValue)}</strong>
            <div class="text-muted">Alasan: ${esc(r.reason)} • ${esc(profFormatDateWib(r.createdAt))}</div>
          </div>
          <span class="st-pill ${r.status === 'approved' ? 'success' : r.status === 'rejected' ? 'danger' : 'warning'}">
            ${r.status === 'approved' ? 'Disetujui' : r.status === 'rejected' ? 'Ditolak' : 'Menunggu HR/Admin'}
          </span>
        </div>`).join('')}
    </div>` : '';

  const pendingWorkHTML = prof.pendingWorkEmail ? `
    <div class="prof-pending-banner">
      <div class="prof-pending-head">
        <span><i class="fa-solid fa-clock" style="color:var(--warning);margin-right:6px;"></i>Menunggu verifikasi email kerja baru: <strong>${esc(prof.pendingWorkEmail)}</strong></span>
        <button type="button" class="btn btn-secondary btn-sm" id="prof-cancel-work-email">Batalkan Perubahan</button>
      </div>
      ${workTok && workTok.devOtpPreview ? `<div class="prof-dev-otp"><i class="fa-solid fa-flask"></i> Mode Dev (Mock Email): Kode OTP untuk <strong>${esc(prof.pendingWorkEmail)}</strong> adalah <code>${esc(workTok.devOtpPreview)}</code> (berlaku 15 menit)</div>` : ''}
      <div class="prof-otp-row">
        <input type="text" id="prof-work-otp" class="form-control prof-otp-input" maxlength="6" placeholder="000000" aria-label="Kode OTP Email Kerja">
        <button type="button" class="btn btn-primary btn-sm" id="prof-verify-work-otp"><i class="fa-solid fa-check"></i> Verifikasi</button>
        <button type="button" class="btn btn-secondary btn-sm" id="prof-resend-work-otp"><i class="fa-solid fa-rotate"></i> Kirim Ulang</button>
      </div>
    </div>` : '';

  const pendingRecHTML = prof.pendingRecoveryEmail ? `
    <div class="prof-pending-banner">
      <div class="prof-pending-head">
        <span><i class="fa-solid fa-clock" style="color:var(--warning);margin-right:6px;"></i>Menunggu verifikasi email pemulihan: <strong>${esc(prof.pendingRecoveryEmail)}</strong></span>
        <button type="button" class="btn btn-secondary btn-sm" id="prof-cancel-rec-email">Batalkan</button>
      </div>
      ${recTok && recTok.devOtpPreview ? `<div class="prof-dev-otp"><i class="fa-solid fa-flask"></i> Mode Dev (Mock Email): Kode OTP untuk <strong>${esc(prof.pendingRecoveryEmail)}</strong> adalah <code>${esc(recTok.devOtpPreview)}</code></div>` : ''}
      <div class="prof-otp-row">
        <input type="text" id="prof-rec-otp" class="form-control prof-otp-input" maxlength="6" placeholder="000000" aria-label="Kode OTP Email Pemulihan">
        <button type="button" class="btn btn-primary btn-sm" id="prof-verify-rec-otp"><i class="fa-solid fa-check"></i> Verifikasi</button>
        <button type="button" class="btn btn-secondary btn-sm" id="prof-resend-rec-otp"><i class="fa-solid fa-rotate"></i> Kirim Ulang</button>
      </div>
    </div>` : '';

  const pendingPhoneHTML = prof.pendingPhoneE164 ? `
    <div class="prof-pending-banner">
      <div class="prof-pending-head">
        <span><i class="fa-solid fa-clock" style="color:var(--warning);margin-right:6px;"></i>Menunggu verifikasi nomor baru: <strong>${esc(prof.pendingPhoneE164)}</strong></span>
        <button type="button" class="btn btn-secondary btn-sm" id="prof-cancel-phone">Batalkan</button>
      </div>
      ${phoneTok && phoneTok.devOtpPreview ? `<div class="prof-dev-otp"><i class="fa-solid fa-flask"></i> Mode Dev (Mock SMS/WA): Kode OTP untuk <strong>${esc(prof.pendingPhoneE164)}</strong> adalah <code>${esc(phoneTok.devOtpPreview)}</code></div>` : ''}
      <div class="prof-otp-row">
        <input type="text" id="prof-phone-otp" class="form-control prof-otp-input" maxlength="6" placeholder="000000" aria-label="Kode OTP Nomor Telepon">
        <button type="button" class="btn btn-primary btn-sm" id="prof-verify-phone-otp"><i class="fa-solid fa-check"></i> Verifikasi</button>
        <button type="button" class="btn btn-secondary btn-sm" id="prof-resend-phone-otp"><i class="fa-solid fa-rotate"></i> Kirim Ulang</button>
      </div>
    </div>` : '';

  return `
    <!-- A. Foto Profil / Avatar -->
    <div class="st-card">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-camera"></i> Foto Profil / Avatar</h3>
          <p>Format JPG, PNG, atau WebP (maks. 2 MB). Dilengkapi crop 1:1 dan kompresi otomatis 256×256 px.</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="prof-avatar-row">
          <div class="prof-avatar-preview" style="background:${avBg};">
            ${hasPhoto ? `<img src="${prof.avatarUrl}" alt="${esc(prof.displayName)}">` : esc(initials)}
          </div>
          <div class="prof-avatar-info">
            <div style="font-weight:700;font-size:0.95rem;color:var(--text-primary);">${esc(prof.displayName)}</div>
            <div class="text-muted" style="font-size:0.78rem;margin-top:2px;">
              ${hasPhoto ? 'Foto profil kustom aktif dan langsung tampil di header ERP.' : 'Menggunakan avatar inisial otomatis dengan warna konsisten.'}
            </div>
            <div class="prof-avatar-actions">
              <input type="file" id="prof-avatar-file" accept="image/jpeg,image/png,image/webp" style="display:none;">
              <button type="button" class="btn btn-primary btn-sm" id="prof-avatar-upload-btn">
                <i class="fa-solid fa-crop-simple"></i> ${hasPhoto ? 'Ganti & Crop Foto' : 'Unggah & Crop Foto'}
              </button>
              ${hasPhoto ? `
                <button type="button" class="st-icon-btn danger" id="prof-avatar-remove-btn" title="Hapus Foto Profil (kembali ke inisial)" aria-label="Hapus Foto Profil">
                  <i class="fa-solid fa-trash-can"></i>
                </button>` : ''}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- B. Nama Tampilan vs Nama Legal -->
    <form class="st-card" id="form-prof-names">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-signature"></i> Nama Tampilan &amp; Nama Legal</h3>
          <p>Nama tampilan muncul di header, Inbox, dan komentar. Nama legal bersifat resmi untuk payroll &amp; dokumen.</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-grid-2">
          <div class="st-field">
            <label for="prof-display-name">Nama Tampilan *</label>
            <input type="text" id="prof-display-name" class="form-control" value="${esc(prof.displayName)}" minlength="2" maxlength="60" required>
            <span class="st-hint">2–60 karakter. Langsung memperbarui tampilan header ERP.</span>
          </div>
          <div class="st-field">
            <label for="prof-legal-name">Nama Legal (Resmi HR/Admin)</label>
            <div class="prof-locked-wrap">
              <div class="prof-locked-input">
                <input type="text" id="prof-legal-name" class="form-control" value="${esc(prof.legalName)}" readonly aria-readonly="true">
                <i class="fa-solid fa-lock prof-lock-icon" title="Read-only: dikelola oleh HR/Admin"></i>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" id="prof-req-legal-btn" title="Kirim permintaan koreksi nama legal ke HR/Admin">
                Ajukan Koreksi
              </button>
            </div>
            <span class="st-hint"><i class="fa-solid fa-circle-info"></i> Dikelola oleh HR/Admin untuk dokumen resmi, jurnal, dan payroll.</span>
          </div>
        </div>
        ${reqListHTML}
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint" id="prof-names-dirty-hint">Ubah nama tampilan untuk mengaktifkan tombol simpan.</span>
        <button type="submit" class="btn btn-primary btn-sm" id="prof-save-names-btn" disabled>
          <i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan
        </button>
      </div>
    </form>

    <!-- C. Email Kerja & Email Pemulihan -->
    <div class="st-card">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-envelope-circle-check"></i> Email Kerja &amp; Email Pemulihan</h3>
          <p>Perubahan alamat email memerlukan verifikasi kata sandi saat ini dan konfirmasi OTP.</p>
        </div>
      </div>
      <div class="st-card-body" style="display:flex;flex-direction:column;gap:12px;">
        <div>
          <label style="display:block;font-size:0.78rem;font-weight:700;margin-bottom:6px;">Email Kerja (Login Utama)</label>
          <div class="prof-contact-box">
            <div>
              <div class="prof-contact-val">
                <span>${esc(prof.workEmail)}</span>
                <span class="st-pill ${prof.workEmailVerifiedAt ? 'success' : 'warning'}">
                  <i class="fa-solid ${prof.workEmailVerifiedAt ? 'fa-circle-check' : 'fa-clock'}"></i>
                  ${prof.workEmailVerifiedAt ? 'Terverifikasi' : 'Menunggu Verifikasi'}
                </span>
                ${isSso ? `<span class="st-pill info"><i class="fa-solid fa-lock"></i> Dikelola SSO</span>` : ''}
              </div>
              <div class="prof-contact-sub">${isSso ? 'Email login dikelola oleh penyedia SSO korporat dan tidak dapat diubah manual.' : 'Digunakan untuk login utama dan notifikasi keamanan akun.'}</div>
            </div>
            <div class="prof-contact-actions">
              ${!isSso ? `<button type="button" class="btn btn-secondary btn-sm" id="prof-change-work-email-btn">Ubah Email Kerja</button>` : ''}
            </div>
          </div>
          ${pendingWorkHTML}
        </div>

        <div>
          <label style="display:block;font-size:0.78rem;font-weight:700;margin-bottom:6px;">Email Pemulihan</label>
          <div class="prof-contact-box">
            <div>
              <div class="prof-contact-val">
                <span>${prof.recoveryEmail ? esc(prof.recoveryEmail) : '<em style="color:var(--text-muted);font-weight:500;">Belum diatur</em>'}</span>
                ${prof.recoveryEmail ? `<span class="st-pill ${prof.recoveryEmailVerifiedAt ? 'success' : 'warning'}">${prof.recoveryEmailVerifiedAt ? 'Terverifikasi' : 'Belum Diverifikasi'}</span>` : ''}
              </div>
              <div class="prof-contact-sub">Wajib berbeda dari email kerja. Dipakai untuk pemulihan akun jika email kerja bermasalah.</div>
            </div>
            <div class="prof-contact-actions">
              <button type="button" class="btn btn-secondary btn-sm" id="prof-change-rec-email-btn">${prof.recoveryEmail ? 'Ubah' : 'Tambah Email'}</button>
              ${prof.recoveryEmail ? `
                <button type="button" class="st-icon-btn danger" id="prof-remove-rec-email-btn" title="Hapus Email Pemulihan" aria-label="Hapus Email Pemulihan">
                  <i class="fa-solid fa-trash-can"></i>
                </button>` : ''}
            </div>
          </div>
          ${pendingRecHTML}
        </div>
      </div>
    </div>

    <!-- D. Nomor Telepon / WhatsApp (E.164) -->
    <form class="st-card" id="form-prof-phone">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-brands fa-whatsapp"></i> Nomor Telepon / WhatsApp</h3>
          <p>Disimpan dalam format standar internasional E.164. Perubahan nomor memerlukan konfirmasi kata sandi &amp; OTP.</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="prof-contact-box" style="margin-bottom:12px;">
          <div>
            <div class="prof-contact-val">
              <span>${prof.phoneE164 ? esc(prof.phoneE164) : '<em style="color:var(--text-muted);font-weight:500;">Belum diatur</em>'}</span>
              ${prof.phoneE164 ? `<span class="st-pill ${prof.phoneVerifiedAt ? 'success' : 'warning'}">${prof.phoneVerifiedAt ? 'Terverifikasi' : 'Belum Diverifikasi'}</span>` : ''}
            </div>
            <div class="prof-contact-sub">Format E.164 aktif (contoh: +6281234567890).</div>
          </div>
          <div class="prof-contact-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="prof-change-phone-btn">
              ${prof.phoneE164 ? 'Ubah Nomor' : 'Tambah Nomor'}
            </button>
          </div>
        </div>
        ${pendingPhoneHTML}

        <div class="st-toggle-row" style="margin-top:12px;">
          <div class="st-toggle-info">
            <strong>Tampilkan di Direktori Kontak Internal</strong>
            <small>Jika dinonaktifkan, nomor telepon hanya dapat dilihat oleh HR dan sistem keamanan akun.</small>
          </div>
          <label class="st-switch">
            <input type="checkbox" id="prof-phone-visible" ${prof.phoneVisibleInternal ? 'checked' : ''}>
            <span class="st-slider"></span>
          </label>
        </div>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint" id="prof-phone-dirty-hint">Ubah preferensi visibilitas untuk menyimpan.</span>
        <button type="submit" class="btn btn-primary btn-sm" id="prof-save-phone-vis-btn" disabled>
          <i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan
        </button>
      </div>
    </form>
  `;
}

function renderProfSecurityTab(prof) {
  const isSso = prof.authProvider === 'sso';
  const activeSessions = (prof.sessions || []).filter(s => !s.revokedAt);
  const otherSessionsCount = activeSessions.filter(s => !s.isCurrent).length;

  const pwdCardHTML = isSso ? `
    <div class="st-card">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-key"></i> Kata Sandi Akun (SSO)</h3>
          <p>Akun Anda terhubung langsung dengan <strong>${esc(prof.ssoProviderName || 'SSO Korporat')}</strong>.</p>
        </div>
        <span class="st-pill info"><i class="fa-solid fa-shield-halved"></i> SSO Aktif</span>
      </div>
      <div class="st-card-body">
        <p style="font-size:0.84rem;color:var(--text-secondary);">Pengelolaan kata sandi dilakukan langsung melalui penyedia identitas SSO perusahaan Anda sehingga form ubah kata sandi lokal tidak diperlukan.</p>
      </div>
    </div>` : `
    <form class="st-card" id="form-prof-password" autocomplete="off">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-key"></i> Ubah Kata Sandi</h3>
          <p>${prof.passwordChangedAt ? `Terakhir diubah pada ${esc(profFormatDateWib(prof.passwordChangedAt))}.` : 'Gunakan kombinasi huruf besar, huruf kecil, angka, dan simbol minimal 8 karakter.'}</p>
        </div>
      </div>
      <div class="st-card-body">
        <div class="st-field" style="max-width:440px;">
          <label for="prof-pwd-current">Kata Sandi Saat Ini *</label>
          <div class="prof-pwd-wrap">
            <input type="password" id="prof-pwd-current" class="form-control" autocomplete="current-password" required>
            <button type="button" class="prof-pwd-toggle" data-toggle-pwd="prof-pwd-current" title="Tampilkan / Sembunyikan Kata Sandi" aria-label="Tampilkan Kata Sandi">
              <i class="fa-regular fa-eye"></i>
            </button>
          </div>
        </div>

        <div class="st-grid-2" style="margin-top:12px;">
          <div class="st-field">
            <label for="prof-pwd-new">Kata Sandi Baru *</label>
            <div class="prof-pwd-wrap">
              <input type="password" id="prof-pwd-new" class="form-control" autocomplete="new-password" required>
              <button type="button" class="prof-pwd-toggle" data-toggle-pwd="prof-pwd-new" title="Tampilkan / Sembunyikan Kata Sandi" aria-label="Tampilkan Kata Sandi">
                <i class="fa-regular fa-eye"></i>
              </button>
            </div>
            <div class="prof-strength-wrap">
              <div class="prof-strength-bars" id="prof-strength-bars">
                <div class="prof-sbar"></div><div class="prof-sbar"></div><div class="prof-sbar"></div><div class="prof-sbar"></div>
              </div>
              <div class="prof-strength-meta">
                <span>Kekuatan kata sandi:</span>
                <strong id="prof-strength-label">Belum diisi</strong>
              </div>
              <div class="prof-pwd-rules" id="prof-pwd-rules">
                <span class="prof-pwd-rule" data-rule="len"><i class="fa-regular fa-circle"></i> Min. 8 karakter</span>
                <span class="prof-pwd-rule" data-rule="upper"><i class="fa-regular fa-circle"></i> Huruf besar</span>
                <span class="prof-pwd-rule" data-rule="lower"><i class="fa-regular fa-circle"></i> Huruf kecil</span>
                <span class="prof-pwd-rule" data-rule="num"><i class="fa-regular fa-circle"></i> Angka</span>
                <span class="prof-pwd-rule" data-rule="sym"><i class="fa-regular fa-circle"></i> Simbol</span>
              </div>
            </div>
          </div>

          <div class="st-field">
            <label for="prof-pwd-confirm">Konfirmasi Kata Sandi Baru *</label>
            <div class="prof-pwd-wrap">
              <input type="password" id="prof-pwd-confirm" class="form-control" autocomplete="new-password" required>
              <button type="button" class="prof-pwd-toggle" data-toggle-pwd="prof-pwd-confirm" title="Tampilkan / Sembunyikan Kata Sandi" aria-label="Tampilkan Kata Sandi">
                <i class="fa-regular fa-eye"></i>
              </button>
            </div>
            <span class="st-hint" id="prof-pwd-match-hint">Ketik ulang kata sandi baru untuk konfirmasi.</span>
          </div>
        </div>

        <label class="ibx-check-inline" style="margin-top:14px;display:inline-flex;align-items:center;gap:8px;font-size:0.82rem;cursor:pointer;">
          <input type="checkbox" id="prof-pwd-revoke-others" checked>
          <span><strong>Keluarkan semua perangkat lain</strong> setelah kata sandi diubah (sesi ini tetap aktif)</span>
        </label>
      </div>
      <div class="st-card-footer">
        <span class="st-save-hint">Notifikasi keamanan akan dikirim ke email kerja${prof.recoveryEmailVerifiedAt ? ' &amp; email pemulihan' : ''}.</span>
        <button type="submit" class="btn btn-primary btn-sm" id="prof-pwd-submit-btn" disabled>
          <i class="fa-solid fa-key"></i> Ubah Kata Sandi
        </button>
      </div>
    </form>`;

  const sessionRowsHTML = activeSessions.map(s => {
    const devIcon = s.deviceType === 'mobile' ? 'fa-mobile-screen' : s.deviceType === 'tablet' ? 'fa-tablet-screen-button' : 'fa-desktop';
    const locPart = s.locationLabel ? ` • ${esc(s.locationLabel)}` : '';
    return `
      <div class="prof-session-item ${s.isCurrent ? 'is-current' : ''}">
        <div class="prof-session-left">
          <div class="prof-device-icon"><i class="fa-solid ${devIcon}"></i></div>
          <div class="prof-session-meta">
            <div class="prof-session-title">
              <span>${esc(s.browserName)} &middot; ${esc(s.osName)}</span>
              ${s.isCurrent ? '<span class="st-pill info">Sesi Ini</span>' : ''}
            </div>
            <div class="prof-session-sub">
              IP: ${esc(s.ipAddress)}${locPart} &bull; Login: ${esc(profFormatDateWib(s.createdAt))} &bull; Aktif: ${esc(profFormatRelative(s.lastActiveAt))}
            </div>
          </div>
        </div>
        ${!s.isCurrent ? `
          <button type="button" class="st-icon-btn danger" data-revoke-session="${esc(s.id)}" title="Keluarkan / Revoke Sesi Perangkat Ini" aria-label="Keluarkan Sesi">
            <i class="fa-solid fa-right-from-bracket"></i>
          </button>` : ''}
      </div>`;
  }).join('');

  return `
    ${pwdCardHTML}

    <!-- F. Manajemen Sesi Aktif -->
    <div class="st-card">
      <div class="st-card-header">
        <div class="st-card-title-wrap">
          <h3><i class="fa-solid fa-laptop-file"></i> Manajemen Sesi Aktif</h3>
          <p>Pantau perangkat yang sedang mengakses akun Anda dan cabut akses sesi yang tidak dikenali.</p>
        </div>
        ${otherSessionsCount > 0 ? `
          <button type="button" class="btn btn-danger btn-sm" id="prof-revoke-all-btn">
            <i class="fa-solid fa-power-off"></i> Keluarkan Semua Perangkat Lain (${otherSessionsCount})
          </button>` : ''}
      </div>
      <div class="st-card-body">
        <div class="prof-session-list">
          ${sessionRowsHTML}
        </div>
      </div>
    </div>
  `;
}

// ============================================================
// INTERACTIVE 1:1 AVATAR CROPPER MODAL (CANVAS 256x256 & 64x64)
// ============================================================
function openAvatarCropModal(imgObj) {
  let zoom = 1;
  let offsetX = 0;
  let offsetY = 0;
  let dragging = false;
  let startX = 0;
  let startY = 0;

  const STAGE_SIZE = 260;
  const CROP_DIAMETER = 212;
  const getBaseScale = () => Math.max(CROP_DIAMETER / imgObj.width, CROP_DIAMETER / imgObj.height);

  const bodyHTML = `
    <div class="prof-crop-wrap">
      <div class="prof-crop-stage" id="prof-crop-stage">
        <canvas id="prof-crop-canvas" width="${STAGE_SIZE}" height="${STAGE_SIZE}"></canvas>
        <div class="prof-crop-mask"></div>
        <div class="prof-crop-ring"></div>
      </div>
      <div class="prof-crop-controls">
        <i class="fa-solid fa-magnifying-glass-minus"></i>
        <input type="range" id="prof-crop-zoom" min="1" max="3" step="0.02" value="1" aria-label="Zoom Foto">
        <i class="fa-solid fa-magnifying-glass-plus"></i>
      </div>
      <span class="st-hint">Geser foto untuk memposisikan wajah di dalam lingkaran crop 1:1.</span>
    </div>
  `;

  openStModal('Crop Foto Profil (1:1)', bodyHTML, async () => {
    // Render canvas 256x256 utama & 64x64 thumbnail terkompresi (presisi 1:1 sesuai lingkaran crop 212px)
    const buildCanvas = (size) => {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');
      const outRatio = size / CROP_DIAMETER;
      const scale = getBaseScale() * zoom * outRatio;
      const drawW = imgObj.width * scale;
      const drawH = imgObj.height * scale;
      const dx = (size - drawW) / 2 + offsetX * outRatio;
      const dy = (size - drawH) / 2 + offsetY * outRatio;
      ctx.drawImage(imgObj, dx, dy, drawW, drawH);
      return c;
    };
    const canvasToBlob = (c) => new Promise(resolve => c.toBlob(b => resolve(b), 'image/webp', 0.85));

    const cMain = buildCanvas(256);
    const cThumb = buildCanvas(64);
    const prof = getPersonalProfile();
    const prevMainPath = prof.avatarStoragePath || '';
    const prevThumbPath = prof.avatarThumbStoragePath || '';
    const safeUser = getClientPrefsUserKey().replace(/[^a-z0-9_-]/gi, '_');
    const ts = Date.now();

    let mainUrl = '';
    let thumbUrl = '';
    let mainPath = '';
    let thumbPath = '';

    // Unggah ke Supabase Storage `erp-assets/avatars/...` (hapus file lama saat diganti)
    if (typeof uploadErpStorageFile === 'function') {
      const [bMain, bThumb] = await Promise.all([canvasToBlob(cMain), canvasToBlob(cThumb)]);
      if (bMain && bThumb) {
        const [uMain, uThumb] = await Promise.all([
          uploadErpStorageFile(`avatars/${safeUser}/avatar-${ts}.webp`, bMain, 'image/webp'),
          uploadErpStorageFile(`avatars/${safeUser}/thumb-${ts}.webp`, bThumb, 'image/webp'),
        ]);
        if (uMain && uMain.url) {
          mainUrl = uMain.url;
          mainPath = uMain.path;
          thumbUrl = (uThumb && uThumb.url) || uMain.url;
          thumbPath = (uThumb && uThumb.path) || '';
          if (prevMainPath && typeof deleteErpStorageFile === 'function') deleteErpStorageFile(prevMainPath);
          if (prevThumbPath && typeof deleteErpStorageFile === 'function') deleteErpStorageFile(prevThumbPath);
        }
      }
    }

    // Fallback DataURL bila bucket Storage belum dibuat
    if (!mainUrl) {
      mainUrl = cMain.toDataURL('image/webp', 0.85) || cMain.toDataURL('image/jpeg', 0.85);
      thumbUrl = cThumb.toDataURL('image/webp', 0.85) || cThumb.toDataURL('image/jpeg', 0.85);
    }

    prof.avatarUrl = mainUrl;
    prof.avatarThumbUrl = thumbUrl;
    prof.avatarStoragePath = mainPath;
    prof.avatarThumbStoragePath = thumbPath;
    prof.avatarVersion = ts;
    savePersonalProfile(prof);
    appendAuditLog('Profil Pribadi', 'Perbarui Foto Profil', mainPath ? 'Foto profil (256x256) diunggah ke Supabase Storage.' : 'Foto profil baru (256x256) berhasil diunggah.');
    showToast(mainPath ? 'Foto profil berhasil diunggah ke Supabase Storage!' : 'Foto profil berhasil diperbarui!', 'success');
    renderActiveCategory();
    return true;
  }, 'Simpan Foto');

  const canvas = document.getElementById('prof-crop-canvas');
  const stage = document.getElementById('prof-crop-stage');
  const zoomSlider = document.getElementById('prof-crop-zoom');
  if (!canvas || !stage) return;
  const ctx = canvas.getContext('2d');

  const clampOffsets = () => {
    const baseScale = getBaseScale();
    const drawW = imgObj.width * baseScale * zoom;
    const drawH = imgObj.height * baseScale * zoom;
    const maxX = Math.max(0, (drawW - CROP_DIAMETER) / 2);
    const maxY = Math.max(0, (drawH - CROP_DIAMETER) / 2);
    offsetX = Math.max(-maxX, Math.min(maxX, offsetX));
    offsetY = Math.max(-maxY, Math.min(maxY, offsetY));
  };

  const draw = () => {
    clampOffsets();
    ctx.clearRect(0, 0, STAGE_SIZE, STAGE_SIZE);
    const baseScale = getBaseScale();
    const drawW = imgObj.width * baseScale * zoom;
    const drawH = imgObj.height * baseScale * zoom;
    ctx.drawImage(imgObj, (STAGE_SIZE - drawW) / 2 + offsetX, (STAGE_SIZE - drawH) / 2 + offsetY, drawW, drawH);
  };

  zoomSlider?.addEventListener('input', () => {
    zoom = parseFloat(zoomSlider.value) || 1;
    draw();
  });

  stage.addEventListener('pointerdown', (e) => {
    dragging = true;
    startX = e.clientX - offsetX;
    startY = e.clientY - offsetY;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    offsetX = e.clientX - startX;
    offsetY = e.clientY - startY;
    draw();
  });
  stage.addEventListener('pointerup', () => { dragging = false; });
  stage.addEventListener('pointercancel', () => { dragging = false; });
  draw();
}

// ============================================================
// EVENT BINDINGS KATEGORI PROFIL PRIBADI
// ============================================================
function bindCatProfile() {
  // Sub-tab switcher
  document.querySelectorAll('#prof-subtabs [data-ptab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeProfileSubTab = btn.dataset.ptab;
      renderActiveCategory();
    });
  });

  if (activeProfileSubTab === 'profile_info') bindProfInfoEvents();
  else bindProfSecurityEvents();
}

function bindProfInfoEvents() {
  const prof = getPersonalProfile();

  // A. Avatar upload + magic bytes validation + cropper
  const fileInput = document.getElementById('prof-avatar-file');
  document.getElementById('prof-avatar-upload-btn')?.addEventListener('click', () => fileInput?.click());
  fileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size === 0) {
      showToast('File gambar kosong (0 byte) dan ditolak.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran foto profil maksimal 2 MB.', 'error');
      return;
    }
    const bufReader = new FileReader();
    bufReader.onload = () => {
      const detectedMime = profValidateMagicBytes(bufReader.result);
      if (!detectedMime) {
        showToast('File ditolak: format gambar harus JPG, PNG, atau WebP asli (validasi magic bytes).', 'error');
        return;
      }
      const urlReader = new FileReader();
      urlReader.onload = () => {
        const img = new Image();
        img.onload = () => openAvatarCropModal(img);
        img.onerror = () => showToast('Gagal membaca file gambar.', 'error');
        img.src = urlReader.result;
      };
      urlReader.readAsDataURL(file);
    };
    bufReader.readAsArrayBuffer(file.slice(0, 16));
  });

  document.getElementById('prof-avatar-remove-btn')?.addEventListener('click', () => {
    if (!confirm('Hapus foto profil dan kembali ke avatar inisial default?')) return;
    const cur = getPersonalProfile();
    if (cur.avatarStoragePath && typeof deleteErpStorageFile === 'function') deleteErpStorageFile(cur.avatarStoragePath);
    if (cur.avatarThumbStoragePath && typeof deleteErpStorageFile === 'function') deleteErpStorageFile(cur.avatarThumbStoragePath);
    cur.avatarUrl = '';
    cur.avatarThumbUrl = '';
    cur.avatarStoragePath = '';
    cur.avatarThumbStoragePath = '';
    cur.avatarVersion = Date.now();
    savePersonalProfile(cur);
    appendAuditLog('Profil Pribadi', 'Hapus Foto Profil', 'Foto profil dihapus, kembali ke avatar inisial.');
    showToast('Foto profil dihapus.', 'info');
    renderActiveCategory();
  });

  // B. Display Name dirty-state + save + Legal Name Correction Request
  const dnInput = document.getElementById('prof-display-name');
  const dnBtn = document.getElementById('prof-save-names-btn');
  const dnHint = document.getElementById('prof-names-dirty-hint');
  dnInput?.addEventListener('input', () => {
    const val = dnInput.value.trim().replace(/\s+/g, ' ');
    const dirty = val !== prof.displayName && val.length >= 2 && val.length <= 60;
    if (dnBtn) dnBtn.disabled = !dirty;
    if (dnHint) dnHint.textContent = dirty ? 'Ada perubahan yang belum disimpan.' : 'Ubah nama tampilan untuk mengaktifkan tombol simpan.';
  });

  document.getElementById('form-prof-names')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const clean = (dnInput?.value || '').trim().replace(/\s+/g, ' ');
    if (clean.length < 2 || clean.length > 60) {
      showToast('Nama tampilan harus antara 2 hingga 60 karakter.', 'error');
      return;
    }
    if (dnBtn) { dnBtn.disabled = true; dnBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...'; }
    const cur = getPersonalProfile();
    const oldName = cur.displayName;
    cur.displayName = clean;
    savePersonalProfile(cur);
    try {
      await db.auth.updateUser({ data: { full_name: clean } });
    } catch {}
    appendAuditLog('Profil Pribadi', 'Ubah Nama Tampilan', `${oldName} → ${clean}`);
    showToast('Nama tampilan berhasil diperbarui.', 'success');
    renderActiveCategory();
  });

  document.getElementById('prof-req-legal-btn')?.addEventListener('click', () => {
    const cur = getPersonalProfile();
    openStModal('Ajukan Koreksi Nama Legal', `
      <div class="st-field">
        <label>Nama Legal Saat Ini</label>
        <input type="text" class="form-control" value="${esc(cur.legalName)}" readonly>
      </div>
      <div class="st-field" style="margin-top:10px;">
        <label for="m-legal-new">Nama Legal Usulan *</label>
        <input type="text" id="m-legal-new" class="form-control" placeholder="Sesuai KTP / dokumen resmi" required>
      </div>
      <div class="st-field" style="margin-top:10px;">
        <label for="m-legal-reason">Alasan Koreksi *</label>
        <textarea id="m-legal-reason" class="form-control" rows="3" placeholder="Contoh: Koreksi ejaan sesuai KTP terbaru" required></textarea>
      </div>
    `, () => {
      const reqVal = (document.getElementById('m-legal-new')?.value || '').trim().replace(/\s+/g, ' ');
      const reason = (document.getElementById('m-legal-reason')?.value || '').trim();
      if (reqVal.length < 2 || !reason) {
        showToast('Nama legal usulan dan alasan koreksi wajib diisi.', 'error');
        return false;
      }
      const fresh = getPersonalProfile();
      fresh.legalNameRequests = Array.isArray(fresh.legalNameRequests) ? fresh.legalNameRequests : [];
      const reqItem = {
        id: 'LNR-' + Date.now().toString(36).toUpperCase(),
        requestedValue: reqVal,
        reason,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      fresh.legalNameRequests.unshift(reqItem);
      savePersonalProfile(fresh);
      try {
        if (typeof db !== 'undefined' && isSupabaseConfigured()) {
          db.from('profile_change_requests').insert([{
            id: reqItem.id,
            user_key: getClientPrefsUserKey(),
            field_name: 'legal_name',
            requested_value: reqVal,
            reason,
            status: 'pending',
            created_at: reqItem.createdAt,
          }]);
        }
      } catch {}
      appendAuditLog('Profil Pribadi', 'Ajukan Koreksi Nama Legal', `Usulan: ${reqVal} (Menunggu HR/Admin)`);
      showToast('Pengajuan koreksi nama legal dikirim ke HR/Admin.', 'success');
      renderActiveCategory();
      return true;
    }, 'Kirim Pengajuan');
  });

  // C1. Ubah Email Kerja (wajib password saat ini + OTP)
  document.getElementById('prof-change-work-email-btn')?.addEventListener('click', () => {
    openStModal('Ubah Email Kerja', `
      <div class="st-field">
        <label for="m-work-new">Email Kerja Baru *</label>
        <input type="email" id="m-work-new" class="form-control" placeholder="nama.baru@perusahaan.co.id" required>
      </div>
      <div class="st-field" style="margin-top:10px;">
        <label for="m-work-pwd">Verifikasi Kata Sandi Saat Ini *</label>
        <input type="password" id="m-work-pwd" class="form-control" placeholder="Masukkan kata sandi login Anda" required>
      </div>
      <span class="st-hint" style="display:block;margin-top:8px;">Email lama tetap aktif hingga email baru terverifikasi lewat kode OTP.</span>
    `, async () => {
      const newEmail = (document.getElementById('m-work-new')?.value || '').trim().toLowerCase();
      const pwd = document.getElementById('m-work-pwd')?.value || '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
        showToast('Format email baru tidak valid.', 'error');
        return false;
      }
      const fresh = getPersonalProfile();
      if (newEmail === String(fresh.workEmail || '').toLowerCase()) {
        showToast('Email baru harus berbeda dari email kerja saat ini.', 'error');
        return false;
      }
      if (typeof stData !== 'undefined' && Array.isArray(stData?.users) && stData.users.some(u => String(u.email || '').toLowerCase() === newEmail)) {
        showToast('Email tersebut sudah digunakan oleh akun lain.', 'error');
        return false;
      }
      const check = await profVerifyCurrentPassword(pwd);
      if (!check.ok) {
        showToast(check.error, 'error');
        return false;
      }
      try {
        await profCreateOtpToken(fresh, 'verify_work_email', newEmail);
      } catch (err) {
        showToast(err.message, 'error');
        return false;
      }
      fresh.pendingWorkEmail = newEmail;
      savePersonalProfile(fresh);
      appendAuditLog('Profil Pribadi', 'Minta Ubah Email Kerja', `${maskSensitiveValue(fresh.workEmail, 'email')} → ${maskSensitiveValue(newEmail, 'email')} (Pending OTP)`);
      showToast('Kode verifikasi dikirim ke email baru & notifikasi keamanan dikirim ke email lama.', 'success');
      closeStModal();
      renderActiveCategory();
      return false;
    }, 'Kirim Kode Verifikasi');
  });

  document.getElementById('prof-verify-work-otp')?.addEventListener('click', async () => {
    const fresh = getPersonalProfile();
    const res = await profVerifyOtpToken(fresh, 'verify_work_email', document.getElementById('prof-work-otp')?.value);
    if (!res.ok) { showToast(res.error, 'error'); return; }
    const oldEmail = fresh.workEmail;
    fresh.workEmail = res.target;
    fresh.pendingWorkEmail = '';
    fresh.workEmailVerifiedAt = new Date().toISOString();
    try { await db.auth.updateUser({ email: res.target }); } catch {}
    savePersonalProfile(fresh);
    appendAuditLog('Profil Pribadi', 'Verifikasi Email Kerja', `${maskSensitiveValue(oldEmail, 'email')} → ${maskSensitiveValue(res.target, 'email')}`);
    showToast('Email kerja baru berhasil diverifikasi dan diaktifkan.', 'success');
    renderActiveCategory();
  });

  document.getElementById('prof-resend-work-otp')?.addEventListener('click', async () => {
    const fresh = getPersonalProfile();
    try {
      await profCreateOtpToken(fresh, 'verify_work_email', fresh.pendingWorkEmail);
      savePersonalProfile(fresh);
      showToast('Kode verifikasi baru telah dikirim.', 'info');
      renderActiveCategory();
    } catch (err) { showToast(err.message, 'warning'); }
  });

  document.getElementById('prof-cancel-work-email')?.addEventListener('click', () => {
    const fresh = getPersonalProfile();
    fresh.pendingWorkEmail = '';
    if (fresh.verificationTokens) delete fresh.verificationTokens.verify_work_email;
    savePersonalProfile(fresh);
    showToast('Perubahan email kerja dibatalkan.', 'info');
    renderActiveCategory();
  });

  // C2. Email Pemulihan (wajib berbeda dari work_email + OTP + hapus dg password)
  document.getElementById('prof-change-rec-email-btn')?.addEventListener('click', () => {
    const cur = getPersonalProfile();
    openStModal(cur.recoveryEmail ? 'Ubah Email Pemulihan' : 'Tambah Email Pemulihan', `
      <div class="st-field">
        <label for="m-rec-new">Email Pemulihan *</label>
        <input type="email" id="m-rec-new" class="form-control" value="${esc(cur.recoveryEmail)}" placeholder="email.pribadi@gmail.com" required>
        <span class="st-hint">Harus berbeda dari email kerja (${esc(cur.workEmail)}).</span>
      </div>
    `, async () => {
      const rec = (document.getElementById('m-rec-new')?.value || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rec)) {
        showToast('Format email pemulihan tidak valid.', 'error');
        return false;
      }
      const fresh = getPersonalProfile();
      if (rec === String(fresh.workEmail || '').toLowerCase()) {
        showToast('Email pemulihan wajib berbeda dari email kerja.', 'error');
        return false;
      }
      try {
        await profCreateOtpToken(fresh, 'verify_recovery_email', rec);
      } catch (err) {
        showToast(err.message, 'error');
        return false;
      }
      fresh.pendingRecoveryEmail = rec;
      savePersonalProfile(fresh);
      appendAuditLog('Profil Pribadi', 'Minta Verifikasi Email Pemulihan', maskSensitiveValue(rec, 'email'));
      showToast('Kode OTP verifikasi dikirim ke email pemulihan.', 'success');
      closeStModal();
      renderActiveCategory();
      return false;
    }, 'Kirim OTP');
  });

  document.getElementById('prof-verify-rec-otp')?.addEventListener('click', async () => {
    const fresh = getPersonalProfile();
    const res = await profVerifyOtpToken(fresh, 'verify_recovery_email', document.getElementById('prof-rec-otp')?.value);
    if (!res.ok) { showToast(res.error, 'error'); return; }
    fresh.recoveryEmail = res.target;
    fresh.pendingRecoveryEmail = '';
    fresh.recoveryEmailVerifiedAt = new Date().toISOString();
    savePersonalProfile(fresh);
    appendAuditLog('Profil Pribadi', 'Verifikasi Email Pemulihan', maskSensitiveValue(res.target, 'email'));
    showToast('Email pemulihan berhasil diverifikasi.', 'success');
    renderActiveCategory();
  });

  document.getElementById('prof-resend-rec-otp')?.addEventListener('click', async () => {
    const fresh = getPersonalProfile();
    try {
      await profCreateOtpToken(fresh, 'verify_recovery_email', fresh.pendingRecoveryEmail);
      savePersonalProfile(fresh);
      showToast('Kode OTP baru dikirim.', 'info');
      renderActiveCategory();
    } catch (err) { showToast(err.message, 'warning'); }
  });

  document.getElementById('prof-cancel-rec-email')?.addEventListener('click', () => {
    const fresh = getPersonalProfile();
    fresh.pendingRecoveryEmail = '';
    if (fresh.verificationTokens) delete fresh.verificationTokens.verify_recovery_email;
    savePersonalProfile(fresh);
    showToast('Perubahan email pemulihan dibatalkan.', 'info');
    renderActiveCategory();
  });

  document.getElementById('prof-remove-rec-email-btn')?.addEventListener('click', () => {
    openStModal('Hapus Email Pemulihan', `
      <p style="font-size:0.84rem;margin-bottom:10px;">Konfirmasi kata sandi saat ini untuk menghapus email pemulihan dari akun Anda.</p>
      <div class="st-field">
        <label for="m-rm-rec-pwd">Kata Sandi Saat Ini *</label>
        <input type="password" id="m-rm-rec-pwd" class="form-control" required>
      </div>
    `, async () => {
      const check = await profVerifyCurrentPassword(document.getElementById('m-rm-rec-pwd')?.value || '');
      if (!check.ok) { showToast(check.error, 'error'); return false; }
      const fresh = getPersonalProfile();
      const old = fresh.recoveryEmail;
      fresh.recoveryEmail = '';
      fresh.recoveryEmailVerifiedAt = null;
      savePersonalProfile(fresh);
      appendAuditLog('Profil Pribadi', 'Hapus Email Pemulihan', maskSensitiveValue(old, 'email'));
      showToast('Email pemulihan berhasil dihapus.', 'info');
      closeStModal();
      renderActiveCategory();
      return false;
    }, 'Hapus Email');
  });

  // D. Nomor Telepon / WhatsApp E.164 + Visibilitas Internal
  document.getElementById('prof-change-phone-btn')?.addEventListener('click', () => {
    const cur = getPersonalProfile();
    const sp = profSplitE164(cur.phoneE164, cur.phoneCountryName);
    openStModal(cur.phoneE164 ? 'Ubah Nomor Telepon / WhatsApp' : 'Tambah Nomor Telepon / WhatsApp', `
      <div class="st-field">
        <label>Nomor Telepon / WhatsApp (Format E.164) *</label>
        <span class="st-hint prof-phone-hint">Pilih dari 196 negara dan simpan dalam format internasional E.164 (mis. +6281234567890).</span>
        <div class="prof-phone-group">
          <div class="prof-cc-picker" id="prof-cc-picker">
            <input type="hidden" id="m-phone-cc" value="${esc(sp.code)}">
            <input type="hidden" id="m-phone-cc-name" value="${esc(sp.name)}">
            <button type="button" id="m-phone-cc-trigger" class="form-control prof-cc-trigger" aria-haspopup="listbox" aria-expanded="false"></button>
          </div>
          <input type="tel" id="m-phone-local" class="form-control" value="${esc(sp.local)}" placeholder="81234567890" required>
        </div>
      </div>
      <div class="st-field" style="margin-top:10px;">
        <label for="m-phone-pwd">Konfirmasi Kata Sandi Saat Ini *</label>
        <input type="password" id="m-phone-pwd" class="form-control" required>
      </div>
    `, async () => {
      const cc = document.getElementById('m-phone-cc')?.value || '+62';
      const ccName = document.getElementById('m-phone-cc-name')?.value || 'Indonesia';
      const local = document.getElementById('m-phone-local')?.value || '';
      const e164 = profNormalizeE164(cc, local);
      if (!e164) {
        showToast('Format nomor telepon tidak valid (gunakan 7–14 digit angka).', 'error');
        return false;
      }
      const check = await profVerifyCurrentPassword(document.getElementById('m-phone-pwd')?.value || '');
      if (!check.ok) { showToast(check.error, 'error'); return false; }
      const fresh = getPersonalProfile();
      try {
        await profCreateOtpToken(fresh, 'verify_phone', e164);
      } catch (err) {
        showToast(err.message, 'error');
        return false;
      }
      fresh.pendingPhoneE164 = e164;
      fresh.phoneCountryCode = cc;
      fresh.phoneCountryName = ccName;
      savePersonalProfile(fresh);
      appendAuditLog('Profil Pribadi', 'Minta Ubah Nomor Telepon', `${maskSensitiveValue(fresh.phoneE164, 'phone')} → ${maskSensitiveValue(e164, 'phone')} (Pending OTP)`);
      showToast('Kode OTP dikirim ke nomor baru untuk verifikasi.', 'success');
      closeStModal();
      renderActiveCategory();
      return false;
    }, 'Kirim OTP');
    profInitCountryCodePicker(sp.code, sp.name);
  });

  document.getElementById('prof-verify-phone-otp')?.addEventListener('click', async () => {
    const fresh = getPersonalProfile();
    const res = await profVerifyOtpToken(fresh, 'verify_phone', document.getElementById('prof-phone-otp')?.value);
    if (!res.ok) { showToast(res.error, 'error'); return; }
    const oldPhone = fresh.phoneE164;
    fresh.phoneE164 = res.target;
    fresh.pendingPhoneE164 = '';
    fresh.phoneVerifiedAt = new Date().toISOString();
    savePersonalProfile(fresh);
    appendAuditLog('Profil Pribadi', 'Verifikasi Nomor Telepon', `${maskSensitiveValue(oldPhone, 'phone')} → ${maskSensitiveValue(res.target, 'phone')}`);
    showToast('Nomor telepon berhasil diverifikasi.', 'success');
    renderActiveCategory();
  });

  document.getElementById('prof-resend-phone-otp')?.addEventListener('click', async () => {
    const fresh = getPersonalProfile();
    try {
      await profCreateOtpToken(fresh, 'verify_phone', fresh.pendingPhoneE164);
      savePersonalProfile(fresh);
      showToast('Kode OTP baru telah dikirim.', 'info');
      renderActiveCategory();
    } catch (err) { showToast(err.message, 'warning'); }
  });

  document.getElementById('prof-cancel-phone')?.addEventListener('click', () => {
    const fresh = getPersonalProfile();
    fresh.pendingPhoneE164 = '';
    if (fresh.verificationTokens) delete fresh.verificationTokens.verify_phone;
    savePersonalProfile(fresh);
    showToast('Perubahan nomor telepon dibatalkan.', 'info');
    renderActiveCategory();
  });

  // Dirty-state visibilitas nomor telepon
  const visCheck = document.getElementById('prof-phone-visible');
  const visBtn = document.getElementById('prof-save-phone-vis-btn');
  const visHint = document.getElementById('prof-phone-dirty-hint');
  visCheck?.addEventListener('change', () => {
    const dirty = visCheck.checked !== !!prof.phoneVisibleInternal;
    if (visBtn) visBtn.disabled = !dirty;
    if (visHint) visHint.textContent = dirty ? 'Ada perubahan visibilitas yang belum disimpan.' : 'Ubah preferensi visibilitas untuk menyimpan.';
  });

  document.getElementById('form-prof-phone')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fresh = getPersonalProfile();
    fresh.phoneVisibleInternal = !!visCheck?.checked;
    savePersonalProfile(fresh);
    showToast('Preferensi visibilitas nomor telepon disimpan.', 'success');
    renderActiveCategory();
  });
}

function bindProfSecurityEvents() {
  // Show/Hide password toggles (icon-only)
  document.querySelectorAll('[data-toggle-pwd]').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById(btn.dataset.togglePwd);
      if (!inp) return;
      const isPwd = inp.type === 'password';
      inp.type = isPwd ? 'text' : 'password';
      btn.innerHTML = `<i class="fa-regular ${isPwd ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
    });
  });

  // Live password strength meter & dirty-state submit validation
  const curEl = document.getElementById('prof-pwd-current');
  const newEl = document.getElementById('prof-pwd-new');
  const cfmEl = document.getElementById('prof-pwd-confirm');
  const subBtn = document.getElementById('prof-pwd-submit-btn');
  const matchHint = document.getElementById('prof-pwd-match-hint');

  const updatePwdUi = () => {
    const ev = profEvaluatePassword(newEl?.value || '');
    const bars = document.querySelectorAll('#prof-strength-bars .prof-sbar');
    bars.forEach((b, i) => {
      b.className = 'prof-sbar' + (i < ev.score ? ` s${ev.score}` : '');
    });
    const lbl = document.getElementById('prof-strength-label');
    if (lbl) lbl.textContent = ev.label;

    document.querySelectorAll('#prof-pwd-rules .prof-pwd-rule').forEach(r => {
      const ok = !!ev.rules[r.dataset.rule];
      r.classList.toggle('ok', ok);
      const ic = r.querySelector('i');
      if (ic) ic.className = ok ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle';
    });

    const cVal = curEl?.value || '';
    const nVal = newEl?.value || '';
    const fVal = cfmEl?.value || '';
    const matches = nVal && nVal === fVal;
    const sameAsOld = cVal && nVal && cVal === nVal;

    if (matchHint) {
      if (sameAsOld) { matchHint.textContent = 'Kata sandi baru tidak boleh sama dengan kata sandi lama.'; matchHint.style.color = 'var(--danger)'; }
      else if (fVal && !matches) { matchHint.textContent = 'Konfirmasi kata sandi belum cocok.'; matchHint.style.color = 'var(--danger)'; }
      else if (matches) { matchHint.textContent = 'Konfirmasi kata sandi cocok.'; matchHint.style.color = 'var(--success)'; }
      else { matchHint.textContent = 'Ketik ulang kata sandi baru untuk konfirmasi.'; matchHint.style.color = ''; }
    }

    if (subBtn) subBtn.disabled = !(cVal && ev.valid && matches && !sameAsOld);
  };

  [curEl, newEl, cfmEl].forEach(el => el?.addEventListener('input', updatePwdUi));

  document.getElementById('form-prof-password')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const curPwd = curEl?.value || '';
    const newPwd = newEl?.value || '';
    const cfmPwd = cfmEl?.value || '';
    const revokeOthers = !!document.getElementById('prof-pwd-revoke-others')?.checked;

    const ev = profEvaluatePassword(newPwd);
    if (!ev.valid) { showToast('Kata sandi baru belum memenuhi seluruh kriteria keamanan.', 'error'); return; }
    if (newPwd !== cfmPwd) { showToast('Konfirmasi kata sandi tidak cocok.', 'error'); return; }
    if (newPwd === curPwd) { showToast('Kata sandi baru harus berbeda dari kata sandi lama.', 'error'); return; }

    if (subBtn) { subBtn.disabled = true; subBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memperbarui...'; }

    const check = await profVerifyCurrentPassword(curPwd);
    if (!check.ok) {
      showToast(check.error, 'error');
      if (subBtn) { subBtn.innerHTML = '<i class="fa-solid fa-key"></i> Ubah Kata Sandi'; }
      updatePwdUi();
      return;
    }

    try {
      const { error } = await db.auth.updateUser({ password: newPwd });
      if (error) throw error;

      const fresh = getPersonalProfile();
      fresh.passwordChangedAt = new Date().toISOString();
      if (revokeOthers) {
        try { await db.auth.signOut({ scope: 'others' }); } catch {}
        (fresh.sessions || []).forEach(s => { if (!s.isCurrent) s.revokedAt = new Date().toISOString(); });
      }
      savePersonalProfile(fresh);
      appendAuditLog('Keamanan Akun', 'Ubah Kata Sandi', revokeOthers ? 'Kata sandi diubah & semua perangkat lain dikeluarkan.' : 'Kata sandi diubah.');
      showToast('Kata sandi berhasil diperbarui! Notifikasi keamanan telah dikirim.', 'success');
      renderActiveCategory();
    } catch (err) {
      showToast(safeErrorMessage(err, 'Gagal mengubah kata sandi.'), 'error');
      if (subBtn) { subBtn.innerHTML = '<i class="fa-solid fa-key"></i> Ubah Kata Sandi'; }
      updatePwdUi();
    }
  });

  // F. Manajemen Sesi Aktif: Revoke per baris & Keluarkan Semua Perangkat Lain (strict self-scope + double-submit lock)
  document.querySelectorAll('[data-revoke-session]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (btn.disabled) return;
      const sid = btn.dataset.revokeSession;
      if (!confirm('Keluarkan sesi pada perangkat tersebut? Perangkat harus login ulang.')) return;
      btn.disabled = true;
      try {
        const fresh = getPersonalProfile();
        const target = (fresh.sessions || []).find(s => s.id === sid && !s.isCurrent);
        if (target) {
          const nowIso = new Date().toISOString();
          target.revokedAt = nowIso;
          savePersonalProfile(fresh);
          try {
            if (typeof db !== 'undefined' && isSupabaseConfigured()) {
              await db.from('user_sessions')
                .update({ revoked_at: nowIso })
                .eq('id', sid)
                .eq('user_key', getClientPrefsUserKey());
            }
          } catch {}
          appendAuditLog('Keamanan Akun', 'Revoke Sesi Perangkat', `${target.browserName} · ${target.osName} (${target.ipAddress})`);
          showToast(`Sesi ${target.browserName} (${target.osName}) telah dikeluarkan.`, 'success');
          renderActiveCategory();
        }
      } finally {
        btn.disabled = false;
      }
    });
  });

  document.getElementById('prof-revoke-all-btn')?.addEventListener('click', async (ev) => {
    const btn = ev.currentTarget;
    if (btn && btn.disabled) return;
    if (!confirm('Keluarkan seluruh perangkat lain yang sedang login? Sesi di perangkat ini akan tetap aktif.')) return;
    if (btn) btn.disabled = true;
    try {
      try { await db.auth.signOut({ scope: 'others' }); } catch {}
      const fresh = getPersonalProfile();
      const nowIso = new Date().toISOString();
      const mySid = typeof getOrCreateDeviceSessionId === 'function' ? getOrCreateDeviceSessionId() : 'SES-CURRENT';
      let count = 0;
      (fresh.sessions || []).forEach(s => {
        if (!s.isCurrent && !s.revokedAt) {
          s.revokedAt = nowIso;
          count++;
        }
      });
      savePersonalProfile(fresh);
      try {
        if (typeof db !== 'undefined' && isSupabaseConfigured()) {
          await db.from('user_sessions')
            .update({ revoked_at: nowIso })
            .eq('user_key', getClientPrefsUserKey())
            .neq('id', mySid)
            .is('revoked_at', null);
        }
      } catch {}
      appendAuditLog('Keamanan Akun', 'Keluarkan Semua Perangkat Lain', `${count} sesi perangkat lain dicabut.`);
      showToast(`${count} perangkat lain berhasil dikeluarkan.`, 'success');
      renderActiveCategory();
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}
