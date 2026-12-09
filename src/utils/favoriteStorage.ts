export interface FavoriteQuestion {
  examId: number;
  questionId: number;

  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

const STORAGE_KEY =
  "edubyte_favorite_questions";

const EXAM_STORAGE_KEY =
  "edubyte_favorites";

function isFavoriteQuestion(
  value: unknown
): value is FavoriteQuestion {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const question =
    value as Record<string, unknown>;

  return (
    typeof question.examId === "number" &&
    typeof question.questionId === "number" &&
    typeof question.question === "string" &&
    Array.isArray(question.options) &&
    question.options.every(
      (option) => typeof option === "string"
    ) &&
    typeof question.answer === "number" &&
    typeof question.explanation === "string"
  );
}

function readFavoriteQuestions(): FavoriteQuestion[] {
  const data =
    localStorage.getItem(STORAGE_KEY);

  if (data === null) {
    return [];
  }

  const parsed: unknown =
    JSON.parse(data);

  if (
    !Array.isArray(parsed) ||
    !parsed.every(isFavoriteQuestion)
  ) {
    throw new Error(
      "즐겨찾기 문제 데이터 형식이 올바르지 않습니다."
    );
  }

  return parsed;
}

function migrateLegacyFavorites() {
  const savedLegacy =
    localStorage.getItem(
      EXAM_STORAGE_KEY
    );

  if (savedLegacy === null) {
    return;
  }

  const parsed: unknown =
    JSON.parse(savedLegacy);

  if (!Array.isArray(parsed)) {
    throw new Error(
      "즐겨찾기 데이터 형식이 올바르지 않습니다."
    );
  }

  const examIds = [
    ...new Set(
      parsed.filter(
        (item): item is number =>
          typeof item === "number" &&
          Number.isInteger(item) &&
          item > 0
      )
    ),
  ];

  const legacyQuestions =
    parsed.filter(isFavoriteQuestion);

  if (legacyQuestions.length > 0) {
    const questions =
      readFavoriteQuestions();

    const migratedQuestions = [
      ...questions,
    ];

    for (const question of legacyQuestions) {
      const exists =
        migratedQuestions.some(
          (item) =>
            item.examId === question.examId &&
            item.questionId === question.questionId
        );

      if (!exists) {
        migratedQuestions.push(question);
      }
    }

    if (
      migratedQuestions.length !==
      questions.length
    ) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(migratedQuestions)
      );
    }
  }

  if (examIds.length !== parsed.length) {
    localStorage.setItem(
      EXAM_STORAGE_KEY,
      JSON.stringify(examIds)
    );
  }
}

export function getFavorites(): FavoriteQuestion[] {
  migrateLegacyFavorites();

  return readFavoriteQuestions();
}

export function getFavoriteExams(): number[] {
  migrateLegacyFavorites();

  const saved =
    localStorage.getItem(
      EXAM_STORAGE_KEY
    );

  if (saved === null) {
    return [];
  }

  const parsed: unknown =
    JSON.parse(saved);

  if (
    !Array.isArray(parsed) ||
    !parsed.every(
      (id) =>
        typeof id === "number" &&
        Number.isInteger(id) &&
        id > 0
    )
  ) {
    throw new Error(
      "즐겨찾기 시험 데이터 형식이 올바르지 않습니다."
    );
  }

  return parsed;
}

export function addFavoriteExam(
  examId: number
) {
  const examIds =
    getFavoriteExams();

  if (examIds.includes(examId)) {
    return;
  }

  localStorage.setItem(
    EXAM_STORAGE_KEY,
    JSON.stringify([...examIds, examId])
  );
}

export function removeFavoriteExam(
  examId: number
) {
  const examIds =
    getFavoriteExams();

  localStorage.setItem(
    EXAM_STORAGE_KEY,
    JSON.stringify(
      examIds.filter((id) => id !== examId)
    )
  );
}

export function addFavorite(
  question: FavoriteQuestion
) {
  const favorites =
    getFavorites();

  const exists =
    favorites.some(
      (item) =>
        item.examId === question.examId &&
        item.questionId === question.questionId
    );

  if (exists) return;

  favorites.push(question);

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(favorites)
  );
}

export function removeFavorite(
  examId: number,
  questionId: number
) {
  const favorites =
    getFavorites();

  const filtered =
    favorites.filter(
      (item) =>
        !(
          item.examId === examId &&
          item.questionId === questionId
        )
    );

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(filtered)
  );
}

export function isFavorite(
  examId: number,
  questionId: number
) {
  return getFavorites().some(
    (item) =>
      item.examId === examId &&
      item.questionId === questionId
  );
}