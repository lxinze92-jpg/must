/**
 * Approximate layout of MUST campus buildings in meters.
 * Origin (0,0) is centered near Block A.
 */

export interface BuildingData {
  id: string;
  name: string;
  chineseName: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  rotation?: number; // radians
  type: 'academic' | 'dorm' | 'admin' | 'facility' | 'hospital' | 'sports';
  description: string;
}

export const MUST_BUILDINGS: BuildingData[] = [
  // --- CENTER (Reference Point) ---
  { id: 'I', name: 'Block I', chineseName: '室外体育场', x: 0, z: 0, width: 90, depth: 150, height: 4, rotation: -0.57, type: 'sports', description: '校园中心田径场，核心地标。' },

  // --- WEST CLUSTER (Left in Image) ---
  { id: 'C', name: 'Block C', chineseName: '教学大楼', x: -85, z: 30, width: 25, depth: 80, height: 32, rotation: -0.57, type: 'academic', description: '西侧主要教学科研区。' },
  { id: 'D', name: 'Block D', chineseName: '教学大楼', x: -110, z: 60, width: 25, depth: 60, height: 32, rotation: -0.57, type: 'academic', description: '与Block C形成的教学组团。' },
  { id: 'B', name: 'Block B', chineseName: '教学大楼', x: -65, z: 75, width: 30, depth: 25, height: 28, rotation: -0.57, type: 'academic', description: '紧邻运动场的教学单元。' },
  { id: 'J', name: 'Block J', chineseName: '室内体育馆', x: -45, z: -85, width: 50, depth: 65, height: 26, rotation: -0.57, type: 'sports', description: '运动场北侧的多功能馆。' },

  // --- EAST CLUSTER (Right in Image) ---
  { id: 'A', name: 'Block A', chineseName: '行政大楼', x: 85, z: -15, width: 45, depth: 32, height: 48, rotation: -0.57, type: 'admin', description: '行政办公核心。' },
  { id: 'E', name: 'Block E', chineseName: '图书馆', x: 120, z: 35, width: 65, depth: 50, height: 26, rotation: -0.57, type: 'facility', description: '校园文化与学术资源中心。' },
  { id: 'P', name: 'Block P', chineseName: '教学楼', x: 75, z: 75, width: 35, depth: 40, height: 35, rotation: -0.57, type: 'academic', description: '东侧学术交流区。' },

  // --- NORTH CLUSTER (Top Area) ---
  { id: 'H', name: 'Block H', chineseName: '科大医院', x: 45, z: -130, width: 40, depth: 40, height: 22, rotation: -0.57, type: 'hospital', description: '校园北侧医疗保障区。' },
  { id: 'K', name: 'Block K', chineseName: '学生宿舍', x: 95, z: -100, width: 22, depth: 65, height: 60, rotation: -0.57, type: 'dorm', description: '现代化高层学生公寓。' },
  { id: 'G', name: 'Block G', chineseName: '学生宿舍', x: 130, z: -75, width: 22, depth: 85, height: 55, rotation: -0.57, type: 'dorm', description: '宁静的宿校生活区。' },

  // --- SOUTH CLUSTER (Bottom in Image) ---
  { id: 'R', name: 'Block R', chineseName: '综合教学大楼', x: 50, z: 145, width: 140, depth: 35, height: 32, rotation: -0.57, type: 'academic', description: '横跨校园南端的新标志性建筑。' },
  { id: 'N', name: 'Block N', chineseName: '教学综合体', x: 110, z: 105, width: 45, depth: 45, height: 45, rotation: -0.57, type: 'academic', description: '东南侧复合型教学楼。' },
];

export const MUST_LOCATION = {
  latitude: 22.148,
  longitude: 113.565
};
