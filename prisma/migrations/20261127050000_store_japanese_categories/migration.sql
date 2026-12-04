BEGIN;

ALTER TABLE "Question"
  ALTER COLUMN "category" TYPE TEXT USING (
    CASE "category"::text
      WHEN 'CLASS' THEN '授業'
      WHEN 'EXTRACURRICULAR' THEN '課外活動'
      WHEN 'OTHER' THEN 'その他'
      WHEN '課外' THEN '課外活動'
      ELSE "category"::text
    END
  ),
  ADD CONSTRAINT "Question_category_check"
    CHECK ("category" IN ('授業', '課外活動', 'その他'));

DROP TYPE "Category";

COMMIT;
