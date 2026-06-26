import { describe, it, expect } from "vitest";
import { BVA_VALUES_DICTIONARY } from "./data/bvaValues";
import { ALL_SJT_TESTS } from "./data/sjtScenarios";
import { SVQ_STATEMENTS, SVQ_DIMENSIONS } from "./data/svqData";
import { MERCER_PAIRS, MERCER_DIMENSIONS } from "./data/mercerData";
import { PEC_STATEMENTS, PEC_DIMENSIONS } from "./data/pecData";
import { PPA_QUARTETS, PPA_DIMENSIONS } from "./data/ppaData";
import { PXT_ITEMS, PXT_DIMENSIONS } from "./data/pxtData";

describe("Barrett Values (BVA) Dictionary Constraints", () => {
  it("should contain exactly 100 standalone professional core value words", () => {
    expect(BVA_VALUES_DICTIONARY.length).toBe(100);
  });

  it("should have valid schema for all items", () => {
    BVA_VALUES_DICTIONARY.forEach(item => {
      expect(item.id).toBeDefined();
      expect(item.word).toBeDefined();
      expect(item.definition).toBeDefined();
      expect(item.category).toBeDefined();
      
      expect(typeof item.id).toBe("string");
      expect(typeof item.word).toBe("string");
      expect(typeof item.definition).toBe("string");
      expect(typeof item.category).toBe("string");
    });
  });

  it("should ensure every value has a short, 4-word explanatory definition tag", () => {
    BVA_VALUES_DICTIONARY.forEach(item => {
      // Split by whitespace and filter out empty strings
      const wordCount = item.definition.trim().split(/\s+/).length;
      expect(wordCount).toBe(4);
    });
  });
});

describe("Schwartz Values (SVQ) Assessment Constraints", () => {
  it("should contain exactly 57 distinct motivational statements", () => {
    expect(SVQ_STATEMENTS.length).toBe(57);
  });

  it("should map each statement to a valid motivational dimension", () => {
    const dimensionIds = SVQ_DIMENSIONS.map(d => d.id);
    SVQ_STATEMENTS.forEach(stmt => {
      expect(stmt.id).toBeDefined();
      expect(stmt.text).toBeDefined();
      expect(stmt.dimension).toBeDefined();
      
      expect(typeof stmt.id).toBe("string");
      expect(typeof stmt.text).toBe("string");
      expect(dimensionIds).toContain(stmt.dimension);
    });
  });

  it("should have exactly 10 basic human values dimensions", () => {
    expect(SVQ_DIMENSIONS.length).toBe(10);
  });
});

describe("Workplace Culture (Mercer) Assessment Constraints", () => {
  it("should contain exactly 10 distinct workplace operational preference pairs", () => {
    expect(MERCER_PAIRS.length).toBe(10);
  });

  it("should map each pair to a valid cultural dimension", () => {
    const dimensionIds = MERCER_DIMENSIONS.map(d => d.id);
    MERCER_PAIRS.forEach(pair => {
      expect(pair.id).toBeDefined();
      expect(pair.targetA).toBeDefined();
      expect(pair.targetB).toBeDefined();
      expect(pair.dimension).toBeDefined();
      expect(pair.dimensionA).toBeDefined();
      expect(pair.dimensionB).toBeDefined();
      
      expect(typeof pair.id).toBe("string");
      expect(typeof pair.targetA).toBe("string");
      expect(typeof pair.targetB).toBe("string");
      expect(dimensionIds).toContain(pair.dimension);
    });
  });

  it("should have exactly 10 basic corporate culture dimensions", () => {
    expect(MERCER_DIMENSIONS.length).toBe(10);
  });
});

describe("SJT Assessment Catalog Constraints", () => {
  it("should have valid test definitions", () => {
    expect(ALL_SJT_TESTS.length).toBeGreaterThanOrEqual(4);
    
    // Check custom SJTs
    const customSjt = ALL_SJT_TESTS.find(t => t.id === "sjt-attitudes-behave");
    expect(customSjt).toBeDefined();
    expect(customSjt?.scenarios.length).toBeGreaterThanOrEqual(4);

    // Check Barrett Values test
    const bvaTest = ALL_SJT_TESTS.find(t => t.id === "bva-attitudes-behave");
    expect(bvaTest).toBeDefined();
    expect(bvaTest?.scenarios.length).toBe(0); // Card sort test is dynamic

    // Check Schwartz Values test
    const svqTest = ALL_SJT_TESTS.find(t => t.id === "svq-attitudes-behave");
    expect(svqTest).toBeDefined();
    expect(svqTest?.scenarios.length).toBe(0); // Linear scaler test is dynamic

    // Check Mercer Workplace Culture test
    const mercerTest = ALL_SJT_TESTS.find(t => t.id === "mercer-attitudes-behave");
    expect(mercerTest).toBeDefined();
    expect(mercerTest?.scenarios.length).toBe(0); // Bipolar scaler test is dynamic
  });

  it("should only use valid difficulty ratings", () => {
    ALL_SJT_TESTS.forEach(test => {
      expect(["Beginner", "Intermediate", "Advanced"]).toContain(test.difficulty);
    });
  });
});

