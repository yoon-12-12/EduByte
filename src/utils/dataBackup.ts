/* =========================
   학습 데이터 백업 / 복원
   (localStorage <-> JSON 파일)
========================= */

// 백업 대상 키의 접두사. 앱에서 쓰는 키가 더 있으면 여기에 추가하세요.
const BACKUP_PREFIXES = [
  "edubyte_",
  "notes_",
];

const BACKUP_APP = "edubyte";
const BACKUP_VERSION = 1;

interface BackupFile {
  app: string;
  version: number;
  exportedAt: string;
  data: Record<string, string>;
}

function isBackupKey(key: string): boolean {
  return BACKUP_PREFIXES.some(
    (prefix) => key.startsWith(prefix)
  );
}

function isBackupFile(
  value: unknown
): value is BackupFile {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const backup =
    value as Record<string, unknown>;

  return (
    backup.app === BACKUP_APP &&
    backup.version === BACKUP_VERSION &&
    typeof backup.exportedAt === "string" &&
    typeof backup.data === "object" &&
    backup.data !== null &&
    !Array.isArray(backup.data)
  );
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : String(error);
}

function getBackupKeys(): string[] {
  const keys: string[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);

    if (key && isBackupKey(key)) {
      keys.push(key);
    }
  }

  return keys;
}

/* =========================
   내보내기 (파일 다운로드)
   반환값: 저장된 항목 수
========================= */

export function exportBackup(): number {
  const data: Record<string, string> = {};

  getBackupKeys().forEach((key) => {
    const value = localStorage.getItem(key);

    if (value !== null) {
      data[key] = value;
    }
  });

  const backup: BackupFile = {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = `edubyte-backup-${new Date()
    .toISOString()
    .slice(0, 10)}.json`;

  try {
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    window.setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  }

  return Object.keys(data).length;
}

/* =========================
   불러오기 (파일 복원)
   - 현재 기기의 학습 데이터를 파일 내용으로 교체
   반환값: 복원된 항목 수
========================= */

export async function importBackup(
  file: File
): Promise<number> {
  const text = await file.text();

  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(
      "올바른 백업 파일이 아니에요."
    );
  }

  if (!isBackupFile(parsed)) {
    throw new Error(
      "지원하지 않거나 손상된 백업 파일이에요."
    );
  }

  const backupEntries =
    Object.entries(parsed.data);
  const entries: [string, string][] = [];

  for (const [key, value] of backupEntries) {
    if (!isBackupKey(key)) {
      continue;
    }

    if (typeof value !== "string") {
      throw new Error(
        "백업 데이터 형식이 올바르지 않아요."
      );
    }

    entries.push([key, value]);
  }

  if (
    backupEntries.length > 0 &&
    entries.length === 0
  ) {
    throw new Error(
      "복원할 학습 데이터가 없어요."
    );
  }

  const previousEntries = getBackupKeys()
    .map((key) => [
      key,
      localStorage.getItem(key),
    ] as const)
    .filter(
      (entry): entry is readonly [string, string] =>
        entry[1] !== null
    );

  try {
    previousEntries.forEach(([key]) =>
      localStorage.removeItem(key)
    );

    entries.forEach(([key, value]) =>
      localStorage.setItem(key, value)
    );
  } catch (error) {
    try {
      getBackupKeys().forEach((key) =>
        localStorage.removeItem(key)
      );

      previousEntries.forEach(([key, value]) =>
        localStorage.setItem(key, value)
      );
    } catch (restoreError) {
      throw new Error(
        `복원에 실패했고 기존 데이터 복구도 실패했어요: ${getErrorMessage(restoreError)}`
      );
    }

    throw new Error(
      `복원에 실패해 기존 데이터를 복구했어요: ${getErrorMessage(error)}`
    );
  }

  return entries.length;
}
