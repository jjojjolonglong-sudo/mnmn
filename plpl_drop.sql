-- 2026-12-05 사용자 요청: 플롯 앱(plpl) 테이블 완전 삭제 (prps 기획서에 합쳐져서 더 안 씀)
-- 작품 목록 wkwk_work는 다른 앱도 쓰므로 그대로 둠. 백업 없이 삭제(사용자 결정).
drop table if exists public.plpl_line, public.plpl_ep, public.plpl_group, public.plpl_stage;
