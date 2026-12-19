/* ====================================================================
 * Bada GUI GPT "Bifröst" — cloud.js  (☁ クラウドフォルダー)
 *
 * Linux (ext4) / Windows (NTFS) / Mac OS X (HFS+) / Apple (APFS) /
 * Android (FAT32) の 5 つのボリュームの間で、ファイルを相互にコピー /
 * カット & ペーストします。Bada Files と同じ Bada ライブラリ
 * (bada_webos/apps/files/lib: strings / osid / reviser / fsys) を
 * BADA_FILES_LIB に同梱し、その方言の小さなインタープリタ (bf*) で実行します。
 * 名前の変換・属性の見え方・貼り付けの可否は、すべて Bada の関数が決めます。
 * BADA_FILES_LIB は bada_gpt_dojo/tools/embed-cloud.py が書き込みます (手で編集しない)。
 * ==================================================================== */
(function (root) {
"use strict";
var BADA_FILES_LIB = /*BADA_FILES_LIB_BEGIN*/"// fsys.bada — filesystem formats of the Bada Files cloud folder, in Bada.\n//\n// The cloud folder holds one volume per filesystem format:\n//\n//   ext4     Linux            hfsplus  Mac OS X (HFS+)\n//   ntfs     Windows          apfs     Apple File System (macOS / iOS)\n//   fat32    Android (SD card / shared storage)\n//\n// The cloud keeps ONE canonical record per file — POSIX mode, hidden flag,\n// modification time in nanoseconds, link target, original name — and every\n// filesystem is a *view* of that record: what the format can express is\n// shown natively (rwx bits, or R/H attributes; its own time granularity; its\n// own naming rules) and what it cannot express is carried by the cloud, so a\n// file copied  ext4 -> fat32 -> ext4  comes back unchanged.\n\n// reviser.bada — the file Reviser of the Bada Files app, in Bada.\n//\n// The Bada Reviser rewrites a source into another dialect while preserving\n// its meaning.  Here the \"dialects\" are operating systems: a shared file is\n// revised from the conventions of the OS that wrote it into the conventions\n// of the OS that pulls it — and back (mutual conversion):\n//\n//   names      forbidden characters, reserved device names, length limits\n//   paths      separators, drive letters, home directories\n//   text       line endings  CRLF \u003c-> LF \u003c-> CR\n//   shortcuts  .url (Windows) \u003c-> .webloc (macOS/iOS) \u003c-> .desktop (Linux)\n//   scripts    .bat (DOS family) \u003c-> .sh / .command (Unix family)\n//\n// Unmapped words are kept verbatim, exactly like the keyword Reviser.\n\n// osid.bada — every-OS file identification for the Bada Files app, in Bada.\n//\n// A folder in Bada Files is *tolerant*: it accepts a file from any operating\n// system and never rejects one.  A file is identified from three independent\n// witnesses — its content signature (magic bytes), its extension (matched\n// case-insensitively, ignoring trailing dots/spaces) and its text statistics —\n// and anything unusual is recorded as a \"tolerated\" note instead of an error.\n//\n// The originating OS is held as a superposition over the OS catalogue: each\n// piece of evidence adds weight to an OS, the weights are normalised into\n// amplitudes (sum of squares = 1) and the reported OS is the measurement\n// (largest amplitude).  This is a classical simulation of that picture.\n\n// strings.bada — string / list helpers for the Bada Files app, in Bada.\n//\n// The Bada VM gives strings indexing, concatenation and comparison only, so\n// everything else (substring, search, split, case folding ...) is written\n// here in the language itself.  Booleans combine arithmetically:\n//   a * b  = and        a + b  = or\n\ndef substr(s, a, b) {\n  out \u003c- \"\"\n  i \u003c- a\n  -> i \u003c b {\n    out \u003c- out + s[i]\n    i \u003c- i + 1\n  }\n  return out\n}\n\ndef tail(s, a) { return substr(s, a, len(s)) }\n\ndef upper_set() { return \"ABCDEFGHIJKLMNOPQRSTUVWXYZ\" }\ndef lower_set() { return \"abcdefghijklmnopqrstuvwxyz\" }\n\ndef lower_ch(c) {\n  -\u003c (c >= \"A\") * (c \u003c= \"Z\") {\n    u \u003c- upper_set()\n    l \u003c- lower_set()\n    i \u003c- 0\n    -> i \u003c 26 {\n      -\u003c u[i] \u003c-> c { return l[i] }\n      i \u003c- i + 1\n    }\n  }\n  return c\n}\n\ndef upper_ch(c) {\n  -\u003c (c >= \"a\") * (c \u003c= \"z\") {\n    u \u003c- upper_set()\n    l \u003c- lower_set()\n    i \u003c- 0\n    -> i \u003c 26 {\n      -\u003c l[i] \u003c-> c { return u[i] }\n      i \u003c- i + 1\n    }\n  }\n  return c\n}\n\ndef lower(s) {\n  out \u003c- \"\"\n  i \u003c- 0\n  -> i \u003c len(s) {\n    out \u003c- out + lower_ch(s[i])\n    i \u003c- i + 1\n  }\n  return out\n}\n\ndef upper(s) {\n  out \u003c- \"\"\n  i \u003c- 0\n  -> i \u003c len(s) {\n    out \u003c- out + upper_ch(s[i])\n    i \u003c- i + 1\n  }\n  return out\n}\n\n// does `p` occur in `s` at position `at`?\ndef match_at(s, p, at) {\n  -\u003c at + len(p) > len(s) { return 0 }\n  i \u003c- 0\n  -> i \u003c len(p) {\n    -\u003c s[at + i] != p[i] { return 0 }\n    i \u003c- i + 1\n  }\n  return 1\n}\n\ndef starts_with(s, p) { return match_at(s, p, 0) }\n\ndef ends_with(s, p) {\n  -\u003c len(p) > len(s) { return 0 }\n  return match_at(s, p, len(s) - len(p))\n}\n\n// first index of `p` in `s` at or after `from`, or -1\ndef index_of(s, p, from) {\n  i \u003c- from\n  -> i + len(p) \u003c= len(s) {\n    -\u003c match_at(s, p, i) { return i }\n    i \u003c- i + 1\n  }\n  return 0 - 1\n}\n\ndef contains(s, p) { return index_of(s, p, 0) >= 0 }\n\ndef last_index_of(s, p) {\n  i \u003c- len(s) - len(p)\n  -> i >= 0 {\n    -\u003c match_at(s, p, i) { return i }\n    i \u003c- i - 1\n  }\n  return 0 - 1\n}\n\ndef member(xs, x) {\n  i \u003c- 0\n  -> i \u003c len(xs) {\n    -\u003c xs[i] \u003c-> x { return 1 }\n    i \u003c- i + 1\n  }\n  return 0\n}\n\n// is the one-character string `c` one of the characters of `set`?\ndef char_in(set, c) {\n  i \u003c- 0\n  -> i \u003c len(set) {\n    -\u003c set[i] \u003c-> c { return 1 }\n    i \u003c- i + 1\n  }\n  return 0\n}\n\ndef split(s, sep) {\n  out \u003c- []\n  cur \u003c- \"\"\n  i \u003c- 0\n  -> i \u003c len(s) {\n    -\u003c match_at(s, sep, i) {\n      append(out, cur)\n      cur \u003c- \"\"\n      i \u003c- i + len(sep)\n    } >- {\n      cur \u003c- cur + s[i]\n      i \u003c- i + 1\n    }\n  }\n  append(out, cur)\n  return out\n}\n\ndef join(parts, sep) {\n  out \u003c- \"\"\n  i \u003c- 0\n  -> i \u003c len(parts) {\n    -\u003c i > 0 { out \u003c- out + sep }\n    out \u003c- out + parts[i]\n    i \u003c- i + 1\n  }\n  return out\n}\n\ndef replace_all(s, a, b) { return join(split(s, a), b) }\n\n// The Bada lexer has no \"\\r\" escape, so the carriage return is the one\n// constant the host supplies, as the global CR.\ndef cr() { return CR }\n\ndef is_space(c) { return (c \u003c-> \" \") + (c \u003c-> \"\\t\") + (c \u003c-> CR) + (c \u003c-> \"\\n\") }\n\ndef trim_start(s) {\n  i \u003c- 0\n  -> i \u003c len(s) {\n    -\u003c is_space(s[i]) \u003c-> 0 { return i }\n    i \u003c- i + 1\n  }\n  return i\n}\n\ndef trim_end(s, a) {\n  b \u003c- len(s)\n  -> b > a {\n    -\u003c is_space(s[b - 1]) \u003c-> 0 { return b }\n    b \u003c- b - 1\n  }\n  return b\n}\n\ndef trim(s) {\n  a \u003c- trim_start(s)\n  return substr(s, a, trim_end(s, a))\n}\n\ndef is_digit(c) { return (c >= \"0\") * (c \u003c= \"9\") }\n\ndef is_ident(c) {\n  return (c >= \"a\") * (c \u003c= \"z\") + (c >= \"A\") * (c \u003c= \"Z\") + is_digit(c) + (c \u003c-> \"_\")\n}\n\n// Newton square root (floats)\ndef fsqrt(x) {\n  -\u003c x \u003c= 0 { return 0.0 }\n  g \u003c- x\n  -\u003c g \u003c 1.0 { g \u003c- 1.0 }\n  i \u003c- 0\n  -> i \u003c 40 {\n    g \u003c- (g + x / g) / 2.0\n    i \u003c- i + 1\n  }\n  return g\n}\n\n// --- the OS catalogue ------------------------------------------------------\ndef os_list() {\n  return [\"windows\", \"macos\", \"linux\", \"ios\", \"android\", \"classicmac\", \"badaos\"]\n}\n\ndef os_label(os) {\n  -\u003c os \u003c-> \"windows\"    { return \"Windows\" }\n  -\u003c os \u003c-> \"macos\"      { return \"macOS\" }\n  -\u003c os \u003c-> \"linux\"      { return \"Linux / Unix\" }\n  -\u003c os \u003c-> \"ios\"        { return \"iOS / iPadOS\" }\n  -\u003c os \u003c-> \"android\"    { return \"Android\" }\n  -\u003c os \u003c-> \"classicmac\" { return \"Classic Mac OS\" }\n  -\u003c os \u003c-> \"badaos\"     { return \"BadaOS\" }\n  return \"全OS共通\"\n}\n\ndef os_known(os) { return member(os_list(), os) }\n\n// path separator\ndef os_sep(os) {\n  -\u003c os \u003c-> \"windows\"    { return \"\\\\\" }\n  -\u003c os \u003c-> \"classicmac\" { return \":\" }\n  return \"/\"\n}\n\n// line-ending name and its bytes\ndef os_eol(os) {\n  -\u003c os \u003c-> \"windows\"    { return \"crlf\" }\n  -\u003c os \u003c-> \"classicmac\" { return \"cr\" }\n  return \"lf\"\n}\n\ndef eol_bytes(eol) {\n  -\u003c eol \u003c-> \"crlf\" { return [13, 10] }\n  -\u003c eol \u003c-> \"cr\"   { return [13] }\n  return [10]\n}\n\n// characters a file name may not contain\ndef os_forbidden(os) {\n  -\u003c (os \u003c-> \"windows\") + (os \u003c-> \"android\") { return \"\u003c>:\\\"/\\\\|?*\" }\n  -\u003c (os \u003c-> \"macos\") + (os \u003c-> \"ios\")       { return \":/\" }\n  -\u003c os \u003c-> \"classicmac\"                     { return \":\" }\n  return \"/\"\n}\n\ndef os_case_sensitive(os) {\n  -\u003c (os \u003c-> \"linux\") + (os \u003c-> \"ios\") + (os \u003c-> \"badaos\") { return 1 }\n  return 0\n}\n\ndef os_max_name(os) {\n  -\u003c os \u003c-> \"classicmac\" { return 31 }\n  return 255\n}\n\ndef os_home(os) {\n  -\u003c os \u003c-> \"windows\"    { return \"C:\\\\Users\\\\\" }\n  -\u003c os \u003c-> \"macos\"      { return \"/Users/\" }\n  -\u003c os \u003c-> \"ios\"        { return \"/var/mobile/\" }\n  -\u003c os \u003c-> \"android\"    { return \"/storage/emulated/0/\" }\n  -\u003c os \u003c-> \"classicmac\" { return \"Macintosh HD:Users:\" }\n  return \"/home/\"\n}\n\n// the client OS from an HTTP User-Agent (who is pulling the file)\ndef ua_os(ua) {\n  -\u003c contains(ua, \"iPhone\") + contains(ua, \"iPad\") + contains(ua, \"iPod\") { return \"ios\" }\n  -\u003c contains(ua, \"Android\")   { return \"android\" }\n  -\u003c contains(ua, \"Windows\")   { return \"windows\" }\n  -\u003c contains(ua, \"Macintosh\") + contains(ua, \"Mac OS X\") { return \"macos\" }\n  -\u003c contains(ua, \"BadaOS\")    { return \"badaos\" }\n  return \"linux\"\n}\n\n// --- names and extensions (tolerant) ---------------------------------------\n// strip the trailing dots / spaces that Windows silently drops\ndef name_core(name) {\n  b \u003c- len(name)\n  -> b > 1 {\n    c \u003c- name[b - 1]\n    -\u003c (c \u003c-> \".\") + (c \u003c-> \" \") { b \u003c- b - 1 } >- { return substr(name, 0, b) }\n  }\n  return substr(name, 0, b)\n}\n\n// extension, lower-cased, without the dot (\"\" when there is none)\ndef ext_of(name) {\n  n \u003c- name_core(name)\n  d \u003c- last_index_of(n, \".\")\n  -\u003c d \u003c= 0 { return \"\" }\n  e \u003c- lower(tail(n, d + 1))\n  -\u003c len(e) > 12 { return \"\" }\n  -\u003c contains(e, \" \") { return \"\" }\n  return e\n}\n\ndef stem_of(name) {\n  n \u003c- name_core(name)\n  d \u003c- last_index_of(n, \".\")\n  -\u003c d \u003c= 0 { return n }\n  -\u003c ext_of(name) \u003c-> \"\" { return n }\n  return substr(n, 0, d)\n}\n\n// --- extension table: [ext, kind, label, os hint] --------------------------\ndef ext_table() {\n  return [\n    [\"txt\",\"text\",\"Plain text\",\"\"], [\"md\",\"text\",\"Markdown\",\"\"],\n    [\"csv\",\"spreadsheet\",\"CSV table\",\"\"], [\"tsv\",\"spreadsheet\",\"TSV table\",\"\"],\n    [\"json\",\"code\",\"JSON\",\"\"], [\"xml\",\"code\",\"XML\",\"\"], [\"yaml\",\"code\",\"YAML\",\"\"],\n    [\"yml\",\"code\",\"YAML\",\"\"], [\"html\",\"code\",\"HTML page\",\"\"], [\"htm\",\"code\",\"HTML page\",\"windows\"],\n    [\"css\",\"code\",\"CSS\",\"\"], [\"js\",\"code\",\"JavaScript\",\"\"], [\"ts\",\"code\",\"TypeScript\",\"\"],\n    [\"py\",\"code\",\"Python source\",\"\"], [\"rb\",\"code\",\"Ruby source\",\"\"], [\"c\",\"code\",\"C source\",\"\"],\n    [\"h\",\"code\",\"C header\",\"\"], [\"cpp\",\"code\",\"C++ source\",\"\"], [\"java\",\"code\",\"Java source\",\"\"],\n    [\"swift\",\"code\",\"Swift source\",\"macos\"], [\"kt\",\"code\",\"Kotlin source\",\"android\"],\n    [\"bada\",\"code\",\"Bada source\",\"badaos\"], [\"om\",\"code\",\"Omega source\",\"badaos\"],\n    [\"tex\",\"code\",\"LaTeX source\",\"\"], [\"log\",\"text\",\"Log\",\"\"], [\"ini\",\"text\",\"INI settings\",\"windows\"],\n    [\"conf\",\"text\",\"Config\",\"linux\"], [\"rtf\",\"document\",\"Rich text\",\"\"],\n    [\"pdf\",\"pdf\",\"PDF document\",\"\"],\n    [\"doc\",\"document\",\"Word document\",\"windows\"], [\"docx\",\"document\",\"Word document\",\"\"],\n    [\"xls\",\"spreadsheet\",\"Excel workbook\",\"windows\"], [\"xlsx\",\"spreadsheet\",\"Excel workbook\",\"\"],\n    [\"ppt\",\"presentation\",\"PowerPoint\",\"windows\"], [\"pptx\",\"presentation\",\"PowerPoint\",\"\"],\n    [\"pages\",\"document\",\"Pages document\",\"macos\"], [\"numbers\",\"spreadsheet\",\"Numbers sheet\",\"macos\"],\n    [\"key\",\"presentation\",\"Keynote\",\"macos\"], [\"odt\",\"document\",\"OpenDocument text\",\"linux\"],\n    [\"ods\",\"spreadsheet\",\"OpenDocument sheet\",\"linux\"], [\"odp\",\"presentation\",\"OpenDocument slides\",\"linux\"],\n    [\"fmp12\",\"database\",\"FileMaker database\",\"\"], [\"sqlite\",\"database\",\"SQLite database\",\"\"],\n    [\"db\",\"database\",\"Database\",\"\"], [\"mdb\",\"database\",\"Access database\",\"windows\"],\n    [\"png\",\"image\",\"PNG image\",\"\"], [\"jpg\",\"image\",\"JPEG image\",\"\"], [\"jpeg\",\"image\",\"JPEG image\",\"\"],\n    [\"gif\",\"image\",\"GIF image\",\"\"], [\"bmp\",\"image\",\"Bitmap image\",\"windows\"], [\"webp\",\"image\",\"WebP image\",\"\"],\n    [\"tif\",\"image\",\"TIFF image\",\"\"], [\"tiff\",\"image\",\"TIFF image\",\"\"], [\"svg\",\"image\",\"SVG image\",\"\"],\n    [\"heic\",\"image\",\"HEIC photo\",\"ios\"], [\"heif\",\"image\",\"HEIF photo\",\"ios\"],\n    [\"ico\",\"image\",\"Windows icon\",\"windows\"], [\"icns\",\"image\",\"Apple icon\",\"macos\"],\n    [\"mp3\",\"audio\",\"MP3 audio\",\"\"], [\"wav\",\"audio\",\"WAVE audio\",\"\"], [\"flac\",\"audio\",\"FLAC audio\",\"\"],\n    [\"ogg\",\"audio\",\"Ogg audio\",\"linux\"], [\"m4a\",\"audio\",\"AAC audio\",\"\"], [\"aiff\",\"audio\",\"AIFF audio\",\"macos\"],\n    [\"wma\",\"audio\",\"Windows Media audio\",\"windows\"], [\"caf\",\"audio\",\"Core Audio\",\"ios\"],\n    [\"mp4\",\"video\",\"MPEG-4 video\",\"\"], [\"mov\",\"video\",\"QuickTime movie\",\"macos\"], [\"m4v\",\"video\",\"MPEG-4 video\",\"macos\"],\n    [\"avi\",\"video\",\"AVI video\",\"windows\"], [\"wmv\",\"video\",\"Windows Media video\",\"windows\"],\n    [\"mkv\",\"video\",\"Matroska video\",\"\"], [\"webm\",\"video\",\"WebM video\",\"\"], [\"3gp\",\"video\",\"3GPP video\",\"android\"],\n    [\"zip\",\"archive\",\"ZIP archive\",\"\"], [\"gz\",\"archive\",\"gzip archive\",\"linux\"], [\"tgz\",\"archive\",\"tar+gzip archive\",\"linux\"],\n    [\"tar\",\"archive\",\"tar archive\",\"linux\"], [\"bz2\",\"archive\",\"bzip2 archive\",\"linux\"], [\"xz\",\"archive\",\"xz archive\",\"linux\"],\n    [\"7z\",\"archive\",\"7-Zip archive\",\"windows\"], [\"rar\",\"archive\",\"RAR archive\",\"windows\"], [\"cab\",\"archive\",\"Cabinet\",\"windows\"],\n    [\"dmg\",\"archive\",\"Disk image\",\"macos\"], [\"iso\",\"archive\",\"ISO disc image\",\"\"], [\"sit\",\"archive\",\"StuffIt archive\",\"classicmac\"],\n    [\"hqx\",\"archive\",\"BinHex\",\"classicmac\"],\n    [\"exe\",\"executable\",\"Windows program\",\"windows\"], [\"dll\",\"executable\",\"Windows library\",\"windows\"],\n    [\"msi\",\"executable\",\"Windows installer\",\"windows\"], [\"sys\",\"executable\",\"Windows driver\",\"windows\"],\n    [\"app\",\"executable\",\"macOS application\",\"macos\"], [\"pkg\",\"executable\",\"macOS installer\",\"macos\"],\n    [\"dylib\",\"executable\",\"macOS library\",\"macos\"], [\"so\",\"executable\",\"Shared object\",\"linux\"],\n    [\"deb\",\"executable\",\"Debian package\",\"linux\"], [\"rpm\",\"executable\",\"RPM package\",\"linux\"],\n    [\"appimage\",\"executable\",\"AppImage\",\"linux\"], [\"apk\",\"executable\",\"Android package\",\"android\"],\n    [\"aab\",\"executable\",\"Android bundle\",\"android\"], [\"dex\",\"executable\",\"Dalvik bytecode\",\"android\"],\n    [\"ipa\",\"executable\",\"iOS app archive\",\"ios\"], [\"jar\",\"executable\",\"Java archive\",\"\"],\n    [\"bat\",\"script\",\"Batch script\",\"windows\"], [\"cmd\",\"script\",\"Batch script\",\"windows\"],\n    [\"ps1\",\"script\",\"PowerShell script\",\"windows\"], [\"vbs\",\"script\",\"VBScript\",\"windows\"],\n    [\"sh\",\"script\",\"Shell script\",\"linux\"], [\"bash\",\"script\",\"Shell script\",\"linux\"],\n    [\"zsh\",\"script\",\"Shell script\",\"macos\"], [\"command\",\"script\",\"Terminal command\",\"macos\"],\n    [\"scpt\",\"script\",\"AppleScript\",\"macos\"], [\"applescript\",\"script\",\"AppleScript\",\"macos\"],\n    [\"lnk\",\"shortcut\",\"Windows shortcut\",\"windows\"], [\"url\",\"shortcut\",\"Internet shortcut\",\"windows\"],\n    [\"webloc\",\"shortcut\",\"Web location\",\"macos\"], [\"desktop\",\"shortcut\",\"Desktop entry\",\"linux\"],\n    [\"alias\",\"shortcut\",\"Finder alias\",\"macos\"],\n    [\"plist\",\"metadata\",\"Property list\",\"macos\"], [\"mobileconfig\",\"metadata\",\"Configuration profile\",\"ios\"],\n    [\"reg\",\"metadata\",\"Registry entries\",\"windows\"], [\"nomedia\",\"metadata\",\"Android no-media marker\",\"android\"],\n    [\"ttf\",\"font\",\"TrueType font\",\"\"], [\"otf\",\"font\",\"OpenType font\",\"\"], [\"woff\",\"font\",\"Web font\",\"\"]\n  ]\n}\n\ndef ext_lookup(ext) {\n  t \u003c- ext_table()\n  i \u003c- 0\n  -> i \u003c len(t) {\n    -\u003c t[i][0] \u003c-> ext { return t[i] }\n    i \u003c- i + 1\n  }\n  return []\n}\n\n// --- content signatures: [bytes, offset, kind, label, os hint] -------------\ndef sig_table() {\n  return [\n    [[137,80,78,71,13,10,26,10], 0, \"image\", \"PNG image\", \"\"],\n    [[255,216,255], 0, \"image\", \"JPEG image\", \"\"],\n    [[71,73,70,56], 0, \"image\", \"GIF image\", \"\"],\n    [[37,80,68,70], 0, \"pdf\", \"PDF document\", \"\"],\n    [[80,75,3,4], 0, \"archive\", \"ZIP archive\", \"\"],\n    [[31,139], 0, \"archive\", \"gzip archive\", \"linux\"],\n    [[66,90,104], 0, \"archive\", \"bzip2 archive\", \"linux\"],\n    [[253,55,122,88,90,0], 0, \"archive\", \"xz archive\", \"linux\"],\n    [[55,122,188,175,39,28], 0, \"archive\", \"7-Zip archive\", \"windows\"],\n    [[82,97,114,33,26,7], 0, \"archive\", \"RAR archive\", \"windows\"],\n    [[77,83,67,70], 0, \"archive\", \"Cabinet\", \"windows\"],\n    [[33,60,97,114,99,104,62,10], 0, \"executable\", \"Debian package\", \"linux\"],\n    [[237,171,238,219], 0, \"executable\", \"RPM package\", \"linux\"],\n    [[127,69,76,70], 0, \"executable\", \"ELF program\", \"linux\"],\n    [[207,250,237,254], 0, \"executable\", \"Mach-O program\", \"macos\"],\n    [[206,250,237,254], 0, \"executable\", \"Mach-O program\", \"macos\"],\n    [[254,237,250,207], 0, \"executable\", \"Mach-O program\", \"macos\"],\n    [[254,237,250,206], 0, \"executable\", \"Mach-O program\", \"macos\"],\n    [[202,254,186,190], 0, \"executable\", \"Mach-O universal / Java class\", \"\"],\n    [[100,101,120,10], 0, \"executable\", \"Dalvik bytecode\", \"android\"],\n    [[76,0,0,0,1,20,2,0], 0, \"shortcut\", \"Windows shortcut\", \"windows\"],\n    [[0,5,22,7], 0, \"metadata\", \"AppleDouble resource fork\", \"macos\"],\n    [[0,0,0,1,66,117,100,49], 0, \"metadata\", \"Finder folder settings\", \"macos\"],\n    [[98,112,108,105,115,116], 0, \"metadata\", \"Binary property list\", \"macos\"],\n    [[208,207,17,224], 0, \"document\", \"Microsoft Office (OLE2)\", \"windows\"],\n    [[83,81,76,105,116,101,32,102], 0, \"database\", \"SQLite database\", \"\"],\n    [[79,103,103,83], 0, \"audio\", \"Ogg audio\", \"linux\"],\n    [[73,68,51], 0, \"audio\", \"MP3 audio\", \"\"],\n    [[102,76,97,67], 0, \"audio\", \"FLAC audio\", \"\"],\n    [[70,79,82,77], 0, \"audio\", \"AIFF audio\", \"macos\"],\n    [[73,73,42,0], 0, \"image\", \"TIFF image\", \"\"],\n    [[77,77,0,42], 0, \"image\", \"TIFF image\", \"\"],\n    [[0,0,1,0], 0, \"image\", \"Windows icon\", \"windows\"],\n    [[105,99,110,115], 0, \"image\", \"Apple icon\", \"macos\"],\n    [[123,92,114,116,102], 0, \"document\", \"Rich text\", \"\"],\n    [[0,97,115,109], 0, \"executable\", \"WebAssembly\", \"\"],\n    [[77,90], 0, \"executable\", \"Windows program\", \"windows\"],\n    [[66,77], 0, \"image\", \"Bitmap image\", \"windows\"],\n    [[35,33], 0, \"script\", \"Shell script\", \"\"],\n    [[37,33], 0, \"document\", \"PostScript\", \"\"]\n  ]\n}\n\ndef bytes_at(sample, sig, off) {\n  -\u003c off + len(sig) > len(sample) { return 0 }\n  i \u003c- 0\n  -> i \u003c len(sig) {\n    -\u003c sample[off + i] != sig[i] { return 0 }\n    i \u003c- i + 1\n  }\n  return 1\n}\n\n// container families refined by a second signature at offset 8\ndef magic_riff(sample) {\n  -\u003c bytes_at(sample, [87,65,86,69], 8) { return [\"audio\", \"WAVE audio\", \"\"] }\n  -\u003c bytes_at(sample, [87,69,66,80], 8) { return [\"image\", \"WebP image\", \"\"] }\n  -\u003c bytes_at(sample, [65,86,73,32], 8) { return [\"video\", \"AVI video\", \"windows\"] }\n  return [\"data\", \"RIFF container\", \"\"]\n}\n\ndef magic_ftyp(sample) {\n  -\u003c bytes_at(sample, [104,101,105], 8) { return [\"image\", \"HEIC photo\", \"ios\"] }\n  -\u003c bytes_at(sample, [109,105,102,49], 8) { return [\"image\", \"HEIF photo\", \"ios\"] }\n  -\u003c bytes_at(sample, [113,116,32,32], 8) { return [\"video\", \"QuickTime movie\", \"macos\"] }\n  -\u003c bytes_at(sample, [77,52,65], 8) { return [\"audio\", \"AAC audio\", \"\"] }\n  -\u003c bytes_at(sample, [51,103,112], 8) { return [\"video\", \"3GPP video\", \"android\"] }\n  return [\"video\", \"MPEG-4 video\", \"\"]\n}\n\n// [kind, label, os hint] from the content alone, or [] when unknown\ndef magic_of(sample) {\n  -\u003c bytes_at(sample, [82,73,70,70], 0) { return magic_riff(sample) }\n  -\u003c bytes_at(sample, [102,116,121,112], 4) { return magic_ftyp(sample) }\n  t \u003c- sig_table()\n  i \u003c- 0\n  -> i \u003c len(t) {\n    -\u003c bytes_at(sample, t[i][0], t[i][1]) { return [t[i][2], t[i][3], t[i][4]] }\n    i \u003c- i + 1\n  }\n  return []\n}\n\n// --- text statistics -------------------------------------------------------\n// [crlf, bare lf, bare cr, nul bytes, high bytes] over the sample\ndef eol_stats(sample) {\n  crlf \u003c- 0\n  lf \u003c- 0\n  crs \u003c- 0\n  nul \u003c- 0\n  high \u003c- 0\n  n \u003c- len(sample)\n  i \u003c- 0\n  -> i \u003c n {\n    b \u003c- sample[i]\n    -\u003c b \u003c-> 13 {\n      nx \u003c- 0 - 1\n      -\u003c i + 1 \u003c n { nx \u003c- sample[i + 1] }\n      -\u003c nx \u003c-> 10 { crlf \u003c- crlf + 1  i \u003c- i + 1 } >- { crs \u003c- crs + 1 }\n    } >- {\n      -\u003c b \u003c-> 10 { lf \u003c- lf + 1 }\n      -\u003c b \u003c-> 0 { nul \u003c- nul + 1 }\n      -\u003c b > 127 { high \u003c- high + 1 }\n    }\n    i \u003c- i + 1\n  }\n  return [crlf, lf, crs, nul, high]\n}\n\ndef eol_name(st) {\n  kinds \u003c- (st[0] > 0) + (st[1] > 0) + (st[2] > 0)\n  -\u003c kinds \u003c-> 0 { return \"none\" }\n  -\u003c kinds > 1 { return \"mixed\" }\n  -\u003c st[0] > 0 { return \"crlf\" }\n  -\u003c st[1] > 0 { return \"lf\" }\n  return \"cr\"\n}\n\ndef bom_of(sample) {\n  -\u003c bytes_at(sample, [239,187,191], 0) { return \"utf-8 bom\" }\n  -\u003c bytes_at(sample, [255,254], 0) { return \"utf-16le\" }\n  -\u003c bytes_at(sample, [254,255], 0) { return \"utf-16be\" }\n  return \"\"\n}\n\n// --- OS metadata that travels with files (\"junk\" on any other OS) ----------\n// returns the OS that wrote the entry, or \"\"\ndef junk_os(name) {\n  low \u003c- lower(name)\n  -\u003c (name \u003c-> \".DS_Store\") + (name \u003c-> \".localized\") + (name \u003c-> \"__MACOSX\") { return \"macos\" }\n  -\u003c (name \u003c-> \".fseventsd\") + (name \u003c-> \".Spotlight-V100\") + (name \u003c-> \".Trashes\") { return \"macos\" }\n  -\u003c (name \u003c-> \".TemporaryItems\") + (name \u003c-> \".apdisk\") + (name \u003c-> \".VolumeIcon.icns\") { return \"macos\" }\n  -\u003c starts_with(name, \"._\") { return \"macos\" }\n  -\u003c (low \u003c-> \"thumbs.db\") + (low \u003c-> \"desktop.ini\") + (low \u003c-> \"ehthumbs.db\") { return \"windows\" }\n  -\u003c (low \u003c-> \"$recycle.bin\") + (low \u003c-> \"system volume information\") { return \"windows\" }\n  -\u003c ends_with(low, \":zone.identifier\") { return \"windows\" }\n  -\u003c (name \u003c-> \".directory\") + starts_with(name, \".Trash-\") + (name \u003c-> \"lost+found\") { return \"linux\" }\n  -\u003c (name \u003c-> \".nomedia\") + (name \u003c-> \".thumbnails\") + (name \u003c-> \"LOST.DIR\") { return \"android\" }\n  return \"\"\n}\n\n// --- identification --------------------------------------------------------\n// ZIP is a container: the extension says which document lives inside it\ndef zip_refine(ext) {\n  r \u003c- ext_lookup(ext)\n  -\u003c len(r) \u003c-> 0 { return [] }\n  -\u003c member([\"docx\",\"xlsx\",\"pptx\",\"pages\",\"numbers\",\"key\",\"odt\",\"ods\",\"odp\",\"apk\",\"aab\",\"ipa\",\"jar\"], ext) {\n    return [r[1], r[2], r[3]]\n  }\n  return []\n}\n\ndef add_weight(ws, os, w) {\n  l \u003c- os_list()\n  i \u003c- 0\n  -> i \u003c len(l) {\n    -\u003c l[i] \u003c-> os { ws[i] \u003c- ws[i] + w }\n    i \u003c- i + 1\n  }\n  return ws\n}\n\n// identify one directory entry.\n//   name   — the file name exactly as it arrived (never rejected)\n//   sample — the first bytes of the file (list of ints; [] for a folder)\n//   isdir  — 1 for a folder\n// returns\n//   [kind, label, ext, how, notes, os, amplitudes, reasons, eol, is_text, junk,\n//    os_text]\ndef inspect(name, sample, isdir) {\n  notes \u003c- []\n  reasons \u003c- []\n  ws \u003c- []\n  i \u003c- 0\n  -> i \u003c len(os_list()) { append(ws, 0.0)  i \u003c- i + 1 }\n\n  ext \u003c- ext_of(name)\n  byext \u003c- ext_lookup(ext)\n  kind \u003c- \"data\"\n  label \u003c- \"Document\"\n  how \u003c- \"unknown\"\n  eol \u003c- \"none\"\n  is_text \u003c- 0\n\n  // tolerated name anomalies\n  -\u003c name_core(name) != name { append(notes, \"名前の末尾にドット/空白（Windows では消える）\") }\n  d \u003c- last_index_of(name_core(name), \".\")\n  -\u003c d > 0 {\n    raw \u003c- tail(name_core(name), d + 1)\n    -\u003c (raw != ext) * (ext != \"\") { append(notes, \"拡張子 .\" + raw + \" を .\" + ext + \" として識別\") }\n  }\n  -\u003c len(name) > 31 { append(notes, \"31文字超（Classic Mac OS では短縮）\") }\n  f \u003c- os_forbidden(\"windows\")\n  bad \u003c- 0\n  i \u003c- 0\n  -> i \u003c len(name) {\n    -\u003c char_in(f, name[i]) { bad \u003c- 1 }\n    i \u003c- i + 1\n  }\n  -\u003c bad {\n    append(notes, \"Windows/Android で使えない文字を含む（変換時に置換）\")\n    ws \u003c- add_weight(ws, \"linux\", 1.0)\n    ws \u003c- add_weight(ws, \"macos\", 1.0)\n    append(reasons, \"Unix 系だけが許す文字を名前に使用\")\n  }\n\n  junk \u003c- junk_os(name)\n  -\u003c junk != \"\" {\n    ws \u003c- add_weight(ws, junk, 9.0)\n    append(reasons, os_label(junk) + \" のシステムメタデータ\")\n    append(notes, os_label(junk) + \" 固有のメタデータ — 保管はするが他のOSへは送らない\")\n  }\n\n  -\u003c isdir {\n    kind \u003c- \"folder\"\n    label \u003c- \"Folder\"\n    how \u003c- \"folder\"\n    -\u003c ext \u003c-> \"app\" { label \u003c- \"macOS application bundle\"  ws \u003c- add_weight(ws, \"macos\", 6.0)  append(reasons, \".app バンドル\") }\n  } >- {\n    m \u003c- magic_of(sample)\n    -\u003c len(m) > 0 {\n      kind \u003c- m[0]\n      label \u003c- m[1]\n      how \u003c- \"content\"\n      hint \u003c- m[2]\n      -\u003c label \u003c-> \"ZIP archive\" {\n        z \u003c- zip_refine(ext)\n        -\u003c len(z) > 0 { kind \u003c- z[0]  label \u003c- z[1]  hint \u003c- z[2] }\n      }\n      -\u003c hint != \"\" {\n        ws \u003c- add_weight(ws, hint, 6.0)\n        append(reasons, \"内容のシグネチャ: \" + label)\n      }\n      -\u003c len(byext) > 0 {\n        -\u003c byext[1] != kind {\n          -\u003c (label != \"Shell script\") * (junk \u003c-> \"\") {\n            append(notes, \"名前は .\" + ext + \"（\" + byext[2] + \"）だが内容は \" + label + \" — 内容を優先\")\n          }\n        } >- {\n          -\u003c (kind \u003c-> \"image\") * (byext[2] != label) * (junk \u003c-> \"\") {\n            append(notes, \"名前は .\" + ext + \"（\" + byext[2] + \"）だが内容は \" + label + \" — 内容を優先\")\n          } >- {\n            label \u003c- byext[2]\n          }\n        }\n      }\n      -\u003c (ext \u003c-> \"\") * (junk \u003c-> \"\") { append(notes, \"拡張子なし — 内容から識別\") }\n      -\u003c kind \u003c-> \"script\" { is_text \u003c- 1 }\n    } >- {\n      st \u003c- eol_stats(sample)\n      bom \u003c- bom_of(sample)\n      -\u003c (st[3] \u003c-> 0) + (bom != \"\") { is_text \u003c- 1 }\n      -\u003c len(sample) \u003c-> 0 { is_text \u003c- 1 }\n      -\u003c len(byext) > 0 {\n        kind \u003c- byext[1]\n        label \u003c- byext[2]\n        how \u003c- \"extension\"\n        -\u003c is_text \u003c-> 0 {\n          -\u003c (kind \u003c-> \"text\") + (kind \u003c-> \"code\") + (kind \u003c-> \"script\") {\n            append(notes, \"テキストの拡張子だが中身はバイナリ — そのまま保管\")\n          }\n        }\n      } >- {\n        -\u003c is_text {\n          kind \u003c- \"text\"\n          label \u003c- \"Plain text\"\n          how \u003c- \"text\"\n          -\u003c junk \u003c-> \"\" {\n            -\u003c ext \u003c-> \"\" { append(notes, \"拡張子なし — テキストとして識別\") } >- { append(notes, \"未知の拡張子 .\" + ext + \" — テキストとして識別\") }\n          }\n        } >- {\n          -\u003c ext \u003c-> \"\" { append(notes, \"拡張子なし・内容不明 — データとして保管\") } >- { append(notes, \"未知の拡張子 .\" + ext + \" — データとして保管\") }\n        }\n      }\n      -\u003c bom != \"\" { append(notes, \"文字コードの印: \" + bom) }\n    }\n    -\u003c junk != \"\" {\n      kind \u003c- \"metadata\"\n      -\u003c how != \"content\" { label \u003c- os_label(junk) + \" system metadata\"  how \u003c- \"name\" }\n    }\n    // the extension's own OS hint\n    -\u003c len(byext) > 0 {\n      -\u003c byext[3] != \"\" {\n        ws \u003c- add_weight(ws, byext[3], 4.0)\n        append(reasons, \".\" + ext + \" は \" + os_label(byext[3]) + \" の形式\")\n      }\n    }\n    // line endings\n    -\u003c starts_with(bom_of(sample), \"utf-16\") { eol \u003c- \"utf-16\" }\n    -\u003c is_text * (eol != \"utf-16\") {\n      st \u003c- eol_stats(sample)\n      eol \u003c- eol_name(st)\n      -\u003c eol \u003c-> \"crlf\" { ws \u003c- add_weight(ws, \"windows\", 2.0)  append(reasons, \"改行が CRLF\") }\n      -\u003c eol \u003c-> \"cr\" { ws \u003c- add_weight(ws, \"classicmac\", 3.0)  append(reasons, \"改行が CR\") }\n      -\u003c eol \u003c-> \"lf\" {\n        ws \u003c- add_weight(ws, \"linux\", 1.0)\n        ws \u003c- add_weight(ws, \"macos\", 1.0)\n        append(reasons, \"改行が LF\")\n      }\n      -\u003c eol \u003c-> \"mixed\" { append(notes, \"改行コードが混在（変換時に統一）\") }\n    }\n  }\n\n  // weights -> amplitudes -> measurement\n  total \u003c- 0.0\n  i \u003c- 0\n  -> i \u003c len(ws) { total \u003c- total + ws[i]  i \u003c- i + 1 }\n  amps \u003c- []\n  os \u003c- \"\"\n  os_text \u003c- \"全OS共通\"\n  best \u003c- 0.0\n  l \u003c- os_list()\n  i \u003c- 0\n  -> i \u003c len(ws) {\n    a \u003c- 0.0\n    -\u003c total > 0 { a \u003c- fsqrt(ws[i] / total) } >- { a \u003c- fsqrt(1.0 / len(ws)) }\n    append(amps, a)\n    -\u003c ws[i] > best { best \u003c- ws[i] }\n    i \u003c- i + 1\n  }\n  // a unique maximum is the measured OS; a tie stays a named superposition\n  -\u003c total > 0 {\n    tops \u003c- []\n    i \u003c- 0\n    -> i \u003c len(ws) {\n      -\u003c ws[i] \u003c-> best { append(tops, l[i]) }\n      i \u003c- i + 1\n    }\n    -\u003c len(tops) \u003c-> 1 { os \u003c- tops[0] }\n    labels \u003c- []\n    i \u003c- 0\n    -> i \u003c len(tops) { append(labels, os_label(tops[i]))  i \u003c- i + 1 }\n    os_text \u003c- join(labels, \" / \")\n  }\n  return [kind, label, ext, how, notes, os, amps, reasons, eol, is_text, junk, os_text]\n}\n\n// --- names -----------------------------------------------------------------\ndef reserved_names() {\n  return [\"CON\",\"PRN\",\"AUX\",\"NUL\",\"COM1\",\"COM2\",\"COM3\",\"COM4\",\"COM5\",\"COM6\",\n          \"COM7\",\"COM8\",\"COM9\",\"LPT1\",\"LPT2\",\"LPT3\",\"LPT4\",\"LPT5\",\"LPT6\",\n          \"LPT7\",\"LPT8\",\"LPT9\"]\n}\n\ndef first_dot_stem(name) {\n  d \u003c- index_of(name, \".\", 0)\n  -\u003c d \u003c 0 { return name }\n  return substr(name, 0, d)\n}\n\n// a file name legal on `to_os`, changed as little as possible\ndef revise_name(name, to_os) {\n  forb \u003c- os_forbidden(to_os)\n  out \u003c- \"\"\n  i \u003c- 0\n  -> i \u003c len(name) {\n    c \u003c- name[i]\n    -\u003c char_in(forb, c) + (c \u003c \" \") { out \u003c- out + \"_\" } >- { out \u003c- out + c }\n    i \u003c- i + 1\n  }\n  -\u003c (to_os \u003c-> \"windows\") + (to_os \u003c-> \"android\") {\n    out \u003c- name_core(out)\n    -\u003c member(reserved_names(), upper(first_dot_stem(out))) { out \u003c- \"_\" + out }\n  }\n  -\u003c (out \u003c-> \"\") + (out \u003c-> \".\") + (out \u003c-> \"..\") { out \u003c- \"_\" }\n  mx \u003c- os_max_name(to_os)\n  -\u003c len(out) > mx {\n    e \u003c- ext_of(out)\n    -\u003c (e != \"\") * (len(e) + 1 \u003c mx) {\n      out \u003c- substr(out, 0, mx - len(e) - 1) + \".\" + e\n    } >- {\n      out \u003c- substr(out, 0, mx)\n    }\n  }\n  return out\n}\n\n// --- paths -----------------------------------------------------------------\n// split on both separators so a mixed path is tolerated\ndef path_parts(path, sep) {\n  raw \u003c- split(replace_all(path, \"\\\\\", \"/\"), \"/\")\n  -\u003c sep \u003c-> \":\" { raw \u003c- split(path, \":\") }\n  out \u003c- []\n  i \u003c- 0\n  -> i \u003c len(raw) {\n    -\u003c raw[i] != \"\" { append(out, raw[i]) }\n    i \u003c- i + 1\n  }\n  return out\n}\n\n// analyse a path written for `os`:\n//   [root, drive, user, parts]   root = \"home\" | \"abs\" | \"rel\" | \"unc\"\ndef path_parse(path, os) {\n  sep \u003c- os_sep(os)\n  parts \u003c- path_parts(path, sep)\n  -\u003c os \u003c-> \"windows\" {\n    -\u003c starts_with(path, \"\\\\\\\\\") { return [\"unc\", \"\", \"\", parts] }\n    -\u003c (len(path) >= 2) * (len(parts) > 0) {\n      -\u003c path[1] \u003c-> \":\" {\n        drive \u003c- upper(path[0])\n        rest \u003c- []\n        i \u003c- 1\n        -> i \u003c len(parts) { append(rest, parts[i])  i \u003c- i + 1 }\n        -\u003c len(rest) >= 2 {\n          -\u003c lower(rest[0]) \u003c-> \"users\" {\n            tail2 \u003c- []\n            i \u003c- 2\n            -> i \u003c len(rest) { append(tail2, rest[i])  i \u003c- i + 1 }\n            return [\"home\", drive, rest[1], tail2]\n          }\n        }\n        return [\"abs\", drive, \"\", rest]\n      }\n    }\n    return [\"rel\", \"\", \"\", parts]\n  }\n  -\u003c os \u003c-> \"classicmac\" {\n    -\u003c (len(parts) >= 3) * (contains(path, \":\")) {\n      -\u003c parts[1] \u003c-> \"Users\" {\n        t \u003c- []\n        i \u003c- 3\n        -> i \u003c len(parts) { append(t, parts[i])  i \u003c- i + 1 }\n        return [\"home\", parts[0], parts[2], t]\n      }\n    }\n    -\u003c starts_with(path, \":\") { return [\"rel\", \"\", \"\", parts] }\n    t \u003c- []\n    i \u003c- 1\n    -> i \u003c len(parts) { append(t, parts[i])  i \u003c- i + 1 }\n    -\u003c len(parts) > 0 { return [\"abs\", parts[0], \"\", t] }\n    return [\"rel\", \"\", \"\", parts]\n  }\n  -\u003c starts_with(path, \"/\") \u003c-> 0 { return [\"rel\", \"\", \"\", parts] }\n  -\u003c os \u003c-> \"android\" {\n    skip \u003c- 0\n    -\u003c starts_with(path, \"/storage/emulated/0\") { skip \u003c- 3 }\n    -\u003c starts_with(path, \"/sdcard\") { skip \u003c- 1 }\n    -\u003c skip > 0 {\n      t \u003c- []\n      i \u003c- skip\n      -> i \u003c len(parts) { append(t, parts[i])  i \u003c- i + 1 }\n      return [\"home\", \"\", \"\", t]\n    }\n    return [\"abs\", \"\", \"\", parts]\n  }\n  -\u003c os \u003c-> \"ios\" {\n    -\u003c starts_with(path, \"/var/mobile\") + starts_with(path, \"/private/var/mobile\") {\n      skip \u003c- 2 + starts_with(path, \"/private\")\n      t \u003c- []\n      i \u003c- skip\n      -> i \u003c len(parts) { append(t, parts[i])  i \u003c- i + 1 }\n      return [\"home\", \"\", \"\", t]\n    }\n    return [\"abs\", \"\", \"\", parts]\n  }\n  hd \u003c- \"home\"\n  -\u003c os \u003c-> \"macos\" { hd \u003c- \"Users\" }\n  -\u003c len(parts) >= 2 {\n    -\u003c parts[0] \u003c-> hd {\n      t \u003c- []\n      i \u003c- 2\n      -> i \u003c len(parts) { append(t, parts[i])  i \u003c- i + 1 }\n      return [\"home\", \"\", parts[1], t]\n    }\n  }\n  // other drives mounted the Unix way\n  -\u003c (len(parts) >= 2) * ((parts[0] \u003c-> \"Volumes\") + (parts[0] \u003c-> \"mnt\") + (parts[0] \u003c-> \"media\")) {\n    -\u003c len(parts[1]) \u003c-> 1 {\n      t \u003c- []\n      i \u003c- 2\n      -> i \u003c len(parts) { append(t, parts[i])  i \u003c- i + 1 }\n      return [\"abs\", upper(parts[1]), \"\", t]\n    }\n  }\n  return [\"abs\", \"\", \"\", parts]\n}\n\n// rewrite a path from one OS's convention into another's\ndef revise_path(path, from_os, to_os) {\n  p \u003c- path_parse(path, from_os)\n  root \u003c- p[0]\n  drive \u003c- p[1]\n  user \u003c- p[2]\n  -\u003c user \u003c-> \"\" { user \u003c- \"user\" }\n  parts \u003c- []\n  i \u003c- 0\n  -> i \u003c len(p[3]) { append(parts, revise_name(p[3][i], to_os))  i \u003c- i + 1 }\n  sep \u003c- os_sep(to_os)\n  body \u003c- join(parts, sep)\n  -\u003c root \u003c-> \"rel\" {\n    -\u003c to_os \u003c-> \"classicmac\" { return \":\" + body }\n    return body\n  }\n  -\u003c root \u003c-> \"unc\" {\n    -\u003c to_os \u003c-> \"windows\" { return \"\\\\\\\\\" + body }\n    -\u003c to_os \u003c-> \"classicmac\" { return body }\n    return \"//\" + body\n  }\n  -\u003c root \u003c-> \"home\" {\n    h \u003c- os_home(to_os)\n    -\u003c (to_os \u003c-> \"android\") + (to_os \u003c-> \"ios\") { return h + body }\n    -\u003c len(parts) \u003c-> 0 { return h + user }\n    return h + user + sep + body\n  }\n  // absolute\n  -\u003c to_os \u003c-> \"windows\" {\n    -\u003c drive \u003c-> \"\" { drive \u003c- \"C\" }\n    -\u003c len(drive) != 1 { drive \u003c- \"C\" }\n    return drive + \":\\\\\" + body\n  }\n  -\u003c to_os \u003c-> \"classicmac\" {\n    -\u003c drive \u003c-> \"\" { drive \u003c- \"Macintosh HD\" }\n    return drive + \":\" + body\n  }\n  -\u003c (drive \u003c-> \"\") + (drive \u003c-> \"C\") + (len(drive) != 1) { return \"/\" + body }\n  -\u003c to_os \u003c-> \"macos\" { return \"/Volumes/\" + drive + \"/\" + body }\n  return \"/mnt/\" + lower(drive) + \"/\" + body\n}\n\n// --- text: line endings ----------------------------------------------------\n// the reference EOL reviser over a byte list: every CRLF, lone CR and lone LF\n// becomes the target OS's line ending\ndef revise_eol(bytes, to_os) {\n  nl \u003c- eol_bytes(os_eol(to_os))\n  out \u003c- []\n  n \u003c- len(bytes)\n  i \u003c- 0\n  -> i \u003c n {\n    b \u003c- bytes[i]\n    -\u003c (b \u003c-> 13) + (b \u003c-> 10) {\n      -\u003c b \u003c-> 13 {\n        -\u003c i + 1 \u003c n {\n          -\u003c bytes[i + 1] \u003c-> 10 { i \u003c- i + 1 }\n        }\n      }\n      k \u003c- 0\n      -> k \u003c len(nl) { append(out, nl[k])  k \u003c- k + 1 }\n    } >- {\n      append(out, b)\n    }\n    i \u003c- i + 1\n  }\n  return out\n}\n\n// --- shortcuts: .url \u003c-> .webloc \u003c-> .desktop ------------------------------\ndef shortcut_ext(os) {\n  -\u003c (os \u003c-> \"windows\") + (os \u003c-> \"android\") { return \"url\" }\n  -\u003c (os \u003c-> \"macos\") + (os \u003c-> \"ios\") + (os \u003c-> \"classicmac\") { return \"webloc\" }\n  return \"desktop\"\n}\n\ndef xml_unescape(s) {\n  return replace_all(replace_all(replace_all(s, \"&lt;\", \"\u003c\"), \"&gt;\", \">\"), \"&amp;\", \"&\")\n}\n\ndef xml_escape(s) {\n  return replace_all(replace_all(replace_all(s, \"&\", \"&amp;\"), \"\u003c\", \"&lt;\"), \">\", \"&gt;\")\n}\n\ndef lines_of(text) {\n  return split(replace_all(replace_all(text, CR + \"\\n\", \"\\n\"), CR, \"\\n\"), \"\\n\")\n}\n\n// the link target of a shortcut in any of the three formats (\"\" if none)\ndef shortcut_url(text) {\n  a \u003c- index_of(text, \"\u003cstring>\", 0)\n  -\u003c contains(text, \"\u003cplist\") * (a >= 0) {\n    b \u003c- index_of(text, \"\u003c/string>\", a)\n    -\u003c b > a { return xml_unescape(trim(substr(text, a + 8, b))) }\n  }\n  ls \u003c- lines_of(text)\n  i \u003c- 0\n  -> i \u003c len(ls) {\n    l \u003c- trim(ls[i])\n    -\u003c starts_with(upper(substr(l, 0, 4)), \"URL=\") { return trim(tail(l, 4)) }\n    i \u003c- i + 1\n  }\n  return \"\"\n}\n\ndef make_shortcut(url, title, to_os) {\n  e \u003c- shortcut_ext(to_os)\n  -\u003c e \u003c-> \"url\" {\n    return \"[InternetShortcut]\" + CR + \"\\nURL=\" + url + CR + \"\\n\"\n  }\n  -\u003c e \u003c-> \"webloc\" {\n    return \"\u003c?xml version=\\\"1.0\\\" encoding=\\\"UTF-8\\\"?>\\n\u003c!DOCTYPE plist PUBLIC \\\"-//Apple//DTD PLIST 1.0//EN\\\" \\\"http://www.apple.com/DTDs/PropertyList-1.0.dtd\\\">\\n\u003cplist version=\\\"1.0\\\">\\n\u003cdict>\\n\\t\u003ckey>URL\u003c/key>\\n\\t\u003cstring>\" + xml_escape(url) + \"\u003c/string>\\n\u003c/dict>\\n\u003c/plist>\\n\"\n  }\n  return \"[Desktop Entry]\\nEncoding=UTF-8\\nType=Link\\nName=\" + title + \"\\nURL=\" + url + \"\\nIcon=text-html\\n\"\n}\n\n// --- scripts: DOS family \u003c-> Unix family -----------------------------------\ndef script_family(ext) {\n  -\u003c (ext \u003c-> \"bat\") + (ext \u003c-> \"cmd\") { return \"dos\" }\n  -\u003c member([\"sh\", \"bash\", \"zsh\", \"command\"], ext) { return \"unix\" }\n  return \"\"\n}\n\ndef os_family(os) {\n  -\u003c os \u003c-> \"windows\" { return \"dos\" }\n  return \"unix\"\n}\n\ndef script_ext(os) {\n  -\u003c os \u003c-> \"windows\" { return \"bat\" }\n  -\u003c os \u003c-> \"macos\" { return \"command\" }\n  return \"sh\"\n}\n\n// command words: [dos, unix]  (first match wins in either direction)\ndef command_rules() {\n  return [\n    [\"dir\",\"ls\"], [\"copy\",\"cp\"], [\"move\",\"mv\"], [\"del\",\"rm\"], [\"type\",\"cat\"],\n    [\"cls\",\"clear\"], [\"md\",\"mkdir\"], [\"rd\",\"rmdir\"], [\"findstr\",\"grep\"],\n    [\"set\",\"export\"], [\"where\",\"which\"], [\"tasklist\",\"ps\"], [\"taskkill\",\"kill\"],\n    [\"ipconfig\",\"ifconfig\"], [\"tracert\",\"traceroute\"], [\"ren\",\"mv\"],\n    [\"erase\",\"rm\"], [\"xcopy\",\"cp -r\"], [\"pause\",\"read\"], [\"fc\",\"diff\"],\n    [\"chdir\",\"cd\"], [\"more\",\"less\"]\n  ]\n}\n\ndef revise_command(word, from_fam) {\n  r \u003c- command_rules()\n  a \u003c- 0\n  b \u003c- 1\n  w \u003c- lower(word)\n  -\u003c from_fam \u003c-> \"unix\" { a \u003c- 1  b \u003c- 0  w \u003c- word }\n  i \u003c- 0\n  -> i \u003c len(r) {\n    -\u003c r[i][a] \u003c-> w { return r[i][b] }\n    i \u003c- i + 1\n  }\n  return word\n}\n\n// %NAME% -> $NAME   and   %1 -> $1\ndef vars_to_unix(s) {\n  out \u003c- \"\"\n  n \u003c- len(s)\n  i \u003c- 0\n  -> i \u003c n {\n    c \u003c- s[i]\n    done \u003c- 0\n    -\u003c c \u003c-> \"%\" {\n      -\u003c i + 1 \u003c n {\n        -\u003c is_digit(s[i + 1]) { out \u003c- out + \"$\" + s[i + 1]  i \u003c- i + 2  done \u003c- 1 }\n      }\n      -\u003c done \u003c-> 0 {\n        j \u003c- i + 1\n        -> (j \u003c n) * is_ident(s[j - (j >= n)]) { j \u003c- j + 1 }\n        -\u003c (j \u003c n) * (j > i + 1) {\n          -\u003c s[j] \u003c-> \"%\" { out \u003c- out + \"$\" + substr(s, i + 1, j)  i \u003c- j + 1  done \u003c- 1 }\n        }\n      }\n    }\n    -\u003c done \u003c-> 0 { out \u003c- out + c  i \u003c- i + 1 }\n  }\n  return out\n}\n\n// $NAME / ${NAME} -> %NAME%   and   $1 -> %1\ndef vars_to_dos(s) {\n  out \u003c- \"\"\n  n \u003c- len(s)\n  i \u003c- 0\n  -> i \u003c n {\n    c \u003c- s[i]\n    done \u003c- 0\n    -\u003c (c \u003c-> \"$\") * (i + 1 \u003c n) {\n      d \u003c- s[i + 1]\n      -\u003c is_digit(d) { out \u003c- out + \"%\" + d  i \u003c- i + 2  done \u003c- 1 }\n      -\u003c (done \u003c-> 0) * (d \u003c-> \"{\") {\n        e \u003c- index_of(s, \"}\", i)\n        -\u003c e > i + 2 { out \u003c- out + \"%\" + substr(s, i + 2, e) + \"%\"  i \u003c- e + 1  done \u003c- 1 }\n      }\n      -\u003c (done \u003c-> 0) * is_ident(d) {\n        j \u003c- i + 1\n        -> (j \u003c n) * is_ident(s[j - (j >= n)]) { j \u003c- j + 1 }\n        out \u003c- out + \"%\" + substr(s, i + 1, j) + \"%\"\n        i \u003c- j\n        done \u003c- 1\n      }\n    }\n    -\u003c done \u003c-> 0 { out \u003c- out + c  i \u003c- i + 1 }\n  }\n  return out\n}\n\ndef revise_script_line(line, from_fam) {\n  body \u003c- trim(line)\n  -\u003c body \u003c-> \"\" { return \"\" }\n  ind \u003c- substr(line, 0, index_of(line, body, 0))\n  -\u003c from_fam \u003c-> \"dos\" {\n    low \u003c- lower(body)\n    -\u003c low \u003c-> \"@echo off\" { return \"#!/bin/sh\" }\n    -\u003c starts_with(low, \"rem \") { return ind + \"# \" + tail(body, 4) }\n    -\u003c low \u003c-> \"rem\" { return ind + \"#\" }\n    -\u003c starts_with(body, \"::\") { return ind + \"#\" + tail(body, 2) }\n    -\u003c starts_with(body, \"@\") { body \u003c- tail(body, 1) }\n  } >- {\n    -\u003c starts_with(body, \"#!\") { return \"@echo off\" }\n    -\u003c starts_with(body, \"# \") { return ind + \"REM \" + tail(body, 2) }\n    -\u003c starts_with(body, \"#\") { return ind + \"REM \" + tail(body, 1) }\n  }\n  sp \u003c- index_of(body, \" \", 0)\n  word \u003c- body\n  rest \u003c- \"\"\n  -\u003c sp > 0 { word \u003c- substr(body, 0, sp)  rest \u003c- tail(body, sp) }\n  -\u003c from_fam \u003c-> \"dos\" { return ind + revise_command(word, \"dos\") + vars_to_unix(rest) }\n  return ind + revise_command(word, \"unix\") + vars_to_dos(rest)\n}\n\n// rewrite a whole script between the DOS and Unix families\ndef revise_script(text, from_fam, to_fam) {\n  -\u003c from_fam \u003c-> to_fam { return text }\n  ls \u003c- lines_of(text)\n  out \u003c- []\n  i \u003c- 0\n  -> i \u003c len(ls) {\n    append(out, revise_script_line(ls[i], from_fam))\n    i \u003c- i + 1\n  }\n  nl \u003c- \"\\n\"\n  -\u003c to_fam \u003c-> \"dos\" { nl \u003c- CR + \"\\n\" }\n  return join(out, nl)\n}\n\n// --- the conversion plan ---------------------------------------------------\n// what the Reviser does to one file travelling to `to_os`:\n//   [action, new name]   action = copy | eol | shortcut | script | skip\ndef convert_plan(name, isdir, is_text, to_os) {\n  j \u003c- junk_os(name)\n  -\u003c (j != \"\") * (j != to_os) { return [\"skip\", name] }\n  -\u003c isdir { return [\"copy\", revise_name(name, to_os)] }\n  ext \u003c- ext_of(name)\n  -\u003c member([\"url\", \"webloc\", \"desktop\"], ext) * is_text {\n    e \u003c- shortcut_ext(to_os)\n    -\u003c e != ext { return [\"shortcut\", revise_name(stem_of(name) + \".\" + e, to_os)] }\n  }\n  fam \u003c- script_family(ext)\n  -\u003c (fam != \"\") * is_text {\n    -\u003c fam != os_family(to_os) {\n      return [\"script\", revise_name(stem_of(name) + \".\" + script_ext(to_os), to_os)]\n    }\n  }\n  -\u003c is_text { return [\"eol\", revise_name(name, to_os)] }\n  return [\"copy\", revise_name(name, to_os)]\n}\n\n// --- cut and paste ---------------------------------------------------------\ndef name_taken(names, name, case_sensitive) {\n  -\u003c case_sensitive { return member(names, name) }\n  low \u003c- lower(name)\n  i \u003c- 0\n  -> i \u003c len(names) {\n    -\u003c lower(names[i]) \u003c-> low { return 1 }\n    i \u003c- i + 1\n  }\n  return 0\n}\n\n// a free name in a folder: \"report.txt\" -> \"report 2.txt\" -> \"report 3.txt\"\ndef paste_name(names, name, case_sensitive) {\n  -\u003c name_taken(names, name, case_sensitive) \u003c-> 0 { return name }\n  stem \u003c- stem_of(name)\n  ext \u003c- tail(name_core(name), len(stem))\n  k \u003c- 2\n  -> k \u003c 10000 {\n    cand \u003c- stem + \" \" + str(k) + ext\n    -\u003c name_taken(names, cand, case_sensitive) \u003c-> 0 { return cand }\n    k \u003c- k + 1\n  }\n  return name\n}\n\ndef vparent(path) {\n  d \u003c- last_index_of(path, \"/\")\n  -\u003c d \u003c= 0 { return \"\" }\n  return substr(path, 0, d)\n}\n\ndef vbase(path) {\n  d \u003c- last_index_of(path, \"/\")\n  return tail(path, d + 1)\n}\n\n// may `src` be pasted into folder `dst`?   \"ok\" | \"noop\" | reason\n//   mode = \"cut\" (move) or \"copy\";  paths are \"/\"-separated, \"\" is the root\ndef paste_check(mode, src, src_isdir, dst) {\n  -\u003c src \u003c-> \"\" { return \"the root folder cannot be moved\" }\n  -\u003c src_isdir {\n    -\u003c (dst \u003c-> src) + starts_with(dst, src + \"/\") { return \"a folder cannot be pasted into itself\" }\n  }\n  -\u003c (mode \u003c-> \"cut\") * (vparent(src) \u003c-> dst) { return \"noop\" }\n  return \"ok\"\n}\n\ndef fs_list() { return [\"ext4\", \"ntfs\", \"hfsplus\", \"apfs\", \"fat32\"] }\n\ndef fs_known(fs) { return member(fs_list(), fs) }\n\ndef fs_label(fs) {\n  -\u003c fs \u003c-> \"ext4\"    { return \"ext4 (Linux)\" }\n  -\u003c fs \u003c-> \"ntfs\"    { return \"NTFS (Windows)\" }\n  -\u003c fs \u003c-> \"hfsplus\" { return \"HFS+ (Mac OS X)\" }\n  -\u003c fs \u003c-> \"apfs\"    { return \"APFS (Apple File System)\" }\n  -\u003c fs \u003c-> \"fat32\"   { return \"FAT32 (Android)\" }\n  return \"\"\n}\n\n// the cloud volume (folder name) of each format\ndef fs_volume(fs) {\n  -\u003c fs \u003c-> \"ext4\"    { return \"Linux-ext4\" }\n  -\u003c fs \u003c-> \"ntfs\"    { return \"Windows-NTFS\" }\n  -\u003c fs \u003c-> \"hfsplus\" { return \"MacOSX-HFS+\" }\n  -\u003c fs \u003c-> \"apfs\"    { return \"Apple-APFS\" }\n  -\u003c fs \u003c-> \"fat32\"   { return \"Android-FAT32\" }\n  return \"\"\n}\n\n// the operating system whose naming rules the format follows\ndef fs_os(fs) {\n  -\u003c fs \u003c-> \"ntfs\"    { return \"windows\" }\n  -\u003c fs \u003c-> \"hfsplus\" { return \"macos\" }\n  -\u003c fs \u003c-> \"apfs\"    { return \"macos\" }\n  -\u003c fs \u003c-> \"fat32\"   { return \"android\" }\n  return \"linux\"\n}\n\ndef fs_case_sensitive(fs) { return fs \u003c-> \"ext4\" }\n\n// how names are stored: HFS+ decomposes Unicode (NFD); leaving it, recompose.\n// APFS keeps a name as it was given (shown here composed, NFC).\ndef fs_norm(fs) {\n  -\u003c fs \u003c-> \"hfsplus\" { return \"NFD\" }\n  return \"NFC\"\n}\n\n// modification-time granularity, in nanoseconds\ndef fs_time_grain(fs) {\n  -\u003c fs \u003c-> \"ext4\"    { return 1 }\n  -\u003c fs \u003c-> \"apfs\"    { return 1 }\n  -\u003c fs \u003c-> \"ntfs\"    { return 100 }\n  -\u003c fs \u003c-> \"hfsplus\" { return 1000000000 }\n  return 2000000000\n}\n\n// largest file the format can hold (bytes); 0 = no practical limit\ndef fs_max_file(fs) {\n  -\u003c fs \u003c-> \"fat32\" { return 4294967295 }\n  return 0\n}\n\ndef fs_has_links(fs) { return fs != \"fat32\" }\n\n// \"posix\" formats show rwx permission bits, \"attr\" formats show R/H flags\ndef fs_model(fs) {\n  -\u003c (fs \u003c-> \"ext4\") + (fs \u003c-> \"hfsplus\") + (fs \u003c-> \"apfs\") { return \"posix\" }\n  return \"attr\"\n}\n\ndef fs_profile(fs) {\n  return [fs, fs_label(fs), fs_volume(fs), fs_os(fs), fs_case_sensitive(fs),\n          fs_norm(fs), fs_time_grain(fs), fs_max_file(fs), fs_has_links(fs),\n          fs_model(fs), os_forbidden(fs_os(fs))]\n}\n\n// --- permission bits -------------------------------------------------------\ndef bit(mode, k) { return imod(idiv(mode, pow2(k)), 2) }\n\n// set (on = 1) or clear (on = 0) every bit of `mask` in `mode`\ndef set_bits(mode, mask, on) {\n  out \u003c- 0\n  k \u003c- 0\n  -> k \u003c 12 {\n    b \u003c- bit(mode, k)\n    -\u003c bit(mask, k) { b \u003c- on }\n    out \u003c- out + b * pow2(k)\n    k \u003c- k + 1\n  }\n  return out\n}\n\ndef rwx(m) {\n  s \u003c- \"\"\n  -\u003c bit(m, 2) { s \u003c- s + \"r\" } >- { s \u003c- s + \"-\" }\n  -\u003c bit(m, 1) { s \u003c- s + \"w\" } >- { s \u003c- s + \"-\" }\n  -\u003c bit(m, 0) { s \u003c- s + \"x\" } >- { s \u003c- s + \"-\" }\n  return s\n}\n\n// \"drwxr-xr-x\" / \"-rw-r--r--\" / \"lrwxrwxrwx\"\ndef mode_text(mode, isdir, link) {\n  t \u003c- \"-\"\n  -\u003c isdir { t \u003c- \"d\" }\n  -\u003c link != \"\" { return \"lrwxrwxrwx\" }\n  return t + rwx(imod(idiv(mode, 64), 8)) + rwx(imod(idiv(mode, 8), 8)) + rwx(imod(mode, 8))\n}\n\ndef octal(mode) {\n  return str(imod(idiv(mode, 64), 8)) + str(imod(idiv(mode, 8), 8)) + str(imod(mode, 8))\n}\n\ndef is_dotname(name) {\n  -\u003c len(name) \u003c 2 { return 0 }\n  return name[0] \u003c-> \".\"\n}\n\n// --- the view of one canonical record through a filesystem format ----------\n//   mode     POSIX permission bits (0..4095)        hidden   hidden flag (0/1)\n//   mtime    modification time, nanoseconds         link     link target or \"\"\n//   orig     the name before a format forced a rename, or \"\"\n// returns\n//   [perm text, attribute letters, shown mtime (ns), hidden, readonly, exec,\n//    notes carried by the cloud]\ndef fs_view(fs, name, isdir, mode, hidden, mtime, link, orig) {\n  notes \u003c- []\n  model \u003c- fs_model(fs)\n  ro \u003c- (bit(mode, 7) \u003c-> 0)\n  ex \u003c- 0\n  -\u003c isdir \u003c-> 0 { ex \u003c- bit(mode, 6) }\n  dot \u003c- is_dotname(name)\n  hid \u003c- 0\n  perm \u003c- \"\"\n  attrs \u003c- \"\"\n\n  -\u003c model \u003c-> \"posix\" {\n    perm \u003c- mode_text(mode, isdir, link)\n    hid \u003c- dot\n    -\u003c (fs \u003c-> \"hfsplus\") + (fs \u003c-> \"apfs\") { hid \u003c- (dot + hidden) > 0 }\n    -\u003c (fs \u003c-> \"ext4\") * hidden * (dot \u003c-> 0) {\n      append(notes, \"隠し属性は ext4 では表せない（名前が . で始まるものだけが隠しファイル）— クラウドが保持\")\n    }\n    attrs \u003c- octal(mode)\n  } >- {\n    hid \u003c- (dot + hidden) > 0\n    -\u003c isdir { attrs \u003c- attrs + \"D\" }\n    -\u003c ro { attrs \u003c- attrs + \"R\" }\n    -\u003c hid { attrs \u003c- attrs + \"H\" }\n    -\u003c (isdir \u003c-> 0) { attrs \u003c- attrs + \"A\" }\n    -\u003c (link != \"\") * fs_has_links(fs) { attrs \u003c- attrs + \"L\" }\n    perm \u003c- attrs\n    low \u003c- imod(mode, 64)\n    -\u003c link != \"\" { ex \u003c- 0  low \u003c- 36 }\n    -\u003c ex { append(notes, \"実行権限ビットはこの形式にない（拡張子で判断される）— クラウドが保持\") }\n    -\u003c (low != 36) * (low != 45) * (low != 0) {\n      append(notes, \"グループ/その他のアクセス権 \" + mode_text(mode, isdir, \"\") + \" は属性で表せない — クラウドが保持\")\n    }\n    -\u003c low \u003c-> 0 { append(notes, \"所有者だけのアクセス制限 \" + mode_text(mode, isdir, \"\") + \" は属性で表せない — クラウドが保持\") }\n  }\n\n  -\u003c link != \"\" {\n    -\u003c fs_has_links(fs) \u003c-> 0 {\n      append(notes, \"シンボリックリンクは FAT32 に作れない — リンク先「\" + link + \"」をクラウドが保持\")\n    }\n  }\n\n  g \u003c- fs_time_grain(fs)\n  shown \u003c- mtime - imod(mtime, g)\n  -\u003c shown != mtime {\n    -\u003c g \u003c-> 2000000000 { append(notes, \"変更日時は 2 秒単位に丸めて表示\") }\n    -\u003c g \u003c-> 1000000000 { append(notes, \"変更日時は 1 秒単位に丸めて表示\") }\n  }\n\n  -\u003c (orig != \"\") * (orig != name) {\n    append(notes, \"元の名前「\" + orig + \"」を保持（その名前が使える形式へ貼ると復元）\")\n  }\n  return [perm, attrs, shown, hid, ro, ex, notes]\n}\n\n// --- editing an attribute in a format's own terms --------------------------\n// key = \"readonly\" | \"exec\" | \"hidden\";  returns the new [mode, hidden]\ndef fs_set_attr(mode, hidden, isdir, key, on) {\n  -\u003c key \u003c-> \"readonly\" {\n    -\u003c on { mode \u003c- set_bits(mode, 146, 0) } >- { mode \u003c- set_bits(mode, 128, 1) }\n  }\n  -\u003c key \u003c-> \"exec\" {\n    -\u003c on { mode \u003c- set_bits(mode, 73, 1) } >- {\n      -\u003c isdir \u003c-> 0 { mode \u003c- set_bits(mode, 73, 0) }\n    }\n  }\n  -\u003c key \u003c-> \"hidden\" { hidden \u003c- (on > 0) }\n  return [mode, hidden]\n}\n\n// --- pasting into a volume of format `to_fs` -------------------------------\n// The name the file takes there: its original name if this format can store\n// it, otherwise a revised one (the original is then carried).\n//   returns [verdict, new name, name to carry (\"\" if none)]\ndef fs_paste_plan(name, orig, isdir, size, to_fs) {\n  base \u003c- name\n  -\u003c orig != \"\" { base \u003c- orig }\n  mx \u003c- fs_max_file(to_fs)\n  -\u003c (isdir \u003c-> 0) * (mx > 0) * (size > mx) {\n    return [\"FAT32 は 4 GB を超えるファイルを保存できない\", name, orig]\n  }\n  rev \u003c- revise_name(base, fs_os(to_fs))\n  -\u003c rev != base { return [\"ok\", rev, base] }\n  return [\"ok\", rev, \"\"]\n}"/*BADA_FILES_LIB_END*/;

var BF_OPS = ["<->", "::", "<-", "-<", "->", ">-", ">>", "=>", "==", "!=", "<=", ">=",
              "+", "-", "*", "/", "%", "<", ">", "=", "(", ")", "[", "]", "{", "}", ",", ";"];
var BF_KW = { "def": 1, "return": 1, "true": 1, "false": 1, "nil": 1, "if": 1, "else": 1, "while": 1 };
var BF_NONE = { none: true };
var BF_HAS_BIGINT = (typeof BigInt === "function");

function bfTokenize(src){
  var toks = [], i = 0, n = src.length, line = 1;
  while (i < n){
    var c = src.charAt(i);
    if (c === "\n"){ line++; i++; continue; }
    if (c === " " || c === "\t" || c === "\r"){ i++; continue; }
    if (c === "/" && src.charAt(i + 1) === "/"){
      while (i < n && src.charAt(i) !== "\n") i++;
      continue;
    }
    if (c === '"' || c === "'"){
      var q = c, buf = "", l0 = line;
      i++;
      while (i < n && src.charAt(i) !== q){
        var ch = src.charAt(i);
        if (ch === "\\" && i + 1 < n){
          var nx = src.charAt(i + 1);
          buf += (nx === "n") ? "\n" : (nx === "t") ? "\t" : nx;
          i += 2;
        } else {
          if (ch === "\n") line++;
          buf += ch; i++;
        }
      }
      if (i >= n) throw new Error("Bada: 文字列が閉じていない (行 " + l0 + ")");
      i++;
      toks.push({ k: "str", v: buf, line: l0 });
      continue;
    }
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(src.charAt(i + 1)))){
      var j = i, dot = false;
      while (j < n && (/[0-9]/.test(src.charAt(j)) || (src.charAt(j) === "." && !dot))){
        if (src.charAt(j) === ".") dot = true;
        j++;
      }
      toks.push({ k: "num", v: src.substring(i, j), line: line });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(c)){
      var e = i;
      while (e < n && /[A-Za-z0-9_]/.test(src.charAt(e))) e++;
      var w = src.substring(i, e);
      toks.push({ k: BF_KW[w] === 1 ? "kw" : "id", v: w, line: line });
      i = e;
      continue;
    }
    var hit = null;
    for (var o = 0; o < BF_OPS.length; o++){
      if (src.substr(i, BF_OPS[o].length) === BF_OPS[o]){ hit = BF_OPS[o]; break; }
    }
    if (hit === null) throw new Error("Bada: 予期しない文字 " + c + " (行 " + line + ")");
    toks.push({ k: "op", v: hit, line: line });
    i += hit.length;
  }
  toks.push({ k: "eof", v: "", line: line });
  return toks;
}

