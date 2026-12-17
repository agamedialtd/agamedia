import { describe, expect, it } from "vitest";
import { parseEnvFile } from "./env-file";

describe("parseEnvFile", () => {
  it("reads plain assignments", () => {
    expect(parseEnvFile("A=1\nB=two")).toEqual({ A: "1", B: "two" });
  });

  it("ignores comments and blank lines", () => {
    expect(parseEnvFile("# note\n\nA=x\n   \n# B=y")).toEqual({ A: "x" });
  });

  it("strips matching quotes", () => {
    expect(parseEnvFile('A="one"\nB=\'two\'')).toEqual({ A: "one", B: "two" });
  });

  it("accepts the export prefix", () => {
    expect(parseEnvFile("export A=one")).toEqual({ A: "one" });
  });

  it("keeps equals signs inside the value", () => {
    expect(parseEnvFile("DATABASE_URL=postgresql://host/db?sslmode=require")).toEqual({
      DATABASE_URL: "postgresql://host/db?sslmode=require",
    });
  });

  it("drops lines without a key or separator", () => {
    expect(parseEnvFile("=nokey\nnovalue")).toEqual({});
  });

  it("trims whitespace around key and value", () => {
    expect(parseEnvFile(" A = 1 ")).toEqual({ A: "1" });
  });

  it("strips a byte order mark left by a Windows editor", () => {
    expect(parseEnvFile("\uFEFFDATABASE_URL=postgresql://host/db")).toEqual({
      DATABASE_URL: "postgresql://host/db",
    });
  });
});
