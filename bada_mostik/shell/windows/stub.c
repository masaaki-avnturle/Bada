/*
 * stub.c — BadaMostik が作る EXE の土台 (Windows)
 *
 * BadaMostik は、この実行ファイルの後ろに アプリ本体 (HTML) を付け足して EXE を作る:
 *   [この実行ファイル][HTML][名前 (UTF-8)][HTML の長さ 4 バイト][名前の長さ 4 バイト]["BADAAPP1"]
 * 起動すると、自分の後ろから HTML を取り出して %LOCALAPPDATA%\BadaApps\<名前>\index.html に置き、
 * 既定のブラウザで開く。置き場所はいつも同じなので、アプリの記録 (localStorage) は次の起動でも残る。
 * 独自のウィンドウは持たない。通信もしない。
 * 環境変数 BADA_NO_OPEN があると、ブラウザを開かずに終わる (自動の確認用)。
 *
 * 作り方 (tools の説明も参照):
 *   i686-w64-mingw32-gcc -Os -s -nostdlib -ffreestanding -fno-asynchronous-unwind-tables -fno-ident \
 *     -Wl,--entry=_start,--subsystem,windows -o stub.exe stub.c -lkernel32 -lshell32 -luser32
 */
#include <windows.h>
#include <shellapi.h>

static void fail(const wchar_t *msg) { MessageBoxW(NULL, msg, L"BadaMostik", MB_OK | MB_ICONERROR); ExitProcess(1); }
static int same(const char *a, const char *b, int n) { while (n--) if (*a++ != *b++) return 0; return 1; }
static DWORD u32(const unsigned char *p) { return (DWORD)p[0] | ((DWORD)p[1] << 8) | ((DWORD)p[2] << 16) | ((DWORD)p[3] << 24); }
static void cat(wchar_t *dst, const wchar_t *src) { while (*dst) dst++; while ((*dst++ = *src++)) ; }

void start(void) {
  static wchar_t self[MAX_PATH * 2], dir[MAX_PATH * 2], file[MAX_PATH * 2], name[160];
  unsigned char tail[16]; DWORD got, size, htmlLen, nameLen; HANDLE h, out; HANDLE heap = GetProcessHeap(); char *buf;

  if (!GetModuleFileNameW(NULL, self, MAX_PATH * 2 - 1)) fail(L"Cannot find this program.");
  h = CreateFileW(self, GENERIC_READ, FILE_SHARE_READ, NULL, OPEN_EXISTING, 0, NULL);
  if (h == INVALID_HANDLE_VALUE) fail(L"Cannot read this program.");
  size = GetFileSize(h, NULL);
  if (size < 16 || SetFilePointer(h, size - 16, NULL, FILE_BEGIN) == INVALID_SET_FILE_POINTER || !ReadFile(h, tail, 16, &got, NULL) || got != 16 || !same((const char *)tail + 8, "BADAAPP1", 8))
    fail(L"This program has no app inside.");
  htmlLen = u32(tail); nameLen = u32(tail + 4);
  if (nameLen == 0 || nameLen > 120 || htmlLen == 0 || htmlLen > 64u * 1024 * 1024 || htmlLen + nameLen + 16 > size) fail(L"The app inside is damaged.");
  buf = (char *)HeapAlloc(heap, 0, htmlLen + nameLen + 1);
  if (!buf) fail(L"Out of memory.");
  SetFilePointer(h, size - 16 - nameLen - htmlLen, NULL, FILE_BEGIN);
  if (!ReadFile(h, buf, htmlLen + nameLen, &got, NULL) || got != htmlLen + nameLen) fail(L"Cannot read the app inside.");
  CloseHandle(h);
  if (!MultiByteToWideChar(CP_UTF8, 0, buf + htmlLen, (int)nameLen, name, 159)) fail(L"Bad app name.");

  if (!GetEnvironmentVariableW(L"LOCALAPPDATA", dir, MAX_PATH)) fail(L"LOCALAPPDATA is not set.");
  cat(dir, L"\\BadaApps"); CreateDirectoryW(dir, NULL);
  cat(dir, L"\\"); cat(dir, name); CreateDirectoryW(dir, NULL);
  file[0] = 0; cat(file, dir); cat(file, L"\\index.html");
  out = CreateFileW(file, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, FILE_ATTRIBUTE_NORMAL, NULL);
  if (out == INVALID_HANDLE_VALUE || !WriteFile(out, buf, htmlLen, &got, NULL) || got != htmlLen) fail(L"Cannot write the app file.");
  CloseHandle(out);

  if (!GetEnvironmentVariableW(L"BADA_NO_OPEN", self, 8) && GetLastError() == ERROR_ENVVAR_NOT_FOUND)
    if ((INT_PTR)ShellExecuteW(NULL, L"open", file, NULL, dir, SW_SHOWNORMAL) <= 32) fail(L"Cannot open the app in a browser.");
  ExitProcess(0);
}
