// Only the CNC course needs this machine, these lessons and the NC lab at startup.
import {mount as mountStudio} from './studio.js?v=19';
import {buildFigures} from './figures.js';
import {mill} from './mill.js';
import {lessons} from './lessons.js';
import {application,diagram,referenceSketch} from './application.js';

export function mount(site,course,sets,content){
  return mountStudio(site,course,sets,content,null,{buildFigures,mill,lessons,application,diagram,referenceSketch});
}
