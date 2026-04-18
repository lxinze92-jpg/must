import * as THREE from 'three';

export interface PathWaypoint {
  pos: [number, number, number];
  name: string;
}

export interface Trajectory {
  id: string;
  name: string;
  points: [number, number, number][];
  waypoints: PathWaypoint[];
}

export const TRAJECTORIES: Trajectory[] = [
  {
    id: 'dorm-to-academic',
    name: '生活区 ➜ 教学主区 (迁徙动线1)',
    points: [
      [110, 0, 75],   // Block K
      [100, 0, 60],
      [60, 0, 40],    // Crossroad
      [20, 0, 20],    // Near Block A
      [-40, 0, 10],   // Near Block B
      [-75, 0, 10],   // Block C
    ],
    waypoints: [
      { pos: [110, 0, 75], name: 'Block K' },
      { pos: [-75, 0, 10], name: 'Block C' }
    ]
  },
  {
    id: 'entrance-to-library',
    name: '校门 ➜ 图书馆 (高能开放路径)',
    points: [
      [100, 0, 175],  // Block R / Entrance
      [70, 0, 150],
      [40, 0, 120],
      [10, 0, 110],
      [-15, 0, 95],   // Block E
    ],
    waypoints: [
      { pos: [100, 0, 175], name: 'South Entrance' },
      { pos: [-15, 0, 95], name: 'Block E' }
    ]
  },
  {
    id: 'sports-loop',
    name: '运动场 ➜ 医院 (极热开阔地)',
    points: [
      [-160, 0, 30],  // Sports Field
      [-100, 0, 0],
      [-50, 0, -50],
      [0, 0, -80],
      [45, 0, -130],  // Hospital H
    ],
    waypoints: [
      { pos: [-160, 0, 30], name: 'Stadium' },
      { pos: [45, 0, -130], name: 'Hospital' }
    ]
  }
];
