import { useRef, useState } from "react";

import Button from "./Button";

import {
  exportBackup,
  importBackup,
} from "../../utils/dataBackup";

const cardClass = `
  bg-white
  dark:bg-slate-900

  text-slate-900
  dark:text-slate-100

  border
  border-slate-200
  dark:border-slate-700

  rounded-xl
  shadow-sm
`;

export default function DataBackup() {
  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const [message, setMessage] =
    useState("");

  const [isError, setIsError] =
    useState(false);

  const handleExport = () => {
    try {
      const count = exportBackup();

      setIsError(false);
      setMessage(
        `학습 데이터 ${count}개 항목을 파일로 저장했어요.`
      );
    } catch (error) {
      setIsError(true);
      setMessage(
        error instanceof Error
          ? error.message
          : "백업 파일을 만들지 못했어요."
      );
    }
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    // 같은 파일을 다시 선택할 수 있도록 초기화
    e.target.value = "";

    if (!file) return;

    const ok = window.confirm(
      "현재 기기의 학습 데이터가 백업 파일의 내용으로 교체됩니다.\n계속할까요?"
    );

    if (!ok) return;

    try {
      const count =
        await importBackup(file);

      alert(
        `학습 데이터 ${count}개 항목을 복원했어요.`
      );

      // 모든 페이지가 복원된 데이터를 다시 읽도록 새로고침
      window.location.reload();
    } catch (error) {
      setIsError(true);
      setMessage(
        error instanceof Error
          ? error.message
          : "복원에 실패했어요."
      );
    }
  };

  return (
    <div className={`${cardClass} p-6`}>
      <h2 className="text-xl font-bold">
        학습 데이터 백업 / 복원
      </h2>

      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        시험 결과, 오답, 레벨, 배지 등
        학습 기록을 파일로 저장하고,
        다른 기기나 브라우저에서
        불러올 수 있어요.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={handleExport}>
          데이터 내보내기
        </Button>

        <Button
          onClick={() =>
            fileInputRef.current?.click()
          }
        >
          데이터 불러오기
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {message && (
        <p
          className={`mt-4 text-sm ${
            isError
              ? "text-red-600 dark:text-red-400"
              : "text-green-600 dark:text-green-400"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
