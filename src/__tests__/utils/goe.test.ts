import { haversineDistanceKm, deg2rad } from '@/utils/goe';

describe('deg2rad', () => {
  it('should convert degrees to radians correctly', () => {
    expect(deg2rad(0)).toBeCloseTo(0);
    expect(deg2rad(180)).toBeCloseTo(Math.PI);
    expect(deg2rad(90)).toBeCloseTo(Math.PI / 2);
    expect(deg2rad(-90)).toBeCloseTo(-Math.PI / 2);
  });
});

describe('haversineDistanceKm', () => {
  it('should return 0 for identical points', () => {
    const a = { lat: 0, lon: 0 };
    const b = { lat: 0, lon: 0 };

    expect(haversineDistanceKm(a, b)).toBeCloseTo(0);
  });

  it('should calculate correct distance between two known points', () => {
    // San Francisco (37.7749, -122.4194) to Los Angeles (34.0522, -118.2437)
    const sf = { lat: 37.7749, lon: -122.4194 };
    const la = { lat: 34.0522, lon: -118.2437 };
    // Actual distance ~559 km
    expect(haversineDistanceKm(sf, la)).toBeCloseTo(559, -1);
  });

  it('should handle negative coordinates', () => {
    const a = { lat: -45, lon: -45 };
    const b = { lat: 45, lon: 45 };
    expect(haversineDistanceKm(a, b)).toBeGreaterThan(0);
  });

  it('should be symmetric', () => {
    const a = { lat: 10, lon: 20 };
    const b = { lat: 30, lon: 40 };
    expect(haversineDistanceKm(a, b)).toBeCloseTo(haversineDistanceKm(b, a));
  });
});
