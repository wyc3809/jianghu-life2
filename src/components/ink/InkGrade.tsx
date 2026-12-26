import { GRADE_LABEL, type Grade } from '@data/redesign/grades';

/** 四級品階小印（銀金玉鑽）：純文字＋CSS，唔用圖 */
export function InkGrade({ grade, className = '' }: { grade: Grade; className?: string }) {
  return <span className={`ink-grade ink-grade--${grade} ${className}`} aria-label={`${GRADE_LABEL[grade]}品`}>{GRADE_LABEL[grade]}</span>;
}

/** 名字顏色 class */
export const gradeTextClass = (grade: Grade) => `ink-grade-text--${grade}`;