/* 構文解析: bada_silent_vim/bada/parser.py と同じ文法のうち、
   ライブラリが使う部分 (def / return / 代入 / -< >- / -> / 式) */
function bfParse(src){
  var toks = bfTokenize(src), pos = 0;
  function cur(){ return toks[pos]; }
  function at(k, v){ var t = toks[pos]; return t.k === k && (v === undefined || t.v === v); }
  function eat(k, v){
    var t = toks[pos];
    if (t.k !== k || (v !== undefined && t.v !== v))
      throw new Error("Bada: " + (v === undefined ? k : v) + " が必要な場所に " + t.v + " (行 " + t.line + ")");
    pos++;
    return t;
  }
  function accept(k, v){ if (at(k, v)){ pos++; return true; } return false; }
  function block(){
    eat("op", "{");
    var out = [];
    while (!at("op", "}")) out.push(statement());
    eat("op", "}");
    return out;
  }
  function lvalue(){
    var node = ["var", eat("id").v];
    while (at("op", "[")){
      eat("op", "[");
      var ix = expr();
      eat("op", "]");
      node = ["index", node, ix];
    }
    return node;
  }
  function statement(){
    var t = cur();
    if (t.k === "kw" && t.v === "def"){
      pos++;
      var name = eat("id").v, params = [];
      eat("op", "(");
      if (!at("op", ")")){
        params.push(eat("id").v);
        while (accept("op", ",")) params.push(eat("id").v);
      }
      eat("op", ")");
      return ["def", name, params, block()];
    }
    if (t.k === "kw" && t.v === "return"){
      pos++;
      var e = null;
      if (!(at("op", "}") || at("op", ";") || at("eof"))) e = expr();
      accept("op", ";");
      return ["return", e];
    }
    if ((t.k === "op" && t.v === "-<") || (t.k === "kw" && t.v === "if")){
      var kw = (t.k === "kw");
      pos++;
      var cond = expr(), th = block(), el = null;
      if (kw ? (at("kw", "else")) : at("op", ">-")){ pos++; el = block(); }
      return ["if", cond, th, el];
    }
    if ((t.k === "op" && t.v === "->") || (t.k === "kw" && t.v === "while")){
      pos++;
      var c2 = expr();
      return ["while", c2, block()];
    }
    if (t.k === "id"){
      var save = pos, target = lvalue();
      if (cur().k === "op" && (cur().v === "<-" || cur().v === "=")){
        pos++;
        var rhs = expr();
        accept("op", ";");
        if (target[0] === "var") return ["assign", target[1], rhs];
        return ["setindex", target[1], target[2], rhs];
      }
      pos = save;
    }
    var ex = expr();
    accept("op", ";");
    return ["expr", ex];
  }
  function expr(){ return compare(); }
  function compare(){
    var node = add();
    while (cur().k === "op" && /^(==|!=|<|>|<=|>=|<->)$/.test(cur().v)){
      var op = toks[pos++].v;
      if (op === "<->") op = "==";
      node = ["bin", op, node, add()];
    }
    return node;
  }
  function add(){
    var node = mul();
    while (cur().k === "op" && (cur().v === "+" || cur().v === "-")){
      var op = toks[pos++].v;
      node = ["bin", op, node, mul()];
    }
    return node;
  }
  function mul(){
    var node = unary();
    while (cur().k === "op" && (cur().v === "*" || cur().v === "/" || cur().v === "%")){
      var op = toks[pos++].v;
      node = ["bin", op, node, unary()];
    }
    return node;
  }
  function unary(){
    if (at("op", "-")){ pos++; return ["neg", unary()]; }
    var node = atom();
    while (at("op", "[")){
      eat("op", "[");
      var ix = expr();
      eat("op", "]");
      node = ["index", node, ix];
    }
    return node;
  }
  function atom(){
    var t = cur();
    if (t.k === "num"){
      pos++;
      return ["const", t.v.indexOf(".") >= 0 ? parseFloat(t.v) : BigInt(t.v)];
    }
    if (t.k === "str"){ pos++; return ["const", t.v]; }
    if (t.k === "kw" && (t.v === "true" || t.v === "false")){ pos++; return ["const", t.v === "true"]; }
    if (t.k === "kw" && t.v === "nil"){ pos++; return ["const", null]; }
    if (t.k === "id"){
      pos++;
      if (at("op", "(")){
        pos++;
        var args = [];
        if (!at("op", ")")){
          args.push(expr());
          while (accept("op", ",")) args.push(expr());
        }
        eat("op", ")");
        return ["call", t.v, args];
      }
      return ["var", t.v];
    }
    if (at("op", "[")){
      pos++;
      var el = [];
      if (!at("op", "]")){
        el.push(expr());
        while (accept("op", ",")) el.push(expr());
      }
      eat("op", "]");
      return ["array", el];
    }
    if (at("op", "(")){
      pos++;
      var inner = expr();
      eat("op", ")");
      return inner;
    }
    throw new Error("Bada: 予期しない " + t.v + " (行 " + t.line + ")");
  }
  var prog = [];
  while (!at("eof")) prog.push(statement());
  return prog;
}

