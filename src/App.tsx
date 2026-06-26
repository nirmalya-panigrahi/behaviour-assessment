/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { ALL_SJT_TESTS } from "./data/sjtScenarios";
import SJTDashboard from "./components/SJTDashboard";
import PacedMatrix from "./components/PacedMatrix";
import ForcedChoice from "./components/ForcedChoice";
import SVQAssessment from "./components/SVQAssessment";
import MercerAssessment from "./components/MercerAssessment";
import EQAssessment from "./components/EQAssessment";
import MSCEITAssessment from "./components/MSCEITAssessment";
import PECAssessment from "./components/PECAssessment";
import PPAAssessment from "./components/PPAAssessment";
import PXTAssessment from "./components/PXTAssessment";
import SACSAssessment from "./components/SACSAssessment";
import ReidReportAssessment from "./components/ReidReportAssessment";
import GiuntiSafetyAssessment from "./components/GiuntiSafetyAssessment";
import { SJTTest, TestResult } from "./types";

export default function App() {
  const [selectedTest, setSelectedTest] = useState<SJTTest | null>(null);
  const [activeResult, setActiveResult] = useState<TestResult | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");
    return saved ? saved === "dark" : true;
  });

  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  };

  const handleSelectTest = (test: SJTTest) => {
    setSelectedTest(test);
    setActiveResult(null); // Clear previous results when starting new test
  };

  const handleTestComplete = (result: TestResult) => {
    setActiveResult(result);
    setSelectedTest(null); // Return to dashboard view which will display results
  };

  const handleCancelTest = () => {
    setSelectedTest(null);
  };

  const handleClearActiveResult = () => {
    setActiveResult(null);
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} selection:bg-indigo-500/30 selection:text-indigo-200`}>
      {selectedTest ? (
        selectedTest.id === "bva-attitudes-behave" ? (
          <ForcedChoice
            allocationMode="kanban_card_sort"
            onComplete={handleTestComplete}
            onCancel={handleCancelTest}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        ) : selectedTest.id === "svq-attitudes-behave" ? (
          <SVQAssessment
            onComplete={handleTestComplete}
            onCancel={handleCancelTest}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        ) : selectedTest.id === "mercer-attitudes-behave" ? (
          <MercerAssessment
            onComplete={handleTestComplete}
            onCancel={handleCancelTest}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        ) : selectedTest.id === "eq-attitudes-behave" ? (
          <EQAssessment
            onComplete={handleTestComplete}
            onCancel={handleCancelTest}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        ) : selectedTest.id === "msceit-attitudes-behave" ? (
          <MSCEITAssessment
            onComplete={handleTestComplete}
            onCancel={handleCancelTest}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        ) : selectedTest.id === "pec-attitudes-behave" ? (
          <PECAssessment
            onComplete={handleTestComplete}
            onCancel={handleCancelTest}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        ) : selectedTest.id === "ppa-attitudes-behave" ? (
          <PPAAssessment
            onComplete={handleTestComplete}
            onCancel={handleCancelTest}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        ) : selectedTest.id === "pxt-attitudes-behave" ? (
          <PXTAssessment
            onComplete={handleTestComplete}
            onCancel={handleCancelTest}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        ) : selectedTest.id === "sacs-cwb-attitudes-behave" ? (
          <SACSAssessment
            onComplete={handleTestComplete}
            onCancel={handleCancelTest}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        ) : selectedTest.id === "reid-report-attitudes-behave" ? (
          <ReidReportAssessment
            onComplete={handleTestComplete}
            onCancel={handleCancelTest}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        ) : selectedTest.id === "giunti-safety-test" ? (
          <GiuntiSafetyAssessment
            onComplete={handleTestComplete}
            onCancel={handleCancelTest}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        ) : (
          <PacedMatrix
            test={selectedTest}
            layoutVariant="split_pane"
            onComplete={handleTestComplete}
            onCancel={handleCancelTest}
            isDarkMode={isDarkMode}
            toggleTheme={toggleTheme}
          />
        )
      ) : (
        <SJTDashboard
          tests={ALL_SJT_TESTS}
          onSelectTest={handleSelectTest}
          activeResult={activeResult}
          onClearActiveResult={handleClearActiveResult}
          isDarkMode={isDarkMode}
          toggleTheme={toggleTheme}
        />
      )}
    </div>
  );
}
