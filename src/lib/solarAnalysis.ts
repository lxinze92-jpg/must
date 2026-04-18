import SunCalc from 'suncalc';
import * as THREE from 'three';
import { BuildingData, MUST_LOCATION } from '../data/buildings';

export interface SolarStats {
  averageHours: number;
  maxHours: number;
  minHours: number;
  exposureMap: Map<string, number[]>; // buildingId -> hours per face (top, north, south, east, west)
}

export const SEASONS = {
  SPRING: new Date('2025-03-21T12:00:00Z'),
  SUMMER: new Date('2025-06-21T12:00:00Z'),
  AUTUMN: new Date('2025-09-21T12:00:00Z'),
  WINTER: new Date('2025-12-21T12:00:00Z'),
};

export type SeasonKey = keyof typeof SEASONS;

// Mapping of 6 faces: [Top, North, South, East, West] (Bottom is ignored)
export type FaceIndex = 0 | 1 | 2 | 3 | 4;

export function getSunDirection(date: Date) {
  const sunPos = SunCalc.getPosition(date, MUST_LOCATION.latitude, MUST_LOCATION.longitude);
  // Three.js Y is up, Z is north, X is east
  // SunCalc azimuth is 0 at south, increasing clockwise: south=0, west=pi/2, north=pi, east=3pi/2
  // We need to convert this to Three.js coordinates
  // elevation = 0 at horizon, pi/2 at zenith
  
  const r = 1;
  const phi = Math.PI / 2 - sunPos.altitude; // Polar angle from zenith
  const theta = -sunPos.azimuth + Math.PI; // Azimuth from North (SunCalc is from South)
  
  const x = r * Math.sin(phi) * Math.sin(theta);
  const y = r * Math.cos(phi);
  const z = r * Math.sin(phi) * Math.cos(theta);
  
  return new THREE.Vector3(x, y, z).normalize();
}

/**
 * Simplified solar analysis using raycasting
 */
export async function calculateSolarExposure(
  buildings: BuildingData[],
  date: Date,
  onProgress?: (p: number) => void
): Promise<SolarStats> {
  const scene = new THREE.Scene();
  const meshes: { [id: string]: THREE.Mesh } = {};
  const meshList: THREE.Mesh[] = [];

  // 1. Create building meshes for raycasting
  buildings.forEach((b) => {
    const geo = new THREE.BoxGeometry(b.width, b.height, b.depth);
    const mat = new THREE.MeshBasicMaterial();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(b.x, b.height / 2, b.z);
    mesh.name = b.id;
    scene.add(mesh);
    meshes[b.id] = mesh;
    meshList.push(mesh);
  });

  const exposureMap = new Map<string, number[]>();
  buildings.forEach(b => exposureMap.set(b.id, [0, 0, 0, 0, 0]));

  const raycaster = new THREE.Raycaster();
  
  // 2. Define sampling times (6:00 to 19:00, every 15 mins)
  const startTime = 6;
  const endTime = 19;
  const intervalMins = 15;
  const samples: Date[] = [];
  
  const baseDate = new Date(date);
  for (let h = startTime; h < endTime; h++) {
    for (let m = 0; m < 60; m += intervalMins) {
      const d = new Date(baseDate);
      d.setHours(h, m, 0);
      samples.push(d);
    }
  }

  const hourValue = intervalMins / 60;

  // 3. For each sample time, check which faces are in sunlight
  for (let i = 0; i < samples.length; i++) {
    const sampleDate = samples[i];
    const sunDir = getSunDirection(sampleDate);
    
    // Only check if sun is above horizon
    if (sunDir.y > 0) {
      buildings.forEach(b => {
        const mesh = meshes[b.id];
        const faceCenters = [
          new THREE.Vector3(b.x, b.height, b.z), // Top
          new THREE.Vector3(b.x, b.height / 2, b.z - b.depth / 2 - 0.1), // North
          new THREE.Vector3(b.x, b.height / 2, b.z + b.depth / 2 + 0.1), // South
          new THREE.Vector3(b.x + b.width / 2 + 0.1, b.height / 2, b.z), // East
          new THREE.Vector3(b.x - b.width / 2 - 0.1, b.height / 2, b.z), // West
        ];

        const normals = [
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(0, 0, -1),
          new THREE.Vector3(0, 0, 1),
          new THREE.Vector3(1, 0, 0),
          new THREE.Vector3(-1, 0, 0),
        ];

        faceCenters.forEach((center, fIdx) => {
          const normal = normals[fIdx];
          // Check if face is even facing the sun
          if (normal.dot(sunDir) > 0) {
            raycaster.set(center, sunDir);
            const intersections = raycaster.intersectObjects(meshList, false);
            
            // If no intersection or only with self (should be 0 if we offset slightly)
            if (intersections.length === 0) {
              const res = exposureMap.get(b.id)!;
              res[fIdx] += hourValue;
            }
          }
        });
      });
    }
    
    if (onProgress) onProgress((i + 1) / samples.length);
  }

  // 4. Calculate overall stats
  let totalHours = 0;
  let count = 0;
  let max = 0;
  let min = 24;

  exposureMap.forEach((faces) => {
    faces.forEach(h => {
      totalHours += h;
      count++;
      if (h > max) max = h;
      if (h < min) min = h;
    });
  });

  return {
    averageHours: totalHours / count,
    maxHours: max,
    minHours: min,
    exposureMap
  };
}
