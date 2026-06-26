import { describe, it, expect } from "vitest";
import { ALL_SJT_TESTS, CUSTOM_SJT_TEST } from "../data/sjtScenarios";
import { BVA_VALUES_DICTIONARY } from "../data/bvaValues";
import { EQ_DIMENSIONS, EQ_STATEMENTS } from "../data/eqData";
import { MSCEIT_SCENARIOS } from "../data/msceitData";
import { PEC_DIMENSIONS, PEC_STATEMENTS } from "../data/pecData";
import { PPA_DIMENSIONS, PPA_QUARTETS } from "../data/ppaData";
import { PXT_DIMENSIONS, PXT_ITEMS } from "../data/pxtData";
import { CWB_DIMENSIONS, CWB_STATEMENTS } from "../data/cwbData";
import { REID_DIMENSIONS, REID_STATEMENTS } from "../data/reidData";

describe("SJT Assessment Suite Rules & Integrities", () => {
  it("should have valid tests loaded in the catalog", () => {
    expect(ALL_SJT_TESTS.length).toBeGreaterThan(0);
  });

  it("should conform to scenario structure rules for standard tests", () => {
    ALL_SJT_TESTS.forEach(test => {
      expect(test.id).toBeDefined();
      expect(test.title).toBeDefined();
      expect(test.description).toBeDefined();

      // BVA, SVQ, Mercer, EQ-i, MSCEIT, PEC, PPA, PXT, and CWB use dynamic structures instead of standard scenarios
      if (
        test.id === "bva-attitudes-behave" || 
        test.id === "svq-attitudes-behave" || 
        test.id === "mercer-attitudes-behave" || 
        test.id === "eq-attitudes-behave" ||
        test.id === "msceit-attitudes-behave" ||
        test.id === "pec-attitudes-behave" ||
        test.id === "ppa-attitudes-behave" ||
        test.id === "pxt-attitudes-behave" ||
        test.id === "sacs-cwb-attitudes-behave" ||
        test.id === "reid-report-attitudes-behave" ||
        test.id === "giunti-safety-test"
      ) {
        expect(test.scenarios.length).toBe(0);
        return;
      }

      expect(test.scenarios.length).toBeGreaterThan(0);

      test.scenarios.forEach(sc => {
        expect(sc.id).toBeDefined();
        expect(sc.title).toBeDefined();
        expect(sc.channel).toContain("#");
        expect(sc.options.length).toBe(4); // Exactly 4 actionable options

        // Check each option
        sc.options.forEach(opt => {
          expect(opt.id).toBeDefined();
          expect(opt.text.length).toBeGreaterThan(15); // Clear, descriptive actionable statements
          expect(opt.score).toBeGreaterThanOrEqual(1);
          expect(opt.score).toBeLessThanOrEqual(10); // Standard 1 to 10 scale
          expect(opt.feedback.length).toBeGreaterThan(20); // Detailed coaching feedback
          expect(opt.trait).toBeDefined();
        });
      });
    });
  });

  it("should verify custom attitudes/behave test content specifically", () => {
    expect(CUSTOM_SJT_TEST.id).toBe("sjt-attitudes-behave");
    expect(CUSTOM_SJT_TEST.scenarios.length).toBe(6); // 2 interpersonal disputes, 2 budget shortages, 2 compliance
    
    const categories = CUSTOM_SJT_TEST.scenarios.map(s => s.category);
    expect(categories).toContain("Inter-personal Dispute");
    expect(categories).toContain("Budget Shortage");
    expect(categories).toContain("Ethical Compliance");
  });

  it("should verify Barrett Values Assessment (BVA) dictionary constraints", () => {
    // 1. Should have exactly 100 values
    expect(BVA_VALUES_DICTIONARY.length).toBe(100);

    // 2. Every single item should have valid fields and a 4-word explanatory tag
    BVA_VALUES_DICTIONARY.forEach(item => {
      expect(item.id).toBeDefined();
      expect(item.word).toBeDefined();
      expect(item.definition).toBeDefined();
      expect(item.category).toBeDefined();

      // Check word count of explanation tag is exactly 4 words
      const words = item.definition.trim().split(/\s+/);
      expect(words.length).toBe(4);
    });
  });

  it("should verify EQ-i 2.0 Emotional Intelligence dimension and statement structure", () => {
    // 1. Should have 3 core dimensions
    expect(EQ_DIMENSIONS.length).toBe(3);
    const dimIds = EQ_DIMENSIONS.map(d => d.id);
    expect(dimIds).toContain("empathy");
    expect(dimIds).toContain("stress_tolerance");
    expect(dimIds).toContain("emotional_awareness");

    // 2. Should have exactly 15 statements
    expect(EQ_STATEMENTS.length).toBe(15);

    // 3. Every statement should belong to a valid dimension and have proper structure
    EQ_STATEMENTS.forEach(stmt => {
      expect(stmt.id).toBeDefined();
      expect(stmt.text.length).toBeGreaterThan(15);
      expect(dimIds).toContain(stmt.dimension);
    });

    // 4. Each dimension should have exactly 5 statements for balanced scoring
    const empathyCount = EQ_STATEMENTS.filter(s => s.dimension === "empathy").length;
    const stressCount = EQ_STATEMENTS.filter(s => s.dimension === "stress_tolerance").length;
    const selfAwareCount = EQ_STATEMENTS.filter(s => s.dimension === "emotional_awareness").length;

    expect(empathyCount).toBe(5);
    expect(stressCount).toBe(5);
    expect(selfAwareCount).toBe(5);
  });

  it("should verify MSCEIT (EQ Ability) test scenarios and consensus structure", () => {
    // 1. Should have exactly 4 scenarios
    expect(MSCEIT_SCENARIOS.length).toBe(4);

    // 2. Each scenario should have exactly 4 options with expert scores between 1 and 5
    MSCEIT_SCENARIOS.forEach(sc => {
      expect(sc.id).toBeDefined();
      expect(sc.title).toBeDefined();
      expect(sc.vignette.length).toBeGreaterThan(15);
      expect(sc.options.length).toBe(4);

      sc.options.forEach(opt => {
        expect(opt.id).toBeDefined();
        expect(opt.text.length).toBeGreaterThan(15);
        expect(opt.expertScore).toBeGreaterThanOrEqual(1);
        expect(opt.expertScore).toBeLessThanOrEqual(5);
        expect(opt.feedback.length).toBeGreaterThan(15);
      });
    });
  });

  it("should verify Profile of Emotion (PEC) assessment dimension and statement structure", () => {
    // 1. Should have exactly 2 core dimensions
    expect(PEC_DIMENSIONS.length).toBe(2);
    const dimIds = PEC_DIMENSIONS.map(d => d.id);
    expect(dimIds).toContain("intrapersonal_regulation");
    expect(dimIds).toContain("interpersonal_empathy");

    // 2. Should have exactly 8 statements
    expect(PEC_STATEMENTS.length).toBe(8);

    // 3. Every statement should belong to a valid dimension and have proper structure
    PEC_STATEMENTS.forEach(stmt => {
      expect(stmt.id).toBeDefined();
      expect(stmt.text.length).toBeGreaterThan(15);
      expect(dimIds).toContain(stmt.dimension);
    });

    // 4. Each dimension should have exactly 4 statements for balanced scoring
    const intraCount = PEC_STATEMENTS.filter(s => s.dimension === "intrapersonal_regulation").length;
    const interCount = PEC_STATEMENTS.filter(s => s.dimension === "interpersonal_empathy").length;

    expect(intraCount).toBe(4);
    expect(interCount).toBe(4);
  });

  it("should verify Thomas International PPA assessment dimension and quartet structure", () => {
    // 1. Should have exactly 4 DISC dimensions
    expect(PPA_DIMENSIONS.length).toBe(4);
    const dimIds = PPA_DIMENSIONS.map(d => d.id);
    expect(dimIds).toContain("D");
    expect(dimIds).toContain("I");
    expect(dimIds).toContain("S");
    expect(dimIds).toContain("C");

    // 2. Should have exactly 24 statement quartets
    expect(PPA_QUARTETS.length).toBe(24);

    // 3. Every quartet should have exactly 4 adjectives representing the four DISC dimensions
    PPA_QUARTETS.forEach(quartet => {
      expect(quartet.id).toBeDefined();
      expect(quartet.adjectives.length).toBe(4);

      const quartetDims = quartet.adjectives.map(a => a.dimension);
      expect(quartetDims).toContain("D");
      expect(quartetDims).toContain("I");
      expect(quartetDims).toContain("S");
      expect(quartetDims).toContain("C");

      quartet.adjectives.forEach(adj => {
        expect(typeof adj.word).toBe("string");
        expect(adj.word.length).toBeGreaterThan(0);
      });
    });
  });

  it("should verify Profiles International PXT assessment dimension and item structure", () => {
    // 1. Should have exactly 4 behavioral dimensions
    expect(PXT_DIMENSIONS.length).toBe(4);
    const dimIds = PXT_DIMENSIONS.map(d => d.id);
    expect(dimIds).toContain("assertiveness");
    expect(dimIds).toContain("sociability");
    expect(dimIds).toContain("pace");
    expect(dimIds).toContain("conformity");

    // 2. Should have exactly 12 hybrid items in total
    expect(PXT_ITEMS.length).toBe(12);

    // 3. Every item should alternate between behavioral and aptitude questions
    PXT_ITEMS.forEach((item, index) => {
      if (index % 2 === 0) {
        expect(item.type).toBe("behavioral");
        expect(item.dimension).toBeDefined();
        expect(dimIds).toContain(item.dimension);
        expect(item.options).toBeUndefined();
      } else {
        expect(item.type).toBe("aptitude");
        expect(item.dimension).toBeUndefined();
        expect(item.options).toBeDefined();
        expect(item.options!.length).toBe(4);
        
        const correctCount = item.options!.filter(o => o.isCorrect).length;
        expect(correctCount).toBe(1);
        
        expect(item.timeLimit).toBeGreaterThan(0);
      }
    });
  });

  it("should verify SACS Behavior (CWB) assessment dimension and statement structure", () => {
    // 1. Should have exactly 3 core dimensions
    expect(CWB_DIMENSIONS.length).toBe(3);
    const dimIds = CWB_DIMENSIONS.map(d => d.id);
    expect(dimIds).toContain("absenteeism");
    expect(dimIds).toContain("safety");
    expect(dimIds).toContain("compliance");

    // 2. Should have exactly 12 statements
    expect(CWB_STATEMENTS.length).toBe(12);

    // 3. Every statement should belong to a valid dimension and have proper structure
    CWB_STATEMENTS.forEach(stmt => {
      expect(stmt.id).toBeDefined();
      expect(stmt.text.length).toBeGreaterThan(15);
      expect(dimIds).toContain(stmt.dimension);
    });

    // 4. Each dimension should have exactly 4 statements for balanced scoring
    const absCount = CWB_STATEMENTS.filter(s => s.dimension === "absenteeism").length;
    const safeCount = CWB_STATEMENTS.filter(s => s.dimension === "safety").length;
    const compCount = CWB_STATEMENTS.filter(s => s.dimension === "compliance").length;

    expect(absCount).toBe(4);
    expect(safeCount).toBe(4);
    expect(compCount).toBe(4);
  });

  it("should verify Reid Report Assessment dimension and statement structure", () => {
    // 1. Should have exactly 3 core dimensions
    expect(REID_DIMENSIONS.length).toBe(3);
    const dimIds = REID_DIMENSIONS.map(d => d.id);
    expect(dimIds).toContain("theft");
    expect(dimIds).toContain("compliance");
    expect(dimIds).toContain("honesty");

    // 2. Should have exactly 12 statements
    expect(REID_STATEMENTS.length).toBe(12);

    // 3. Every statement should belong to a valid dimension, have proper text length, and valid honestChoice values
    REID_STATEMENTS.forEach(stmt => {
      expect(stmt.id).toBeDefined();
      expect(stmt.text.length).toBeGreaterThan(15);
      expect(dimIds).toContain(stmt.dimension);
      expect(["Agree", "Disagree"]).toContain(stmt.honestChoice);
    });

    // 4. Each dimension should have exactly 4 statements for balanced scoring
    const theftCount = REID_STATEMENTS.filter(s => s.dimension === "theft").length;
    const complianceCount = REID_STATEMENTS.filter(s => s.dimension === "compliance").length;
    const honestyCount = REID_STATEMENTS.filter(s => s.dimension === "honesty").length;

    expect(theftCount).toBe(4);
    expect(complianceCount).toBe(4);
    expect(honestyCount).toBe(4);
  });

  it("should verify Giunti Safety Test registration and metadata properties", () => {
    const giuntiTest = ALL_SJT_TESTS.find(t => t.id === "giunti-safety-test");
    expect(giuntiTest).toBeDefined();
    expect(giuntiTest?.title).toBe("Giunti Safety Test Attitudes / Behave");
    expect(giuntiTest?.category).toBe("Attitudes / Behave");
    expect(giuntiTest?.scenarios.length).toBe(0);
    expect(giuntiTest?.estimatedTime).toBe("3 mins");
  });
});
