import projects from '../data/projects.json';
import site from '../data/site.json';

export { projects, site };
export const byId = (id) => projects.find((p) => p.id === id);
export const projectIndex = (id) => projects.findIndex((p) => p.id === id);
export const animations = () => projects.filter((p) => p.youtube && p.youtube.length);
