-- Cuestionarios flexibles: cantidad dinámica de preguntas y entre 2 y 4 opciones.
-- Migración no destructiva: conserva preguntas, respuestas e intentos existentes.
alter table public.course_quiz_questions
  drop constraint if exists course_quiz_questions_position_check;
alter table public.course_quiz_questions
  add constraint course_quiz_questions_position_check check (position >= 1);

alter table public.course_quiz_questions
  drop constraint if exists course_quiz_questions_choices_check;
alter table public.course_quiz_questions
  add constraint course_quiz_questions_choices_check check (
    jsonb_typeof(choices) = 'array'
    and jsonb_array_length(choices) between 2 and 4
  );

alter table public.quiz_attempts
  drop constraint if exists quiz_attempts_score_check;
alter table public.quiz_attempts
  add constraint quiz_attempts_score_check check (score >= 0);

alter table public.student_module_progress
  drop constraint if exists student_module_progress_best_score_check;
alter table public.student_module_progress
  add constraint student_module_progress_best_score_check check (best_score >= 0);
