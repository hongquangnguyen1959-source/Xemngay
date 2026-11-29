import { useMemo, useState } from 'react';
import { ArrowUpDown, BookOpen, Calendar, RotateCcw } from 'lucide-react';
import { getYearCanChi } from '../data/canChi';
import { addDaysToIso, formatViDate } from '../data/lunarCalendar';
import { DETAILED_TASKS, TaskDefinition, TaskGroup } from '../data/tasks';
import { EvaluatedDay } from '../engine/scoring';
import { DayDetailPanel } from './DayDetailPanel';

interface DateFinderViewProps {
  selectedTask: TaskDefinition;
  onSelectTaskId: (id: number) => void;
  startDate: string;
  endDate: string;
  onChangeDateRange: (start: string, end: string) => void;
  birthYear: number | null;
  onChangeBirthYear: (year: number | null) => void;
  giaThuMode: boolean;
  onToggleGiaThuMode: (val: boolean) => void;
  wifeBirthYear: number | null;
  onChangeWifeBirthYear: (year: number | null) => void;
  evaluatedDays: EvaluatedDay[];
  selectedIso: string | null;
  onSelectIso: (iso: string) => void;
  onLoad1983Example: (agePreset: 'ky_dau' | 'nham_dan') => void;
  onOpenHoursTab: (isoDate: string) => void;
  todayIso: string;
}

const TASK_GROUPS: TaskGroup[] = [
  'Xây dựng & Động thổ',
  'Nhà cửa & Kho lẫm',
  'Nhà bếp & Tế lễ',
  'An sàng & Gia đạo',
];

function formatDelta(n: number): string {
  if (n > 0) return `+${n}`;
  return `${n}`;
}