/* 値: 整数 = BigInt, 小数 = Number, 真偽, 文字列, 配列, nil = null
   (bada_silent_vim/bada/vm.py の Python の値と同じ振る舞い) */
function bfIsNum(v){ var t = typeof v; return t === "bigint" || t === "number" || t === "boolean"; }
function bfInt(v){
  if (typeof v === "bigint") return v;
  if (typeof v === "boolean") return BigInt(v ? 1 : 0);
  if (typeof v === "number") return BigInt(Math.trunc(v));
  throw new Error("Bada: 整数が必要");
}
function bfTruthy(v){
  if (v === null || v === undefined || v === false) return false;
  if (typeof v === "bigint") return v !== BigInt(0);
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") return v !== "";
  if (Array.isArray(v)) return v.length > 0;
  return true;
}
function bfHasSurrogate(s){ return /[\uD800-\uDFFF]/.test(s); }
function bfLen(v){
  if (typeof v === "string") return bfHasSurrogate(v) ? Array.from(v).length : v.length;
  if (Array.isArray(v)) return v.length;
  throw new Error("Bada: len() できない値");
}
function bfIndex(base, idx){
  var i = Number(bfInt(idx)), seq = base;
  if (typeof base === "string"){ if (bfHasSurrogate(base)) seq = Array.from(base); }
  else if (!Array.isArray(base)) throw new Error("Bada: 添字が使えない値");
  if (i < 0) i += seq.length;
  if (i < 0 || i >= seq.length) throw new Error("Bada: 添字が範囲外 (" + i + ")");
  return (typeof seq === "string") ? seq.charAt(i) : seq[i];
}
function bfText(v){
  if (v === true) return "true";
  if (v === false) return "false";
  if (v === null || v === undefined) return "nil";
  if (typeof v === "bigint") return v.toString();
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)){
    var parts = [];
    for (var i = 0; i < v.length; i++) parts.push(bfText(v[i]));
    return "[" + parts.join(", ") + "]";
  }
  return String(v);
}
function bfEq(a, b){
  if (bfIsNum(a) && bfIsNum(b)){
    if (typeof a === "boolean") a = a ? 1 : 0;
    if (typeof b === "boolean") b = b ? 1 : 0;
    return a == b;                         /* BigInt と Number の数値比較 */
  }
  if (typeof a === "string" || typeof b === "string") return a === b;
  if (Array.isArray(a) && Array.isArray(b)){
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (!bfEq(a[i], b[i])) return false;
    return true;
  }
  return a === b;
}
function bfLess(a, b){
  if (bfIsNum(a) && bfIsNum(b)){
    if (typeof a === "boolean") a = a ? 1 : 0;
    if (typeof b === "boolean") b = b ? 1 : 0;
    return a < b;
  }
  if (typeof a === "string" && typeof b === "string"){
    if (!bfHasSurrogate(a) && !bfHasSurrogate(b)) return a < b;
    var x = Array.from(a), y = Array.from(b);
    for (var i = 0; i < x.length && i < y.length; i++){
      var p = x[i].codePointAt(0), q = y[i].codePointAt(0);
      if (p !== q) return p < q;
    }
    return x.length < y.length;
  }
  if (Array.isArray(a) && Array.isArray(b)){
    for (var k = 0; k < a.length && k < b.length; k++){
      if (!bfEq(a[k], b[k])) return bfLess(a[k], b[k]);
    }
    return a.length < b.length;
  }
  throw new Error("Bada: 比較できない値");
}
function bfMod(a, b){
  if (typeof a === "bigint" && typeof b === "bigint"){
    if (b === BigInt(0)) throw new Error("Bada: 0 で割った");
    var r = a % b;
    if (r !== BigInt(0) && ((r < BigInt(0)) !== (b < BigInt(0)))) r += b;
    return r;
  }
  a = Number(a); b = Number(b);
  if (b === 0) throw new Error("Bada: 0 で割った");
  return a - Math.floor(a / b) * b;
}
function bfBinary(op, a, b){
  if (op === "==") return bfEq(a, b);
  if (op === "!=") return !bfEq(a, b);
  if (op === "<") return bfLess(a, b);
  if (op === ">") return bfLess(b, a);
  if (op === "<=") return !bfLess(b, a);
  if (op === ">=") return !bfLess(a, b);
  if (op === "+"){
    if (typeof a === "string" || typeof b === "string") return bfText(a) + bfText(b);
    if (Array.isArray(a) && Array.isArray(b)) return a.concat(b);
  }
  if (!bfIsNum(a) || !bfIsNum(b)) throw new Error("Bada: " + op + " は数値どうしで使う");
  if (typeof a === "boolean") a = BigInt(a ? 1 : 0);
  if (typeof b === "boolean") b = BigInt(b ? 1 : 0);
  if (op === "/"){
    if (Number(b) === 0) throw new Error("Bada: 0 で割った");
    return Number(a) / Number(b);
  }
  if (op === "%") return bfMod(a, b);
  if (typeof a !== typeof b){ a = Number(a); b = Number(b); }
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  throw new Error("Bada: 未対応の演算子 " + op);
}
function bfBuiltin(name, args){
  if (name === "len") return BigInt(bfLen(args[0]));
  if (name === "append"){ args[0].push(args[1]); return args[0]; }
  if (name === "idiv" || name === "imod"){
    var x = bfInt(args[0]), y = bfInt(args[1]);
    if (y === BigInt(0)) throw new Error("Bada: 0 で割った");
    var m = bfMod(x, y);
    return name === "imod" ? m : (x - m) / y;
  }
  if (name === "abs"){
    var v = args[0];
    if (typeof v === "boolean") v = BigInt(v ? 1 : 0);
    return v < 0 ? -v : v;
  }
  if (name === "pow2") return BigInt(1) << bfInt(args[0]);
  if (name === "str") return bfText(args[0]);
  return BF_NONE;
}
var BF_BUILTINS = { len: 1, append: 1, idiv: 1, imod: 1, abs: 1, pow2: 1, str: 1 };

