export const driveCourses={
  mechanisms:'theory-of-machines-and-mechanisms',
  design:'mechanical-design',
  control:'fundamentals-of-control-engineering-in-mechanical-engineering'
};
export const productionCourses={
  mechanics:'theoretical-mechanics',
  forming:'engineering-materials-and-forming-technology',
  manufacturing:'fundamentals-of-mechanical-manufacturing-technology'
};
export const signalCourses={
  electrical:'fundamentals-of-electrical-engineering',
  sensing:'sensing-and-intelligent-testing-technology',
  micro:'microcomputer-control-technology-for-electromechanical-systems'
};
export const handlingCourses={
  thermal:'fluid-mechanics-and-fundamentals-of-thermal-engineering',
  hydraulic:'mechanical-electrical-and-hydraulic-transmission-and-control',
  integration:'design-of-mechatronic-mechanical-systems'
};
export const drawingCourses={
  views:'mechanical-drawing-and-digital-representation-part-i',
  drawing:'mechanical-drawing-and-digital-representation-part-ii',
  inspection:'interchangeability-and-technical-measurement',
  cad:'cad-cam-technology'
};
export const cellCourses={
  numerical:'numerical-methods-and-optimization-design',
  robotics:'robotics-technology',
  machining:'numerical-control-machining-processes',
  chemistry:'engineering-chemistry'
};
export const courseIds={cnc:'numerical-control-technology-and-systems',materials:'mechanics-of-materials',
  ...driveCourses,...productionCourses,...signalCourses,...handlingCourses,...drawingCourses,...cellCourses};
export const studioCourses=Object.values(courseIds);
