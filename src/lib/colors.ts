export const SOLAR_COLORS = [
  { hours: 0, color: '#1A1A20', label: '阴影极低' },     // Deep Shadow
  { hours: 2, color: '#4B3F72', label: '较低强度' },     // Low
  { hours: 4, color: '#9B5DE5', label: '中等强度' },     // Medium
  { hours: 6, color: '#F15BB5', label: '较高强度' },     // High
  { hours: 8, color: '#FEE440', label: '极强暴露' },     // Very High
  { hours: 10, color: '#FFD700', label: '顶峰强度' },    // Peak
];

export function getSolarColor(hours: number) {
  if (hours <= 0) return SOLAR_COLORS[0].color;
  if (hours >= 10) return SOLAR_COLORS[5].color;
  
  // Find the segment for interpolation or mapping
  const index = Math.min(Math.floor(hours / 2), 5);
  return SOLAR_COLORS[index].color;
}
