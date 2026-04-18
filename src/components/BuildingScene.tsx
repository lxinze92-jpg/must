import { OrbitControls, PerspectiveCamera, Stars, Fog } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { MUST_BUILDINGS, BuildingData } from '../data/buildings';
import { SolarStats, SEASONS } from '../lib/solarAnalysis';
import { Building } from './Building';
import { HeatPath } from './HeatPath';
import { Trajectory } from '../data/trajectories';

interface BuildingSceneProps {
  stats: SolarStats | null;
  onSelectBuilding: (data: BuildingData) => void;
  activeTrajectory: Trajectory | null;
  selectedDate: Date;
}

export function BuildingScene({ stats, onSelectBuilding, activeTrajectory, selectedDate }: BuildingSceneProps) {
  return (
    <div className="w-full h-full bg-transparent">
      <Canvas shadows gl={{ antialias: true, alpha: true }}>
        <PerspectiveCamera makeDefault position={[220, 180, 220]} fov={45} />
        <OrbitControls makeDefault enableDamping dampingFactor={0.05} />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[150, 200, 100]}
          intensity={0.8}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />

        {/* Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow>
          <boxGeometry args={[600, 0.5, 600]} />
          <meshStandardMaterial color="#0a0a0f" opacity={0.3} transparent />
        </mesh>

        <gridHelper args={[600, 40, 0x333333, 0x111111]} position={[0, 0.1, 0]} />

        {/* Buildings */}
        {MUST_BUILDINGS.map((b) => (
          <Building 
            key={b.id} 
            data={b} 
            exposure={stats?.exposureMap.get(b.id)}
            onSelect={onSelectBuilding}
          />
        ))}

        {/* Heat Mirage Path */}
        {activeTrajectory && (
          <HeatPath 
            trajectory={activeTrajectory} 
            date={selectedDate} 
            buildings={MUST_BUILDINGS} 
          />
        )}
      </Canvas>
    </div>
  );
}