export function DateFinderView({
  selectedTask,
  onSelectTaskId,
  startDate,
  endDate,
  onChangeDateRange,
  birthYear,
  onChangeBirthYear,
  giaThuMode,
  onToggleGiaThuMode,
  wifeBirthYear,
  onChangeWifeBirthYear,
  evaluatedDays,
  selectedIso,
  onSelectIso,
  onLoad1983Example,
  onOpenHoursTab,
  todayIso,
}: DateFinderViewProps) {
  const [filterMode, setFilterMode] = useState<'base_only' | 'all_days'>('base_only');
  const [sortBy, setSortBy] = useState<'score' | 'date'>('score');

  const userAgeCanChi = useMemo(
    () => (birthYear !== null && birthYear >= 1900 && birthYear <= 2100 ? getYearCanChi(birthYear) : null),
    [birthYear]
  );

  const wifeAgeCanChi = useMemo(
    () =>
      wifeBirthYear !== null && wifeBirthYear >= 1900 && wifeBirthYear <= 2100
        ? getYearCanChi(wifeBirthYear)
        : null,
    [wifeBirthYear]
  );

  const baseDays = useMemo(
    () => evaluatedDays.filter((d) => d.isBaseDay && !d.isForbidden),
    [evaluatedDays]
  );

  const forbiddenInRange = useMemo(
    () => evaluatedDays.filter((d) => d.isForbidden),
    [evaluatedDays]
  );

  const displayedRows = useMemo(() => {
    const list =
      filterMode === 'base_only'
        ? evaluatedDays.filter((d) => d.isBaseDay)
        : evaluatedDays;

    return [...list].sort((a, b) => {
      if (sortBy === 'date') return a.day.jdn - b.day.jdn;
      // Forbidden always last when sorting by score
      if (a.isForbidden !== b.isForbidden) return a.isForbidden ? 1 : -1;
      if (b.finalScore !== a.finalScore) return b.finalScore - a.finalScore;
      if (b.tempScore !== a.tempScore) return b.tempScore - a.tempScore;
      return a.day.jdn - b.day.jdn;
    });
  }, [evaluatedDays, filterMode, sortBy]);

  const topDay = useMemo(() => {
    if (baseDays.length === 0) return null;
    return [...baseDays].sort((a, b) => {
      if (b.finalScore !== a.finalScore) return b.finalScore - a.finalScore;
      return a.day.jdn - b.day.jdn;
    })[0];
  }, [baseDays]);

  const activeDay = useMemo(() => {
    if (selectedIso) {
      const found = evaluatedDays.find((d) => d.day.isoDate === selectedIso);
      if (found) return found;
    }
    return displayedRows[0] ?? evaluatedDays[0] ?? null;
  }, [selectedIso, evaluatedDays, displayedRows]);

  const is1983ExampleActive =
    selectedTask.id === 5 && startDate === '1983-03-07' && endDate === '1983-04-05';

  return (
    <div className="space-y-8">
      {/* Editorial Intro + Quick Verification Bar */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E6E1D8] pb-6">
        <div className="max-w-2xl">
          <p className="text-xs text-[#78716C]">
            Phép chọn ngày giờ tốt căn bản · Chương 1 &amp; Chương 2
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1.5 leading-tight">
            Chấm điểm ngày tốt theo vụ việc &amp; tuổi gia chủ
          </h1>
          <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
            Lấy ngày tốt căn bản (5 điểm) làm gốc, gia giảm theo Nhị Thập Bát Tú, 12 Trực, Thần Sát
            theo tiết khí, so đối Can Chi – Nạp Âm với tuổi và xếp hạng 6 giờ Hoàng Đạo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onLoad1983Example('ky_dau')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#D6CFC3] rounded-md hover:bg-[#F2EEE7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#9F2B2B]" aria-hidden="true" />
            Thử ví dụ 1983 (Kỷ Dậu)
          </button>
          <button
            type="button"
            onClick={() => onLoad1983Example('nham_dan')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#D6CFC3] rounded-md hover:bg-[#F2EEE7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Thử ví dụ 1983 (Nhâm Dần)
          </button>
        </div>
      </section>

      {/* Parameter Control Panel (Single flat surface, no card-in-card) */}
      <section
        aria-label="Thiết lập tiêu chí xem ngày"
        className="bg-white border border-[#E6E1D8] rounded-lg p-5 sm:p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Task Selector */}
          <div className="md:col-span-5">
            <label
              htmlFor="task-select"
              className="block text-xs font-semibold text-[#44403C] mb-1.5"
            >
              1. Chọn vụ việc định làm
            </label>
            <select
              id="task-select"
              value={selectedTask.id}
              onChange={(e) => onSelectTaskId(Number(e.target.value))}
              className="w-full h-11 px-3 text-sm bg-[#FAF8F4] border border-[#D6CFC3] rounded-md text-[#1C1917] focus:outline-none focus:border-[#9F2B2B]"
            >
              {TASK_GROUPS.map((group) => (
                <optgroup key={group} label={group}>
                  {DETAILED_TASKS.filter((t) => t.group === group).map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <p className="text-xs text-[#78716C] mt-1.5 line-clamp-2">{selectedTask.description}</p>
          </div>

          {/* Date Range */}
          <div className="md:col-span-4">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="start-date"
                className="text-xs font-semibold text-[#44403C]"
              >
                2. Khoảng thời gian dự kiến
              </label>
              <div className="flex items-center gap-2 text-xs text-[#78716C]">
                <button
                  type="button"
                  onClick={() => onChangeDateRange(todayIso, addDaysToIso(todayIso, 29))}
                  className="hover:text-[#9F2B2B] transition-colors cursor-pointer"
                >
                  30 ngày
                </button>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => onChangeDateRange(todayIso, addDaysToIso(todayIso, 59))}
                  className="hover:text-[#9F2B2B] transition-colors cursor-pointer"
                >
                  60 ngày
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                id="start-date"
                type="date"
                aria-label="Từ ngày"
                value={startDate}
                onChange={(e) => e.target.value && onChangeDateRange(e.target.value, endDate)}
                className="h-11 px-3 text-sm font-mono tabular-nums bg-[#FAF8F4] border border-[#D6CFC3] rounded-md text-[#1C1917] focus:outline-none focus:border-[#9F2B2B]"
              />
              <input
                id="end-date"
                type="date"
                aria-label="Đến ngày"
                value={endDate}
                onChange={(e) => e.target.value && onChangeDateRange(startDate, e.target.value)}
                className="h-11 px-3 text-sm font-mono tabular-nums bg-[#FAF8F4] border border-[#D6CFC3] rounded-md text-[#1C1917] focus:outline-none focus:border-[#9F2B2B]"
              />
            </div>
            <p className="text-xs text-[#78716C] mt-1.5 font-mono tabular-nums">
              Đang xét {evaluatedDays.length} ngày ({formatViDate(startDate)} – {formatViDate(endDate)})
            </p>
          </div>

          {/* Birth Year */}
          <div className="md:col-span-3">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="birth-year"
                className="text-xs font-semibold text-[#44403C]"
              >
                3. Năm sinh gia chủ
              </label>
              {birthYear !== null && (
                <button
                  type="button"
                  onClick={() => onChangeBirthYear(null)}
                  className="text-xs text-[#78716C] hover:text-[#9F2B2B] cursor-pointer"
                >
                  Bỏ qua tuổi
                </button>
              )}
            </div>
            <input
              id="birth-year"
              type="number"
              min={1920}
              max={2040}
              placeholder="VD: 1969, 1988..."
              value={birthYear ?? ''}
              onChange={(e) => {
                const raw = e.target.value.trim();
                if (!raw) {
                  onChangeBirthYear(null);
                } else {
                  const num = Number(raw);
                  if (!Number.isNaN(num)) onChangeBirthYear(num);
                }
              }}
              className="w-full h-11 px-3 text-sm font-mono tabular-nums bg-[#FAF8F4] border border-[#D6CFC3] rounded-md text-[#1C1917] focus:outline-none focus:border-[#9F2B2B]"
            />
            <p className="text-xs text-[#57534E] mt-1.5">
              {userAgeCanChi
                ? `Tuổi ${userAgeCanChi.full} · ${userAgeCanChi.napAm.name} (${userAgeCanChi.napAm.hanh})`
                : 'Chưa nhập năm sinh (chỉ chấm điểm tạm chọn)'}
            </p>
          </div>
        </div>

        {/* Special Vụ 20 Giá Thú An Sàng option */}
        {selectedTask.id === 20 && (
          <div className="mt-5 pt-4 border-t border-[#ECE7DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2.5 text-sm text-[#1C1917] cursor-pointer">
              <input
                type="checkbox"
                checked={giaThuMode}
                onChange={(e) => onToggleGiaThuMode(e.target.checked)}
                className="w-4 h-4 accent-[#9F2B2B] rounded"
              />
              <span className="font-medium">
                Chế độ chuyên sâu: Giá Thú An Sàng (luận Dụng Thần tuổi chồng &amp; vợ)
              </span>
            </label>

            {giaThuMode && (
              <div className="flex items-center gap-3">
                <label htmlFor="wife-year" className="text-xs font-medium text-[#44403C] whitespace-nowrap">
                  Năm sinh nữ mệnh:
                </label>
                <input
                  id="wife-year"
                  type="number"
                  min={1920}
                  max={2040}
                  value={wifeBirthYear ?? ''}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    onChangeWifeBirthYear(e.target.value && !Number.isNaN(num) ? num : null);
                  }}
                  className="w-28 h-9 px-2.5 text-sm font-mono tabular-nums bg-[#FAF8F4] border border-[#D6CFC3] rounded-md text-[#1C1917] focus:outline-none focus:border-[#9F2B2B]"
                />
                {wifeAgeCanChi && (
                  <span className="text-xs text-[#57534E] whitespace-nowrap">
                    {wifeAgeCanChi.full} ({wifeAgeCanChi.napAm.hanh})
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Task specific classical notes */}
        {selectedTask.notes.length > 0 && (
          <div className="mt-4 pt-3.5 border-t border-[#F2EEE7] text-xs text-[#57534E] flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-semibold text-[#1C1917]">Lưu ý {selectedTask.shortName}:</span>
            {selectedTask.notes.map((note, idx) => (
              <span key={idx}>{note}</span>
            ))}
          </div>
        )}
      </section>

      {/* Active 1983 Worked Example Context Note */}
      {is1983ExampleActive && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-[#F2EEE7] border border-[#E6E1D8] rounded-md text-xs text-[#44403C]">
          <p>
            Đang đối chiếu <span className="font-semibold text-[#1C1917]">Thí dụ Chương 1</span>: Vụ
            5 Động Đất Ban Nền · Tiết Kinh Trập &amp; Xuân Phân năm Quý Hợi (07/03/1983 – 05/04/1983,
            Âm lịch 23/1 – 22/2) · 7 ngày tốt căn bản (Bính Thân tạm 8đ, Giáp Thìn tạm 7đ → với Kỷ
            Dậu Giáp Thìn đạt 10đ, Bính Thân 9đ; với Nhâm Dần Giáp Thìn 6đ, Bính Thân 5đ).
          </p>
          <button
            type="button"
            onClick={() => onChangeDateRange(todayIso, addDaysToIso(todayIso, 29))}
            className="inline-flex items-center gap-1.5 text-[#9F2B2B] font-medium hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Về ngày hiện tại
          </button>
        </div>
      )}

      {/* 4-column Key Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#E6E1D8] divide-y lg:divide-y-0 lg:divide-x divide-[#E6E1D8] bg-[#FAF8F4]">
        <div className="py-4 px-4 sm:px-5">
          <p className="text-xs text-[#78716C]">Ngày tốt căn bản</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-[#1C1917] mt-1">
            {baseDays.length}
            <span className="text-xs font-sans font-normal text-[#78716C] ml-1.5">
              / {evaluatedDays.length} ngày
            </span>
          </p>
        </div>

        <div className="py-4 px-4 sm:px-5">
          <p className="text-xs text-[#78716C]">Ngày điểm cao nhất</p>
          {topDay ? (
            <div className="mt-1">
              <p className="font-serif text-lg font-semibold text-[#1F5E45]">
                {topDay.day.dayCanChi.full}{' '}
                <span className="font-mono tabular-nums text-base">({topDay.finalScore}đ)</span>
              </p>
              <p className="text-xs font-mono tabular-nums text-[#78716C]">
                {formatViDate(topDay.day.isoDate)} · ÂL {topDay.day.lunar.day}/{topDay.day.lunar.month}
              </p>
            </div>
          ) : (
            <p className="text-sm text-[#78716C] mt-1.5">Chưa gặp ngày căn bản</p>
          )}
        </div>

        <div className="py-4 px-4 sm:px-5">
          <p className="text-xs text-[#78716C]">Tiêu chí vụ việc</p>
          <p className="text-sm font-medium text-[#1C1917] mt-1.5 truncate">
            {selectedTask.goodTrucs.length > 0
              ? `Hạp Trực: ${selectedTask.goodTrucs.slice(0, 4).join(', ')}`
              : 'Theo ngày căn bản'}
          </p>
          <p className="text-xs text-[#78716C] mt-0.5 truncate">
            {selectedTask.goodSpirits.length > 0
              ? `${selectedTask.goodSpirits.length} Kiết Thần · ${selectedTask.badSpirits.length} Hung Sát`
              : 'Chấm điểm Sao & Trực'}
          </p>
        </div>

        <div className="py-4 px-4 sm:px-5">
          <p className="text-xs text-[#78716C]">Ngày phạm Đại Kỵ</p>
          <p
            className={`font-mono tabular-nums text-2xl font-semibold mt-1 ${
              forbiddenInRange.length > 0 ? 'text-[#B91C1C]' : 'text-[#1C1917]'
            }`}
          >
            {forbiddenInRange.length}
            <span className="text-xs font-sans font-normal text-[#78716C] ml-1.5">
              ngày cần tránh
            </span>
          </p>
        </div>
      </section>

      {/* Main Two-Column Asymmetric Split: Ranked Table (left) + Live Detail Ledger (right) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Ranked Auspicious Days Table */}
        <div className="lg:col-span-7 xl:col-span-8 bg-white border border-[#E6E1D8] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#ECE7DF] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
                Bảng xếp hạng ngày tốt
              </h2>
              <p className="text-xs text-[#78716C] mt-0.5">
                Chọn một dòng để xem phiếu cộng trừ điểm chi tiết và 6 giờ Hoàng Đạo
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Segmented Filter Control */}
              <div className="flex items-center p-0.5 bg-[#F2EEE7] rounded-md">
                <button
                  type="button"
                  onClick={() => setFilterMode('base_only')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterMode === 'base_only'
                      ? 'bg-white text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Ngày căn bản ({evaluatedDays.filter((d) => d.isBaseDay).length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('all_days')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterMode === 'all_days'
                      ? 'bg-white text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Tất cả ({evaluatedDays.length})
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSortBy(sortBy === 'score' ? 'date' : 'score')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#44403C] bg-[#FAF8F4] border border-[#E6E1D8] rounded-md hover:bg-[#F2EEE7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                {sortBy === 'score' ? 'Theo điểm' : 'Theo ngày'}
              </button>
            </div>
          </div>

          {displayedRows.length === 0 ? (
            <div className="p-10 text-center">
              <Calendar className="w-8 h-8 text-[#A8A29E] mx-auto mb-2.5" aria-hidden="true" />
              <p className="text-sm font-medium text-[#1C1917]">
                Không tìm thấy ngày tốt căn bản nào trong khoảng thời gian này
              </p>
              <p className="text-xs text-[#78716C] mt-1">
                Hãy mở rộng khoảng thời gian (ví dụ 60 ngày) hoặc chuyển sang chế độ xem tất cả các
                ngày.
              </p>
              <button
                type="button"
                onClick={() => onChangeDateRange(startDate, addDaysToIso(startDate, 59))}
                className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#9F2B2B] rounded-md hover:bg-[#822121] cursor-pointer"
              >
                Mở rộng 60 ngày
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF8F4] border-b border-[#ECE7DF] text-xs font-medium text-[#57534E]">
                    <th className="py-3 pl-5 pr-3 whitespace-nowrap">Ngày Dương / Âm</th>
                    <th className="py-3 px-3 whitespace-nowrap">Can Chi &amp; Sao – Trực</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">Tạm chọn</th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">So tuổi</th>
                    <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Tổng điểm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EEE7] text-sm">
                  {displayedRows.map((row) => {
                    const isSelected = activeDay?.day.isoDate === row.day.isoDate;
                    const ageDelta = row.ageComparison?.netDelta ?? 0;

                    return (
                      <tr
                        key={row.day.isoDate}
                        onClick={() => onSelectIso(row.day.isoDate)}
                        className={`transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#9F2B2B]/[0.06]'
                            : 'hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <td className="py-3.5 pl-5 pr-3 align-top whitespace-nowrap">
                          <div className="font-mono tabular-nums font-medium text-[#1C1917]">
                            {formatViDate(row.day.isoDate)}
                          </div>
                          <div className="text-xs text-[#78716C] mt-0.5">
                            {row.day.weekday} · ÂL {row.day.lunar.day}/{row.day.lunar.month}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 align-top">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-[#1C1917]">
                              {row.day.dayCanChi.full}
                            </span>
                            <span className="text-xs text-[#78716C]">
                              {row.day.dayCanChi.napAm.hanh} · Sao {row.mansion.name} · Trực{' '}
                              {row.day.truc}
                            </span>
                          </div>
                          <div className="text-xs text-[#57534E] mt-1">
                            {row.isForbidden ? (
                              <span className="text-[#B91C1C] font-medium">
                                Đại Kỵ: {row.forbiddenReasons[0]}
                              </span>
                            ) : (
                              <>
                                {row.matchedGoodSpirits.length > 0 && (
                                  <span className="text-[#1F5E45]">
                                    +{row.matchedGoodSpirits.join(', ')}
                                  </span>
                                )}
                                {row.matchedGoodSpirits.length > 0 &&
                                  row.matchedBadSpirits.length > 0 && (
                                    <span className="mx-1.5 text-[#A8A29E]">·</span>
                                  )}
                                {row.matchedBadSpirits.length > 0 && (
                                  <span className="text-[#B91C1C]">
                                    -{row.matchedBadSpirits.join(', ')}
                                  </span>
                                )}
                                {row.matchedGoodSpirits.length === 0 &&
                                  row.matchedBadSpirits.length === 0 && (
                                    <span className="text-[#78716C]">
                                      Tiết {row.day.tietKhi.name}
                                    </span>
                                  )}
                              </>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 align-top text-right font-mono tabular-nums text-[#57534E] whitespace-nowrap">
                          {row.tempScore}
                        </td>

                        <td
                          className={`py-3.5 px-3 align-top text-right font-mono tabular-nums whitespace-nowrap ${
                            ageDelta > 0
                              ? 'text-[#1F5E45]'
                              : ageDelta < 0
                              ? 'text-[#B91C1C]'
                              : 'text-[#78716C]'
                          }`}
                        >
                          {row.ageComparison ? formatDelta(ageDelta) : '—'}
                        </td>

                        <td className="py-3.5 pl-3 pr-5 align-top text-right whitespace-nowrap">
                          <div className="font-mono tabular-nums text-base font-semibold text-[#1C1917]">
                            {row.finalScore}
                          </div>
                          <div
                            className={`text-xs font-medium ${
                              row.verdict === 'Thượng Cát' || row.verdict === 'Tốt'
                                ? 'text-[#1F5E45]'
                                : row.verdict === 'Khá'
                                ? 'text-[#9A5B13]'
                                : row.verdict === 'Đại Kỵ' || row.verdict === 'Không Nên'
                                ? 'text-[#B91C1C]'
                                : 'text-[#78716C]'
                            }`}
                          >
                            {row.verdict}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Detailed Scoring Breakdown & 6 Hoang Dao Hours */}
        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
          {activeDay ? (
            <DayDetailPanel
              evaluated={activeDay}
              birthYear={birthYear}
              onOpenHoursTab={onOpenHoursTab}
            />
          ) : (
            <div className="bg-white border border-[#E6E1D8] rounded-lg p-6 text-sm text-[#78716C]">
              Chọn một ngày trong bảng để xem chi tiết điểm số và giờ Hoàng Đạo.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
