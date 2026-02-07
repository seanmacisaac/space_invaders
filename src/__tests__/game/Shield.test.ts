import { describe, it, expect } from "vitest";
import { Shield } from "../../game/entities/Shield";
import { SHIELD_WIDTH, SHIELD_HEIGHT } from "../../game/constants";

describe("Shield", () => {
  it("creates with correct dimensions", () => {
    const shield = new Shield(32, 192);
    expect(shield.width).toBe(SHIELD_WIDTH);
    expect(shield.height).toBe(SHIELD_HEIGHT);
    expect(shield.position.x).toBe(32);
    expect(shield.position.y).toBe(192);
  });

  it("has pixels set from sprite template", () => {
    const shield = new Shield(0, 0);
    expect(shield.hasPixels()).toBe(true);

    // Center of shield should be filled
    expect(shield.getPixel(11, 8)).toBe(true);
  });

  it("bottom center should be empty (arch cutout)", () => {
    const shield = new Shield(0, 0);
    // The arch cutout at the bottom center
    expect(shield.getPixel(11, 14)).toBe(false);
  });

  it("destroyPixels removes pixels in radius", () => {
    const shield = new Shield(0, 0);
    expect(shield.getPixel(11, 5)).toBe(true);
    shield.destroyPixels(11, 5, 2);
    expect(shield.getPixel(11, 5)).toBe(false);
  });

  it("destroyPixels returns true when pixels were destroyed", () => {
    const shield = new Shield(0, 0);
    const result = shield.destroyPixels(11, 5, 2);
    expect(result).toBe(true);
  });

  it("destroyPixels returns false when no pixels at location", () => {
    const shield = new Shield(0, 0);
    // Corner is empty in the sprite
    const result = shield.destroyPixels(0, 0, 0);
    expect(result).toBe(false);
  });

  it("destroyFromRow clears all pixels from given row down", () => {
    const shield = new Shield(0, 0);
    shield.destroyFromRow(8);

    // Pixels above row 8 should still exist
    expect(shield.getPixel(11, 5)).toBe(true);

    // Pixels at row 8 and below should be gone
    for (let row = 8; row < SHIELD_HEIGHT; row++) {
      for (let col = 0; col < SHIELD_WIDTH; col++) {
        expect(shield.getPixel(col, row)).toBe(false);
      }
    }
  });

  it("getPixel returns false for out-of-bounds", () => {
    const shield = new Shield(0, 0);
    expect(shield.getPixel(-1, 0)).toBe(false);
    expect(shield.getPixel(0, -1)).toBe(false);
    expect(shield.getPixel(SHIELD_WIDTH, 0)).toBe(false);
    expect(shield.getPixel(0, SHIELD_HEIGHT)).toBe(false);
  });

  it("reset restores original pixels", () => {
    const shield = new Shield(0, 0);
    shield.destroyPixels(11, 5, 5);
    expect(shield.getPixel(11, 5)).toBe(false);

    shield.reset();
    expect(shield.getPixel(11, 5)).toBe(true);
  });

  it("hasPixels returns false when all pixels destroyed", () => {
    const shield = new Shield(0, 0);
    shield.destroyFromRow(0);
    expect(shield.hasPixels()).toBe(false);
  });
});