describe("Profile of Emotion (PEC) Assessment Constraints", () => {
  it("should contain exactly 8 behavioral evaluation prompts", () => {
    expect(PEC_STATEMENTS.length).toBe(8);
  });

  it("should map each statement to a valid PEC dimension", () => {
    const dimensionIds = PEC_DIMENSIONS.map(d => d.id);
    PEC_STATEMENTS.forEach(stmt => {
      expect(stmt.id).toBeDefined();
      expect(stmt.text).toBeDefined();
      expect(stmt.dimension).toBeDefined();
      
      expect(typeof stmt.id).toBe("string");
      expect(typeof stmt.text).toBe("string");
      expect(dimensionIds).toContain(stmt.dimension);
    });
  });

  it("should have exactly 2 basic emotional competency dimensions", () => {
    expect(PEC_DIMENSIONS.length).toBe(2);
  });
});

describe("Thomas International PPA (DISC) Assessment Constraints", () => {
  it("should contain exactly 24 statement quartets", () => {
    expect(PPA_QUARTETS.length).toBe(24);
  });

  it("should have exactly 4 dimensions (D, I, S, C)", () => {
    expect(PPA_DIMENSIONS.length).toBe(4);
    const dimIds = PPA_DIMENSIONS.map(d => d.id);
    expect(dimIds).toContain("D");
    expect(dimIds).toContain("I");
    expect(dimIds).toContain("S");
    expect(dimIds).toContain("C");
  });

  it("should ensure each quartet contains exactly 4 professional adjectives representing distinct DISC dimensions", () => {
    PPA_QUARTETS.forEach(quartet => {
      expect(quartet.id).toBeDefined();
      expect(quartet.adjectives.length).toBe(4);
      
      const dimsInQuartet = quartet.adjectives.map(a => a.dimension);
      // Ensure all 4 dimensions are present exactly once in each quartet
      expect(dimsInQuartet).toContain("D");
      expect(dimsInQuartet).toContain("I");
      expect(dimsInQuartet).toContain("S");
      expect(dimsInQuartet).toContain("C");
      
      // Ensure they all have descriptive adjectives
      quartet.adjectives.forEach(adj => {
        expect(typeof adj.word).toBe("string");
        expect(adj.word.length).toBeGreaterThan(0);
      });
    });
  });
});

describe("Profiles International PXT Assessment Constraints", () => {
  it("should contain exactly 12 hybrid items in total", () => {
    expect(PXT_ITEMS.length).toBe(12);
  });

  it("should have exactly 4 behavioral dimensions", () => {
    expect(PXT_DIMENSIONS.length).toBe(4);
    const dimIds = PXT_DIMENSIONS.map(d => d.id);
    expect(dimIds).toContain("assertiveness");
    expect(dimIds).toContain("sociability");
    expect(dimIds).toContain("pace");
    expect(dimIds).toContain("conformity");
  });

  it("should strictly alternate between behavioral statements and cognitive aptitude items", () => {
    PXT_ITEMS.forEach((item, index) => {
      if (index % 2 === 0) {
        expect(item.type).toBe("behavioral");
        expect(item.dimension).toBeDefined();
        expect(item.options).toBeUndefined();
        expect(item.timeLimit).toBeUndefined();
      } else {
        expect(item.type).toBe("aptitude");
        expect(item.dimension).toBeUndefined();
        expect(item.options).toBeDefined();
        expect(item.options!.length).toBe(4);
        
        // Ensure exactly 1 correct option
        const correctCount = item.options!.filter(o => o.isCorrect).length;
        expect(correctCount).toBe(1);
        
        // Ensure valid positive countdown time limits
        expect(item.timeLimit).toBeGreaterThan(0);
      }
    });
  });
});
