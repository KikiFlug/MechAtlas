import {courseIds as ids} from './courses.js?v=9';

// Per topic, the main question and its follow-ups open these diagram units.
// Shared by the course viewer, individual interviews and full sessions.
export const questionUnits={
  [ids.cnc]:[['mode','origin','path'],['path','path','path'],['feedback','feedback','feedback']],
  [ids.materials]:[['internal-loads','internal-loads'],['stress-strain','axial-loads'],['properties','properties'],['bending','combined'],['failure','buckling']],
  [ids.mechanisms]:[['links','links'],['joints','joints'],['mobility','four-bar'],['four-bar','slider-crank'],['cam','cam']],
  [ids.design]:[['design-checks','design-checks'],['shaft-layout','joints','shaft-layout'],['bearing-types','bearing-loads'],['spur-gears','spur-gears'],['fatigue','fatigue','lubrication']],
  [ids.control]:[['feedback','feedback','loops'],['loops','loops'],['response','response','stability'],['stability','stability']],
  [ids.mechanics]:[['moment-arm','moment-arm'],['balance','supports'],['kinematics','kinematics'],['newton','work-power']],
  [ids.forming]:[['selection','heat','ferrous'],['ferrous','heat'],['heat','heat'],['casting','casting'],['casting','casting']],
  [ids.manufacturing]:[['chip','chip'],['turning','turning','turning'],['motions','motions'],['finish','grinding'],['route','route']],
  [ids.electrical]:[['ohm','ohm'],['branches','branches'],['ac','ac'],['energy','energy'],['transformer','induction'],['motor','energy']],
  [ids.sensing]:[['detection','principles','sensitivity'],['sensitivity','calibration','calibration'],['sampling','sampling','monitoring']],
  [ids.micro]:[['chip','chip','io'],['timer','signal','timer'],['pwm','io','pwm']],
  [ids.thermal]:[['flow','throat','pressure'],['energy','energy','energy'],['transfer','transfer','transfer']],
  [ids.hydraulic]:[['screw','screw'],['relay','relay','frequency'],['cylinder','reverse','cylinder'],['supply','reverse']],
  [ids.integration]:[['architecture','devices'],['scaling','architecture','interfaces'],['logic','scaling'],['verify','fault','interfaces']],
  [ids.views]:[['sheet','axon'],['projection','views'],['angles','angles'],['lines','dimensions']],
  [ids.drawing]:[['sections','cut','sections'],['part','requirements'],['assembly','thread'],['release','release'],['requirements','requirements']],
  [ids.inspection]:[['limits','limits','geometry'],['fit','fit','gauge']],
  [ids.cad]:[['digital','parameters','digital'],['toolpath','toolpath','integration'],['toolpath','toolpath','digital']],
  [ids.numerical]:[['approx','approx','error'],['bisect','bisect','bisect'],['objective','limits','limits']],
  [ids.robotics]:[['joints','joints','types'],['inverse','inverse','reach'],['scatter','motion','scatter']],
  [ids.machining]:[['sequence','sequence','quality'],['fixture','fixture','sequence']],
  [ids.chemistry]:[['bonding','bonding','bonding'],['redox','redox','redox'],['corrosion','corrosion','corrosion']]
};