function bfEval(vm, node, fr){
  switch (node[0]){
    case "const": return node[1];
    case "var":
      var nm = node[1];
      if (nm in fr) return fr[nm];
      if (fr !== vm.globals && nm in vm.globals) return vm.globals[nm];
      throw new Error("Bada: 未定義の変数 " + nm);
    case "bin": return bfBinary(node[1], bfEval(vm, node[2], fr), bfEval(vm, node[3], fr));
    case "neg":
      var nv = bfEval(vm, node[1], fr);
      if (typeof nv === "boolean") nv = BigInt(nv ? 1 : 0);
      return -nv;
    case "index": return bfIndex(bfEval(vm, node[1], fr), bfEval(vm, node[2], fr));
    case "array":
      var arr = [];
      for (var i = 0; i < node[1].length; i++) arr.push(bfEval(vm, node[1][i], fr));
      return arr;
    case "call":
      var args = [];
      for (var a = 0; a < node[2].length; a++) args.push(bfEval(vm, node[2][a], fr));
      if (BF_BUILTINS[node[1]] === 1) return bfBuiltin(node[1], args);
      return bfApply(vm, node[1], args);
  }
  throw new Error("Bada: 未対応の式 " + node[0]);
}
function bfApply(vm, name, args){
  var f = vm.funcs[name];
  if (!f) throw new Error("Bada: 未定義の関数 " + name);
  var fr = Object.create(null);
  for (var i = 0; i < f.params.length && i < args.length; i++) fr[f.params[i]] = args[i];
  var r = bfExec(vm, f.body, fr);
  return r === BF_NONE ? null : r;
}
function bfExec(vm, stmts, fr){
  for (var i = 0; i < stmts.length; i++){
    var s = stmts[i];
    switch (s[0]){
      case "assign": fr[s[1]] = bfEval(vm, s[2], fr); break;
      case "setindex":
        var base = bfEval(vm, s[1], fr), ix = Number(bfInt(bfEval(vm, s[2], fr))), val = bfEval(vm, s[3], fr);
        if (!Array.isArray(base)) throw new Error("Bada: 配列にだけ代入できる");
        if (ix < 0) ix += base.length;
        if (ix < 0 || ix >= base.length) throw new Error("Bada: 添字が範囲外 (" + ix + ")");
        base[ix] = val;
        break;
      case "expr": bfEval(vm, s[1], fr); break;
      case "return": return s[1] === null ? null : bfEval(vm, s[1], fr);
      case "if":
        var blk = bfTruthy(bfEval(vm, s[1], fr)) ? s[2] : s[3];
        if (blk){
          var r = bfExec(vm, blk, fr);
          if (r !== BF_NONE) return r;
        }
        break;
      case "while":
        while (bfTruthy(bfEval(vm, s[1], fr))){
          var w = bfExec(vm, s[2], fr);
          if (w !== BF_NONE) return w;
        }
        break;
      case "def": break;
      default: throw new Error("Bada: 未対応の文 " + s[0]);
    }
  }
  return BF_NONE;
}
function bfLoad(src){
  var prog = bfParse(src), vm = { funcs: Object.create(null), globals: Object.create(null) };
  vm.globals.CR = "\r";                 /* 字句解析器に \r がないのでホストが渡す */
  var top = [];
  for (var i = 0; i < prog.length; i++){
    if (prog[i][0] === "def") vm.funcs[prog[i][1]] = { params: prog[i][2], body: prog[i][3] };
    else top.push(prog[i]);
  }
  bfExec(vm, top, vm.globals);
  return vm;
}
/* JS の値 ⇄ Bada の値 */
function bfIn(v){
  if (typeof v === "number") return Number.isInteger(v) ? BigInt(v) : v;
  if (Array.isArray(v)){
    var out = [];
    for (var i = 0; i < v.length; i++) out.push(bfIn(v[i]));
    return out;
  }
  return v;
}
function bfOut(v){
  if (typeof v === "bigint") return (v >= BigInt(-9007199254740991) && v <= BigInt(9007199254740991)) ? Number(v) : v;
  if (Array.isArray(v)){
    var out = [];
    for (var i = 0; i < v.length; i++) out.push(bfOut(v[i]));
    return out;
  }
  return v;
}
var bfVM = null;
function badaFilesRaw(fn, args){
  if (!BF_HAS_BIGINT) throw new Error("この環境は BigInt に対応していません");
  if (bfVM === null) bfVM = bfLoad(BADA_FILES_LIB);
  var conv = [];
  for (var i = 0; i < args.length; i++) conv.push(bfIn(args[i]));
  return bfApply(bfVM, fn, conv);
}
function badaFilesCall(fn, args){ return bfOut(badaFilesRaw(fn, args || [])); }

