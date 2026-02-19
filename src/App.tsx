import React, { useState, useCallback } from 'react';
import { Header } from './components/Layout/Header';
import { Sidebar } from './components/Layout/Sidebar';
import { Footer } from './components/Layout/Footer';
import { Step1Params } from './components/Steps/Step1Params';
import { Step2Investments } from './components/Steps/Step2Investments';
import { Step3Costs } from './components/Steps/Step3Costs';
import { Step4Method1 } from './components/Steps/Step4Method1';
import { Step5Method2 } from './components/Steps/Step5Method2';
import { Step6Results } from './components/Steps/Step6Results';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useValidation } from './hooks/useValidation';
import { useCalculations } from './hooks/useCalculations';
import { exportToExcel } from './components/Export/ExcelExport';
import { exportToPDF } from './components/Export/PDFExport';
import { BaseParameters, InvestmentPlan, SelvkostInputs, FundInputs } from './types';
import './App.css';

const App: React.FC = () => {
  const {
    state,
    setState,
    resetState,
    scenarios,
    saveScenario,
    loadScenario,
    deleteScenario,
  } = useLocalStorage();

  const { getError, stepsValid, hasErrors } = useValidation(state);
  const results = useCalculations(state, hasErrors);
  const [currentStep, setCurrentStep] = useState(1);

  const updateBaseParams = useCallback(
    (baseParams: BaseParameters) => {
      setState((prev) => ({ ...prev, baseParams }));
    },
    [setState]
  );

  const updateInvestmentPlan = useCallback(
    (investmentPlan: InvestmentPlan) => {
      setState((prev) => ({ ...prev, investmentPlan }));
    },
    [setState]
  );

  const updateSelvkostInputs = useCallback(
    (selvkostInputs: SelvkostInputs) => {
      setState((prev) => ({ ...prev, selvkostInputs }));
    },
    [setState]
  );

  const updateFundInputs = useCallback(
    (fundInputs: FundInputs) => {
      setState((prev) => ({ ...prev, fundInputs }));
    },
    [setState]
  );

  const handleExportPDF = useCallback(() => {
    if (results) {
      const prevStep = currentStep;
      setCurrentStep(6);
      setTimeout(() => {
        exportToPDF(results).finally(() => {
          setCurrentStep(prevStep);
        });
      }, 500);
    }
  }, [results, currentStep]);

  const handleExportExcel = useCallback(() => {
    if (results) {
      exportToExcel(state, results);
    }
  }, [state, results]);

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1Params
            params={state.baseParams}
            onChange={updateBaseParams}
            getError={getError}
          />
        );
      case 2:
        return (
          <Step2Investments
            plan={state.investmentPlan}
            baseYear={state.baseParams.baseYear}
            onChange={updateInvestmentPlan}
            investmentSums={results?.investmentSums ?? null}
            getError={getError}
          />
        );
      case 3:
        return (
          <Step3Costs
            inputs={state.selvkostInputs}
            baseYear={state.baseParams.baseYear}
            onChange={updateSelvkostInputs}
            results={results}
          />
        );
      case 4:
        return (
          <Step4Method1
            baseYear={state.baseParams.baseYear}
            results={results}
          />
        );
      case 5:
        return (
          <Step5Method2
            fundInputs={state.fundInputs}
            baseYear={state.baseParams.baseYear}
            onChange={updateFundInputs}
            results={results}
            getError={getError}
          />
        );
      case 6:
        return <Step6Results results={results} />;
      default:
        return null;
    }
  };

  return (
    <div className="app">
      <Header />
      <div className="app-body">
        <Sidebar
          currentStep={currentStep}
          onStepChange={setCurrentStep}
          stepsValid={stepsValid}
        />
        <main className="main-content">{renderStep()}</main>
      </div>
      <Footer
        onExportPDF={handleExportPDF}
        onExportExcel={handleExportExcel}
        onReset={resetState}
        onSaveScenario={saveScenario}
        onLoadScenario={loadScenario}
        onDeleteScenario={deleteScenario}
        scenarios={scenarios}
      />
    </div>
  );
};

export default App;
