/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { addDaysToIso, formatIsoDate } from './data/lunarCalendar';
import { getTaskById } from './data/tasks';
import { evaluateDateRange } from './engine/scoring';
import { AppTab, Header } from './components/Header';
import { DateFinderView } from './components/DateFinderView';
import { MonthlyCalendarView } from './components/MonthlyCalendarView';
import { HourSelectorView } from './components/HourSelectorView';
import { ReferenceHandbookView } from './components/ReferenceHandbookView';

function getTodayIso(): string {
  const now = new Date();
  return formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export default function App() {
  const todayIso = useMemo(() => getTodayIso(), []);
  const [activeTab, setActiveTab] = useState<AppTab>('finder');

  // Shared core selection state across Finder, Calendar, and Hour views
  const [taskId, setTaskId] = useState<number>(5); // Default: Vụ 5 Động Đất Ban Nền
  const [startDate, setStartDate] = useState<string>(todayIso);
  const [endDate, setEndDate] = useState<string>(() => addDaysToIso(todayIso, 29));
  const [birthYear, setBirthYear] = useState<number | null>(1988);
  const [giaThuMode, setGiaThuMode] = useState<boolean>(false);
  const [wifeBirthYear, setWifeBirthYear] = useState<number | null>(1990);
  const [selectedIso, setSelectedIso] = useState<string | null>(todayIso);

  const selectedTask = useMemo(() => getTaskById(taskId), [taskId]);

  const evaluatedDays = useMemo(
    () =>
      evaluateDateRange(startDate, endDate, selectedTask, {
        birthYear,
        giaThuMode,
        wifeBirthYear,
      }),
    [startDate, endDate, selectedTask, birthYear, giaThuMode, wifeBirthYear]
  );

  const handleChangeDateRange = (newStart: string, newEnd: string) => {
    setStartDate(newStart);
    if (newEnd < newStart) {
      setEndDate(addDaysToIso(newStart, 29));
    } else {
      setEndDate(newEnd);
    }
    setSelectedIso(null);
  };

  const handleLoad1983Example = (agePreset: 'ky_dau' | 'nham_dan') => {
    setTaskId(5);
    setStartDate('1983-03-07');
    setEndDate('1983-04-05');
    setBirthYear(agePreset === 'ky_dau' ? 1969 : 1962); // 1969 = Kỷ Dậu, 1962 = Nhâm Dần
    setSelectedIso(agePreset === 'ky_dau' ? '1983-03-17' : '1983-03-17'); // Giáp Thìn (top day for both!)
    setActiveTab('finder');
  };

  const handleJumpToday = () => {
    setStartDate(todayIso);
    setEndDate(addDaysToIso(todayIso, 29));
    setSelectedIso(todayIso);
    setActiveTab('finder');
  };

  const handleOpenHoursTab = (isoDate: string) => {
    setSelectedIso(isoDate);
    setActiveTab('hours');
  };

  const handleSelectTaskFromHandbook = (id: number) => {
    setTaskId(id);
    setActiveTab('finder');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1C1917]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onJumpToday={handleJumpToday}
      />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeTab === 'finder' && (
          <DateFinderView
            selectedTask={selectedTask}
            onSelectTaskId={(id) => {
              setTaskId(id);
              setSelectedIso(null);
            }}
            startDate={startDate}
            endDate={endDate}
            onChangeDateRange={handleChangeDateRange}
            birthYear={birthYear}
            onChangeBirthYear={setBirthYear}
            giaThuMode={giaThuMode}
            onToggleGiaThuMode={setGiaThuMode}
            wifeBirthYear={wifeBirthYear}
            onChangeWifeBirthYear={setWifeBirthYear}
            evaluatedDays={evaluatedDays}
            selectedIso={selectedIso}
            onSelectIso={setSelectedIso}
            onLoad1983Example={handleLoad1983Example}
            onOpenHoursTab={handleOpenHoursTab}
            todayIso={todayIso}
          />
        )}

        {activeTab === 'calendar' && (
          <MonthlyCalendarView
            selectedTask={selectedTask}
            onSelectTaskId={setTaskId}
            birthYear={birthYear}
            giaThuMode={giaThuMode}
            wifeBirthYear={wifeBirthYear}
            initialIso={selectedIso ?? startDate}
            onOpenHoursTab={handleOpenHoursTab}
          />
        )}

        {activeTab === 'hours' && (
          <HourSelectorView
            selectedIso={selectedIso ?? todayIso}
            onChangeSelectedIso={setSelectedIso}
            birthYear={birthYear}
            onChangeBirthYear={setBirthYear}
          />
        )}

        {activeTab === 'handbook' && (
          <ReferenceHandbookView onSelectTaskAndJump={handleSelectTaskFromHandbook} />
        )}
      </main>

      <footer className="border-t border-[#E6E1D8] bg-[#FAF8F4]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#78716C]">
          <p>Trạch Nhật Lục — Hệ thống chấm điểm ngày giờ tốt căn bản theo Lịch Âm Dương Việt Nam (UTC+7).</p>
          <p>Dựa trên tiêu chí Chương 1 &amp; Chương 2 · 83 vụ việc · Nhị Thập Bát Tú · Thập Nhị Trực · Thần Sát.</p>
        </div>
      </footer>
    </div>
  );
}