/* ── クラウドの中身 (5 つのボリューム) ── */
var CLOUD_KEY = "bifrost-cloud-v1";
var CLOUD_PERSIST_LIMIT = 2000000;
var cloud = null;              /* { vols: {fs: [node]}, seq: n } */
var cloudProfiles = null;

function cloudFsList(){ return badaFilesCall("fs_list", []); }
function cloudProfile(fs){
  if (cloudProfiles === null) cloudProfiles = {};
  if (!cloudProfiles[fs]){
    var p = badaFilesCall("fs_profile", [fs]);
    cloudProfiles[fs] = { id: p[0], label: p[1], volume: p[2], os: p[3], caseSensitive: !!p[4], norm: p[5],
                          grain: p[6], maxFile: p[7], links: !!p[8], model: p[9], forbidden: p[10] };
  }
  return cloudProfiles[fs];
}
function cloudUtf8(s){ return unescape(encodeURIComponent(s)); }      /* 文字列 → バイト列 (1 文字 = 1 バイト) */
function cloudBytes(data, n){
  var out = [], m = Math.min(data.length, n);
  for (var i = 0; i < m; i++) out.push(data.charCodeAt(i) & 255);
  return out;
}
function cloudNames(fs){
  var out = [], v = cloud.vols[fs];
  for (var i = 0; i < v.length; i++) out.push(v[i].name);
  return out;
}
function cloudFind(fs, id){
  var v = cloud.vols[fs];
  for (var i = 0; i < v.length; i++) if (v[i].id === id) return v[i];
  return null;
}
/* 貼り付け先の形式での名前を Bada に決めさせる → { name, carry } */
function cloudPlace(fs, name, orig, isdir, size){
  var plan = badaFilesCall("fs_paste_plan", [name, orig, isdir ? 1 : 0, size, fs]);
  if (plan[0] !== "ok") throw new Error(name + ": " + plan[0]);
  var prof = cloudProfile(fs), want = plan[1], carry = plan[2];
  if (want.normalize) want = want.normalize(prof.norm);
  var names = cloudNames(fs);
  var free = badaFilesCall("paste_name", [names, want, prof.caseSensitive ? 1 : 0]);
  if (free !== want && names.indexOf(want) < 0 && !carry) carry = orig || name;
  return { name: free, carry: carry };
}
function cloudAdd(fs, name, data, opt){
  opt = opt || {};
  var isdir = !!opt.dir, bytes = isdir ? "" : (data || "");
  var pl = cloudPlace(fs, String(name).replace(/\//g, "_"), opt.orig || "", isdir, bytes.length);
  var node = { id: "n" + (++cloud.seq), name: pl.name, dir: isdir, data: bytes, size: bytes.length,
               mode: (opt.mode === undefined ? (isdir ? 493 : 420) : opt.mode), hidden: !!opt.hidden,
               mtime: String(opt.mtime || (BigInt(Date.now()) * BigInt(1000000))),
               link: opt.link || "", orig: pl.carry };
  cloud.vols[fs].push(node);
  return node;
}
function cloudSeed(){
  var t0 = BigInt("1780000000123456789"), n = 0;
  function put(fs, name, text, mode, extra){
    var o = extra || {};
    o.mode = mode;
    o.mtime = t0 + BigInt(n) * BigInt(1000000001);
    n++;
    return cloudAdd(fs, name, text, o);
  }
  put("ext4", "build.sh", "#!/bin/sh\nmake all\n", 493);
  put("ext4", "id_rsa", "-----BEGIN KEY-----\n", 384);
  put("ext4", ".profile", "export EDITOR=vim\n", 420);
  put("ext4", "report:final?.txt", "a name only ext4 allows\n", 420);
  put("ext4", "Makefile", "all:\n\tcc main.c\n", 420);
  put("ext4", "makefile", "# differs from Makefile only by case\n", 420);
  put("ext4", "カフェのメモ.txt", cloudUtf8("NFC の名前\n"), 436);
  put("ext4", "latest", "", 511, { link: "report:final?.txt" });
  put("ntfs", "Readme.txt", "read-only on Windows\r\n", 292);
  put("ntfs", "pagefile.dat", new Array(65).join("\u0000"), 420, { hidden: true });
  put("ntfs", "Setup.exe", "MZ\u0090\u0000" + new Array(61).join("\u0000"), 493);
  put("hfsplus", "ガイドブック.txt".normalize ? "ガイドブック.txt".normalize("NFD") : "ガイドブック.txt",
      cloudUtf8("HFS+ は名前を NFD で保管\n"), 420);
  put("hfsplus", "Run.command", "#!/bin/sh\necho hi\n", 493);
  put("apfs", "Keynote 発表.key", "PK\u0003\u0004" + new Array(27).join("\u0000"), 420);
  put("apfs", "Photo.HEIC", "\u0000\u0000\u0000\u0018ftypheic" + new Array(21).join("\u0000"), 420);
  put("apfs", "deploy.command", "#!/bin/zsh\necho deploy\n", 493);
  put("apfs", ".DS_Store", "\u0000\u0000\u0000\u0001Bud1" + new Array(25).join("\u0000"), 420);
  put("fat32", "IMG_0001.JPG", "ÿØÿà\u0000\u0010JFIF\u0000" + new Array(40).join("\u0000"), 420);
  put("fat32", "notes.txt", "from the SD card\r\n", 420);
  put("fat32", "DCIM", "", 493, { dir: true });
}
function cloudSave(){
  try {
    var raw = JSON.stringify(cloud);
    if (raw.length > CLOUD_PERSIST_LIMIT){ cloud.unsaved = true; return false; }
    localStorage.setItem(CLOUD_KEY, raw);
    cloud.unsaved = false;
    return true;
  } catch (e){ cloud.unsaved = true; return false; }
}
function cloudInit(reset){
  var list = cloudFsList(), loaded = null;
  if (!reset){
    try { loaded = JSON.parse(localStorage.getItem(CLOUD_KEY) || "null"); } catch (e){ loaded = null; }
  }
  if (loaded && loaded.vols){
    cloud = loaded;
    for (var i = 0; i < list.length; i++) if (!cloud.vols[list[i]]) cloud.vols[list[i]] = [];
  } else {
    cloud = { vols: {}, seq: 0 };
    for (var k = 0; k < list.length; k++) cloud.vols[list[k]] = [];
    cloudSeed();
    cloudSave();
  }
  return cloud;
}
function cloudTimeText(ns, grain){
  var big = BigInt(ns), sec = big / BigInt(1000000000), frac = (big % BigInt(1000000000)).toString();
  var d = new Date(Number(sec) * 1000);
  function p2(x){ return (x < 10 ? "0" : "") + x; }
  var base = d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + " " +
             p2(d.getHours()) + ":" + p2(d.getMinutes()) + ":" + p2(d.getSeconds());
  if (grain >= 1000000000) return base;
  while (frac.length < 9) frac = "0" + frac;
  return base + "." + frac.substring(0, grain === 1 ? 9 : 7);
}
/* あるファイルを、ある形式を通して見る (Bada の fs_view) */
function cloudView(fs, node){
  var raw = badaFilesRaw("fs_view", [fs, node.name, node.dir ? 1 : 0, node.mode, node.hidden ? 1 : 0,
                                     BigInt(node.mtime), node.link, node.orig]);
  var notes = [];
  for (var i = 0; i < raw[6].length; i++) notes.push(raw[6][i]);
  return { perm: raw[0], attrs: raw[1], shown: raw[2].toString(), hidden: bfTruthy(raw[3]),
           readonly: bfTruthy(raw[4]), exec: bfTruthy(raw[5]), notes: notes,
           shownText: cloudTimeText(raw[2], cloudProfile(fs).grain) };
}
/* 何のファイルか・どの OS が作ったか (Bada の inspect) */
function cloudIdentify(node){
  if (!node.ident){
    var r = badaFilesCall("inspect", [node.name, cloudBytes(node.data || "", 512), node.dir ? 1 : 0]);
    node.ident = { kind: r[0], type: r[1], os: r[5], osText: r[11] };
  }
  return node.ident;
}
/* コピー / カット → ペースト。形式が違えば名前・属性の見え方が変わり、
   表せないものはクラウドが保持する。戻すと元に戻る。 */
function cloudPaste(mode, srcFs, ids, dstFs){
  var out = { pasted: 0, renamed: 0, restored: 0, log: [] };
  if (mode === "cut" && srcFs === dstFs) return out;
  for (var i = 0; i < ids.length; i++){
    var src = cloudFind(srcFs, ids[i]);
    if (!src) continue;
    if (mode === "cut") cloud.vols[srcFs].splice(cloud.vols[srcFs].indexOf(src), 1);
    var node;
    try {
      node = cloudAdd(dstFs, src.name, src.data, { dir: src.dir, mode: src.mode, hidden: src.hidden,
                                                    mtime: src.mtime, link: src.link, orig: src.orig });
    } catch (e){
      if (mode === "cut") cloud.vols[srcFs].push(src);
      out.log.push("✗ " + e.message);
      continue;
    }
    out.pasted++;
    var line = cloudProfile(srcFs).label + " → " + cloudProfile(dstFs).label + ": " + src.name;
    if (node.name !== src.name){
      if (src.orig && !node.orig){ out.restored++; line += " → " + node.name + " (元の名前に復元)"; }
      else { out.renamed++; line += " → " + node.name + " (この形式の規則で改名。元の名前はクラウドが保持)"; }
    }
    var notes = cloudView(dstFs, node).notes;
    for (var k = 0; k < notes.length; k++) line += "\n    ・" + notes[k];
    out.log.push(line);
  }
  cloudSave();
  return out;
}
function cloudDelete(fs, ids){
  var keep = [], v = cloud.vols[fs], n = 0;
  for (var i = 0; i < v.length; i++){
    if (ids.indexOf(v[i].id) >= 0) n++; else keep.push(v[i]);
  }
  cloud.vols[fs] = keep;
  cloudSave();
  return n;
}
function cloudState(){ return cloud; }
root.Bifrost.cloud = {
  raw: badaFilesRaw, call: badaFilesCall, hasBigInt: BF_HAS_BIGINT, KEY: CLOUD_KEY,
  init: cloudInit, state: cloudState, fsList: cloudFsList, profile: cloudProfile, find: cloudFind,
  add: cloudAdd, view: cloudView, identify: cloudIdentify, paste: cloudPaste, remove: cloudDelete, save: cloudSave
};
})(typeof globalThis !== "undefined" ? globalThis : this);
