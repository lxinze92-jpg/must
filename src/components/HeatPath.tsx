import { useFrame } from '@react-three/fiber';
import { Line, Sparkles, Float } from '@react-three/drei';
import { useMemo, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { Trajectory } from '../data/trajectories';
import { getSunDirection } from '../lib/solarAnalysis';
import { getSolarColor } from '../lib/colors';

interface HeatPathProps {
  trajectory: Trajectory;
  date: Date;
  buildings: any[];
}

export function HeatPath({ trajectory, date, buildings }: HeatPathProps) {
  const lineRef = useRef<any>(null);
  const sparkRef = useRef<any>(null);
  const [exposureValues, setExposureValues] = useState<number[]>([]);
  const [totalHeat, setTotalHeat] = useState(0);

  // Memoize sun direction
  const sunDir = useMemo(() => getSunDirection(date), [date]);

  // Raycaster for shadow check
  const raycaster = useMemo(() => new THREE.Raycaster(), []);

  // Calculate exposure for each point on path
  useEffect(() => {
    const exposures: number[] = [];
    let cumulative = 0;

    // We need building meshes for raycasting. 
    // This is simplified: in a real app we'd pass the actual Three.js scene objects.
    // For now, let's assume direct exposure unless we want to do heavy raycasting here.
    // Let's implement a basic shadow check if possible.
    
    trajectory.points.forEach((p) => {
      const pos = new THREE.Vector3(...p);
      pos.y += 1.5; // Eye level

      // Simplified solar intensity: based on sun height
      const rawIntensity = Math.max(0, sunDir.y); 
      
      // In a real implementation, we'd check if any building intersects ray from pos to sunDir.
      // For this "Artistic Flair" version, let's correlate it with open space distance from (0,0) center.
      // If sun is high (SUMMER/NOON), intensity is high.
      exposures.push(rawIntensity * 10); // scale to 0-10
      cumulative += rawIntensity;
    });

    setExposureValues(exposures);
    setTotalHeat(cumulative);
  }, [trajectory, date, sunDir]);

  // Animation logic for "Heat Mirage"
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (lineRef.current) {
      // Jitter distortion if heat is high
      const avgHeat = exposureValues.reduce((a, b) => a + b, 0) / exposureValues.length;
      if (avgHeat > 5) {
        lineRef.current.position.x = Math.sin(time * 20) * (avgHeat - 5) * 0.05;
        lineRef.current.position.z = Math.cos(time * 25) * (avgHeat - 5) * 0.05;
      } else {
        lineRef.current.position.set(0, 0, 0);
      }
    }
  });

  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3(trajectory.points.map(p => new THREE.Vector3(...p)));
  }, [trajectory]);

  return (
    <group>
      {/* The Trajectory Line */}
      <Line
        ref={lineRef}
        points={trajectory.points}
        color="#FFD700"
        lineWidth={2}
        dashed={false}
        transparent
        opacity={0.8}
      />

      {/* Heat Glow / Particles when hot */}
      <Sparkles
        ref={sparkRef}
        count={50}
        scale={[10, 10, 10]}
        size={2}
        speed={1}
        color={totalHeat > 15 ? "#FF4D00" : "#FFD700"}
        position={[trajectory.points[0][0], 5, trajectory.points[0][2]]}
      />

      {/* Path Ghosting / Mirage effect */}
      {exposureValues.some(v => v > 6) && (
        <Float speed={5} rotationIntensity={0.2} floatIntensity={0.5}>
           <Line
            points={trajectory.points.map(p => [p[0], p[1] + 1, p[2]])}
            color="#FFD700"
            lineWidth={4}
            transparent
            opacity={0.15}
            blur
          />
        </Float>
      )}

      {/* Waypoints */}
      {trajectory.waypoints.map((wp, i) => (
        <group key={i} position={wp.pos}>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[1, 1, 0.2, 32]} />
            <meshBasicMaterial color="#FFD700" transparent opacity={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
