import { Html } from '@react-three/drei';
import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { BuildingData } from '../data/buildings';
import { getSolarColor } from '../lib/colors';

interface BuildingProps {
  data: BuildingData;
  exposure?: number[];
  onSelect?: (data: BuildingData) => void;
}

export function Building({ data, exposure, onSelect }: BuildingProps) {
  const { width, height, depth, x, z, rotation = 0, name, chineseName } = data;
  const [hovered, setHovered] = useState(false);

  // exposure: [Top, North, South, East, West]
  const colors = useMemo(() => {
    if (!exposure) return Array(6).fill('#444444');
    
    return [
      getSolarColor(exposure[3]), // East (X+)
      getSolarColor(exposure[4]), // West (X-)
      getSolarColor(exposure[0]), // Top (Y+)
      '#111111',                  // Bottom (Y-)
      getSolarColor(exposure[2]), // South (Z+)
      getSolarColor(exposure[1]), // North (Z-)
    ];
  }, [exposure]);

  return (
    <group 
      position={[x, 0, z]} 
      rotation={[0, rotation, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(data);
      }}
    >
      <mesh 
        position={[0, hovered ? height / 2 + 1 : height / 2, 0]}
        scale={hovered ? 1.05 : 1}
        castShadow 
        receiveShadow
      >
        <boxGeometry args={[width, height, depth]} />
        {colors.map((color, i) => (
          <meshStandardMaterial key={i} attach={`material-${i}`} color={color} />
        ))}
      </mesh>

      {/* Label */}
      <Html
        position={[0, height + 8, 0]}
        center
        distanceFactor={150}
        occlude="blending"
        style={{
          pointerEvents: 'none',
          transition: 'all 0.4s ease-out',
          opacity: hovered ? 1 : 0.5,
          transform: `scale(${hovered ? 1.2 : 1})`,
          filter: hovered ? 'drop-shadow(0 0 10px rgba(255,215,0,0.3))' : 'none'
        }}
      >
        <div className="flex flex-col items-center gap-1 select-none">
          <div className="px-3 py-1 bg-black/90 backdrop-blur-md border border-white/20 whitespace-nowrap rounded-sm shadow-2xl">
            <span className="text-[11px] font-black tracking-tighter text-white uppercase">{name}</span>
            <span className="text-[11px] ml-2 text-[#FFD700] font-medium">{chineseName}</span>
          </div>
          {hovered && (
            <div className="w-1.5 h-1.5 bg-[#FFD700] rounded-full shadow-[0_0_15px_#FFD700] animate-pulse" />
          )}
        </div>
      </Html>
    </group>
  );
}
